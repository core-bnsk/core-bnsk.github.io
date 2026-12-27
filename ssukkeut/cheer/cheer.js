/* BNSK LABS — /ssukkeut/cheer/ 「시험 전날·시험 끝난 날 한 줄」
   0원 · 전부 브라우저 안에서 끝나는 카드 생성기.
   - 시점 2가지(시험 전날 / 시험 끝난 날) 모드를 전환하면 카드 라벨·안내 문구·
     준비 문구가 그 장면으로 바뀐다. (?mode=after 로 곧바로 열 수도 있다)
   - 입력값은 어디로도 보내지 않는다(서버 요청 0, 쿠키·저장소 0).
   - 카드는 Canvas 1080×1350 로 그려 미리보기와 저장본을 같게 유지한다.
   - 바깥으로 나가는 링크는 쓱끝 24종 공식 토스 공유 링크(단방향 유입)뿐이다. */
(() => {
  "use strict";

  /* ── 24종 SSOT (ssukkeut/index.html 과 동일 · 21~24타는 공개 상세 페이지 공유 링크) ── */
  const EXAMS = [
    { id: "driver", name: "운전면허", shareUrl: "https://tossminiapp.com/s/zUBTdn73" },
    { id: "com2", name: "컴활 2급", shareUrl: "https://tossminiapp.com/s/xLme1iW" },
    { id: "sqld", name: "SQLD", shareUrl: "https://tossminiapp.com/s/HJnCJzka" },
    { id: "com1", name: "컴활 1급", shareUrl: "https://tossminiapp.com/s/RI3LgDkA" },
    { id: "eip", name: "정보처리기사", shareUrl: "https://tossminiapp.com/s/ZHGHPQke" },
    { id: "adsp", name: "ADsP", shareUrl: "https://tossminiapp.com/s/laeO6oX6" },
    { id: "elec-eng", name: "전기기사", shareUrl: "https://tossminiapp.com/s/5BZmjYJx" },
    { id: "elec-func", name: "전기기능사", shareUrl: "https://tossminiapp.com/s/fRGcEQq6" },
    { id: "isa", name: "산업안전기사", shareUrl: "https://tossminiapp.com/s/1tgyO5ix" },
    { id: "fire-elec", name: "소방전기", shareUrl: "https://tossminiapp.com/s/PCcFjKE7" },
    { id: "hazmat", name: "위험물기능사", shareUrl: "https://tossminiapp.com/s/l7DP2Q9f" },
    { id: "forklift", name: "지게차기능사", shareUrl: "https://tossminiapp.com/s/7OX3AZ1p" },
    { id: "drone", name: "드론", shareUrl: "https://tossminiapp.com/s/FeC1B10z" },
    { id: "hansik", name: "한식조리기능사", shareUrl: "https://tossminiapp.com/s/bVpzqwV5" },
    { id: "baking", name: "제과·제빵기능사", shareUrl: "https://tossminiapp.com/s/VhLNo5Lr" },
    { id: "hair", name: "미용사·일반", shareUrl: "https://tossminiapp.com/s/1d8Xfa5B" },
    { id: "sports2", name: "생체2급", shareUrl: "https://tossminiapp.com/s/F3nJ3WqC" },
    { id: "kbs-korean", name: "KBS한국어", shareUrl: "https://tossminiapp.com/s/pa3HWV0D" },
    { id: "realtor-1", name: "공인중개사 1차", shareUrl: "https://tossminiapp.com/s/hMhWtS0p" },
    { id: "history-adv", name: "한국사", shareUrl: "https://tossminiapp.com/s/LxZI2WD2" },
    { id: "excavator", name: "굴착기운전기능사", shareUrl: "https://tossminiapp.com/s/3HuN49Kw" },
    { id: "welding", name: "용접기능사", shareUrl: "https://tossminiapp.com/s/f0VRuq8s" },
    { id: "jobcounselor2", name: "직업상담사 2급", shareUrl: "https://tossminiapp.com/s/nBMx3e4r" },
    { id: "hazmat-ind", name: "위험물산업기사", shareUrl: "https://tossminiapp.com/s/vOfgrfSu" }
  ];

  const byId = new Map(EXAMS.map((e) => [e.id, e]));
  const PLACEHOLDER = "한 줄을 적어 주세요.";

  /* ── 2가지 시점 모드 — 카드 라벨·안내 문구·기본 공유 문구 ── */
  const MODES = {
    before: {
      cardLabel: "시험 전날 한 줄",
      canvasLabel: "시험 전날 한 줄 카드 미리보기",
      shareScene: "시험 전날 한 줄",
      defaultLine: "내일은 아는 것만 나오길."
    },
    after: {
      cardLabel: "시험 끝난 날 한 줄",
      canvasLabel: "시험 끝난 날 한 줄 카드 미리보기",
      shareScene: "시험 끝난 날 한 줄",
      defaultLine: "오늘은 여기까지."
    }
  };

  const picker = document.getElementById("exam-picker");
  const daySwitch = document.getElementById("day-switch");
  const dayStatus = document.getElementById("day-status");
  const pickStatus = document.getElementById("exam-pick-status");
  const search = document.getElementById("exam-search");
  const emptyNote = document.getElementById("exam-empty");
  const toPicker = document.getElementById("to-picker");
  const lineInput = document.getElementById("cheer-line");
  const lineCount = document.getElementById("line-count-num");
  const presetRow = document.querySelector(".preset-row");
  const canvas = document.getElementById("cheer-canvas");
  const saveBtn = document.getElementById("save-card");
  const copyBtn = document.getElementById("copy-text");
  const actionStatus = document.getElementById("action-status");
  const examLink = document.getElementById("exam-link");
  const shareBody = document.getElementById("share-body");
  const form = document.getElementById("cheer-form");

  if (!picker || !canvas) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const FONT_STACK = '-apple-system, BlinkMacSystemFont, "Pretendard Variable", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const INK = "#1D1D1F";
  const MUTED = "#6E6E73";
  const SUBTLE = "#86868B";
  const HAIRLINE = "#E4E4E9";

  const initialMode = (() => {
    try {
      return new URLSearchParams(window.location.search).get("mode") === "after" ? "after" : "before";
    } catch (err) {
      return "before";
    }
  })();
  const state = { exam: "driver", to: "나", line: "", mode: initialMode };

  /* ═══ GA4 계측 ═══════════════════════════════════════════════
     공용 assets/ga4-events.js의 bnskGa.track으로 이벤트를 보낸다.
     적은 문구·이름은 보내지 않고, 시험 id·대상·시점·글자 수만 보낸다.
     ssukkeut_cheer_mode 는 시점 전환 시 cheer_mode(before|after)만 보낸다. */
  const PAGE_PATH = window.location.pathname;
  const track = (name, params) => {
    if (window.bnskGa && typeof window.bnskGa.track === "function") {
      window.bnskGa.track(name, params);
    }
  };
  const trackBase = () => {
    const exam = byId.get(state.exam) || EXAMS[0];
    return { exam_id: exam.id, to_who: state.to, cheer_mode: state.mode, line_length: state.line.trim().length, page_path: PAGE_PATH };
  };

  /* ═══ 텍스트 줄바꿈 (한국어 어절 단위) ═══════════════════ */
  const setFont = (weight, size) => { ctx.font = `${weight} ${size}px ${FONT_STACK}`; };

  const breakWord = (word, maxWidth) => {
    const out = [];
    let cur = "";
    for (const ch of word) {
      if (cur && ctx.measureText(cur + ch).width > maxWidth) { out.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  };

  const greedyLines = (text, maxWidth) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const word of words) {
      const next = cur ? cur + " " + word : word;
      if (ctx.measureText(next).width <= maxWidth) { cur = next; continue; }
      if (cur) lines.push(cur);
      if (ctx.measureText(word).width <= maxWidth) { cur = word; }
      else { const parts = breakWord(word, maxWidth); lines.push(...parts.slice(0, -1)); cur = parts[parts.length - 1]; }
    }
    if (cur) lines.push(cur);
    return lines;
  };

  /* 같은 줄 수를 유지하는 가장 좁은 폭을 찾아 줄 길이를 고르게 맞춘다 */
  const balancedLines = (text, maxWidth) => {
    const base = greedyLines(text, maxWidth);
    if (base.length <= 1) return base;
    let lo = 0;
    let hi = maxWidth;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (greedyLines(text, mid).length <= base.length) hi = mid;
      else lo = mid;
    }
    const tuned = greedyLines(text, hi);
    return tuned.length === base.length ? tuned : base;
  };

  const sizeFor = (len) => {
    if (len <= 12) return 104;
    if (len <= 20) return 92;
    if (len <= 30) return 80;
    if (len <= 42) return 70;
    return 60;
  };

  /* ═══ 카드 그리기 ═════════════════════════════════════════ */
  const iconCache = new Map();
  const getIcon = (id) => {
    if (iconCache.has(id)) return iconCache.get(id);
    const img = new Image();
    img.decoding = "async";
    const entry = { img, ready: false };
    img.addEventListener("load", () => { entry.ready = true; draw(); });
    img.src = `../icons/${id}.png`;
    iconCache.set(id, entry);
    return entry;
  };

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const hairline = (x1, y1, x2) => {
    ctx.save();
    ctx.strokeStyle = HAIRLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 0.5);
    ctx.lineTo(x2, y1 + 0.5);
    ctx.stroke();
    ctx.restore();
  };

  const draw = () => {
    const exam = byId.get(state.exam) || EXAMS[0];
    const pad = 96;
    const right = W - pad;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    /* 상단 — 브랜드 + 눈썹 */
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    setFont(700, 32);
    ctx.fillStyle = INK;
    ctx.fillText("쓱끝", pad, 118);
    const brandW = ctx.measureText("쓱끝").width;
    setFont(500, 30);
    ctx.fillStyle = SUBTLE;
    ctx.fillText(MODES[state.mode].cardLabel, pad + brandW + 22, 118);
    hairline(pad, 168, right);

    /* 시험 — 아이콘 + 이름 */
    const iconBox = 108;
    const iconY = 224;
    const entry = getIcon(exam.id);
    ctx.save();
    roundRect(pad, iconY, iconBox, iconBox, 26);
    ctx.clip();
    ctx.fillStyle = "#F5F5F7";
    ctx.fillRect(pad, iconY, iconBox, iconBox);
    if (entry.ready) ctx.drawImage(entry.img, pad, iconY, iconBox, iconBox);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "rgba(0,0,0,.06)";
    ctx.lineWidth = 2;
    roundRect(pad + 1, iconY + 1, iconBox - 2, iconBox - 2, 25);
    ctx.stroke();
    ctx.restore();

    const nameX = pad + iconBox + 32;
    ctx.textAlign = "left";
    setFont(700, 42);
    ctx.fillStyle = INK;
    ctx.fillText(exam.name, nameX, iconY + 52);
    setFont(500, 27);
    ctx.fillStyle = MUTED;
    ctx.fillText("쓱끝에서 한 문제씩", nameX, iconY + 96);

    /* 한 줄 — 인사말 + 메시지 */
    const raw = state.line.trim();
    const body = raw || PLACEHOLDER;
    const size = sizeFor(body.length);
    const maxWidth = right - pad;

    setFont(700, size);
    ctx.fillStyle = raw ? INK : "#C7C7CC";
    const lines = balancedLines(body, maxWidth);
    const lineH = size * 1.32;
    const blockH = lines.length * lineH;
    const centerY = 862;
    const firstBaseline = centerY - blockH / 2 + size * 0.86;

    setFont(600, 30);
    ctx.textAlign = "center";
    ctx.fillStyle = MUTED;
    ctx.fillText(`TO. ${state.to}에게`, W / 2, centerY - blockH / 2 - 54);

    setFont(700, size);
    ctx.fillStyle = raw ? INK : "#C7C7CC";
    lines.forEach((line, i) => {
      ctx.fillText(line, W / 2, firstBaseline + i * lineH);
    });

    /* 하단 — 링크 + 시험 이름 */
    hairline(pad, 1192, right);
    ctx.textAlign = "left";
    setFont(500, 26);
    ctx.fillStyle = SUBTLE;
    ctx.fillText("bnsklabs.com/ssukkeut", pad, 1254);
    ctx.textAlign = "right";
    ctx.fillText(`쓱끝 · ${exam.name}`, right, 1254);
  };

  /* ═══ 상태 → 화면 ═════════════════════════════════════════ */
  let raf = 0;
  const scheduleDraw = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; draw(); });
  };

  /* ═══ 글꼴 — 카드에 쓰는 글자 조각을 다 받은 뒤 그린다 ═══════════
     Pretendard Variable은 동적 서브셋(unicode-range)이라 '땀'처럼 페이지에 없던 글자의
     woff2 조각은 그 글자를 입력할 때 따로 내려받는다. 조각이 오기 전에 canvas에 그리면
     그 글자만 폴백 글꼴로 찍히고, 조각이 뒤늦게 도착해도 다시 그리지 않으면 그대로 남는다.
     → 카드에 실제로 그리는 글자를 넘겨 조각을 기다리고, 도착하면 다시 그린다. */
  const cardText = () => {
    const exam = byId.get(state.exam) || EXAMS[0];
    const scene = MODES[state.mode] || MODES.before;
    return [
      "쓱끝", scene.cardLabel, "쓱끝에서 한 문제씩", exam.name,
      `TO. ${state.to}에게`, state.line.trim() || PLACEHOLDER,
      "bnsklabs.com/ssukkeut", `쓱끝 · ${exam.name}`
    ].join(" ");
  };

  const loadCardFonts = () => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const text = cardText();
    return Promise.all(
      [500, 600, 700].map((weight) => document.fonts.load(`${weight} 58px "Pretendard Variable"`, text))
    ).then(() => undefined);
  };

  /* 지금 카드의 글자 조각이 다 온 뒤 최신 상태로 다시 그린다 */
  let fontSeq = 0;
  const whenCardFontsReady = () => {
    const seq = ++fontSeq;
    return loadCardFonts()
      .then(() => { if (seq === fontSeq) draw(); })
      .catch(() => {});
  };

  const syncMeta = () => {
    const exam = byId.get(state.exam) || EXAMS[0];
    const scene = MODES[state.mode];
    examLink.dataset.exam = exam.id;
    examLink.href = exam.shareUrl;
    examLink.setAttribute("aria-label", `쓱끝 ${exam.name} 공식 링크 열기`);
    examLink.innerHTML = `쓱끝 ${exam.name} 바로 풀기 <span class="arrow" aria-hidden="true">→</span>`;
    canvas.setAttribute("aria-label", `${exam.name} ${scene.canvasLabel}`);
    if (shareBody) shareBody.textContent = shareText();
  };

  const syncPickedClass = (group, isActive) => {
    group.querySelectorAll("[role=radio]").forEach((el) => {
      const active = isActive(el);
      el.classList.toggle("is-selected", active);
      el.setAttribute("aria-checked", active ? "true" : "false");
      el.tabIndex = active ? 0 : -1;
    });
  };

  /* ═══ 1. 시험 고르기 ═════════════════════════════════════ */
  const selectExam = (id, focus) => {
    if (!byId.has(id)) return;
    state.exam = id;
    syncPickedClass(picker, (el) => el.dataset.exam === id);
    const exam = byId.get(id);
    pickStatus.textContent = `${exam.name}를 골랐습니다.`;
    if (focus) {
      const el = picker.querySelector(`[data-exam="${id}"]`);
      if (el) el.focus({ preventScroll: true });
    }
    syncMeta();
    scheduleDraw();
    whenCardFontsReady();
  };

  const categoryFilter = { value: "all", query: "" };
  const applyFilter = () => {
    const q = categoryFilter.query.trim().toLowerCase();
    let visible = 0;
    picker.querySelectorAll(".exam-chip").forEach((el) => {
      const okCat = categoryFilter.value === "all" || el.dataset.category === categoryFilter.value;
      const name = (el.textContent || "").trim().toLowerCase();
      const okQ = !q || name.includes(q);
      const show = okCat && okQ;
      el.hidden = !show;
      if (show) visible++;
    });
    if (emptyNote) emptyNote.hidden = visible !== 0;
    const exam = byId.get(state.exam);
    pickStatus.textContent = `${exam ? exam.name + "를 골랐습니다. " : ""}${visible}종 표시 중.`;
  };

  const tabs = Array.from(document.querySelectorAll(".maker .filter-tab"));
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      categoryFilter.value = tab.dataset.filter || "all";
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  });

  if (search) {
    search.addEventListener("input", () => {
      categoryFilter.query = search.value || "";
      applyFilter();
    });
  }

  const bindRadioGroup = (group, onSelect) => {
    group.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[role=radio]");
      if (!btn || !group.contains(btn)) return;
      onSelect(btn, true);
    });
    group.addEventListener("keydown", (ev) => {
      const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
      if (!keys.includes(ev.key)) return;
      const items = Array.from(group.querySelectorAll("[role=radio]")).filter((el) => !el.hidden);
      if (!items.length) return;
      const cur = items.findIndex((el) => el.getAttribute("aria-checked") === "true");
      let next = cur;
      if (ev.key === "Home") next = 0;
      else if (ev.key === "End") next = items.length - 1;
      else if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (cur + 1 + items.length) % items.length;
      else next = (cur - 1 + items.length) % items.length;
      ev.preventDefault();
      onSelect(items[next], true);
    });
  };

  bindRadioGroup(picker, (btn) => { selectExam(btn.dataset.exam, true); });

  /* ═══ 0. 언제 건넬까요 — 시점 모드 전환 ═══════════════════ */
  /* data-before / data-after 속성을 가진 문구는 모드에 따라 바뀐다. */
  const applyModeCopy = () => {
    const m = state.mode === "after" ? "after" : "before";
    document.querySelectorAll("[data-before][data-after]").forEach((el) => {
      el.textContent = el.dataset[m];
    });
    document.querySelectorAll("[data-before-placeholder]").forEach((el) => {
      el.placeholder = m === "after" ? el.dataset.afterPlaceholder : el.dataset.beforePlaceholder;
    });
    document.querySelectorAll(".preset").forEach((btn) => {
      btn.dataset.preset = btn.dataset[m] || "";
    });
    document.body.dataset.cheerMode = m;
  };

  const presetValuesOf = (mode) => Array.from(document.querySelectorAll(".preset"))
    .map((btn) => (btn.dataset[mode] || "").trim())
    .filter(Boolean);

  const syncModeUrl = () => {
    try {
      const url = new URL(window.location.href);
      if (state.mode === "after") url.searchParams.set("mode", "after");
      else url.searchParams.delete("mode");
      window.history.replaceState(null, "", url.toString());
    } catch (err) { /* URL을 만질 수 없는 환경이면 그냥 둔다 */ }
  };

  const selectMode = (mode, focus) => {
    if (!MODES[mode] || state.mode === mode) {
      if (focus && daySwitch) {
        const el = daySwitch.querySelector(`[data-day="${mode}"]`);
        if (el) el.focus({ preventScroll: true });
      }
      return;
    }
    const prev = state.mode;
    state.mode = mode;
    /* 이전 장면의 준비 문구가 그대로 남아 있으면 비운다 — 직접 적은 문구는 유지 */
    if (presetValuesOf(prev).includes(state.line.trim())) setLine("");
    applyModeCopy();
    if (daySwitch) syncPickedClass(daySwitch, (el) => el.dataset.day === mode);
    if (dayStatus) dayStatus.textContent = mode === "after" ? "시험 끝난 날 장면으로 바꿨습니다." : "시험 전날 장면으로 바꿨습니다.";
    track("ssukkeut_cheer_mode", { cheer_mode: mode, page_path: PAGE_PATH });
    syncModeUrl();
    syncMeta();
    scheduleDraw();
    whenCardFontsReady();
    if (focus && daySwitch) {
      const el = daySwitch.querySelector(`[data-day="${mode}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  };
  if (daySwitch) bindRadioGroup(daySwitch, (btn) => selectMode(btn.dataset.day, true));
  picker.querySelectorAll(".exam-chip").forEach((el) => {
    el.addEventListener("focus", () => {
      const id = el.dataset.exam;
      if (id && id !== state.exam) {
        syncPickedClass(picker, (x) => x.dataset.exam === id);
        state.exam = id;
        syncMeta();
        scheduleDraw();
        whenCardFontsReady();
      }
    });
  });

  /* ═══ 2. 누구에게 ════════════════════════════════════════ */
  const selectTo = (value, focus) => {
    state.to = value;
    syncPickedClass(toPicker, (el) => el.dataset.to === value);
    if (focus) {
      const el = toPicker.querySelector(`[data-to="${value}"]`);
      if (el) el.focus({ preventScroll: true });
    }
    syncMeta();
    scheduleDraw();
    whenCardFontsReady();
  };
  bindRadioGroup(toPicker, (btn) => selectTo(btn.dataset.to, true));

  /* ═══ 3. 한 줄 ══════════════════════════════════════════ */
  const setLine = (value) => {
    state.line = value.slice(0, 60);
    if (lineInput.value !== state.line) lineInput.value = state.line;
    if (lineCount) lineCount.textContent = String(state.line.length);
    syncMeta();
    scheduleDraw();
    whenCardFontsReady();
  };

  /* GA4 — 빈 문구가 아닌 한 줄로 카드가 만들어졌을 때 한 번 보낸다.
     타이핑 중에는 쉬고, 입력이 멈추거나 준비 문구를 누르면 그 카드에 대해 1회.
     같은 (시험·대상·문구) 카드는 다시 세지 않는다. */
  let generateTimer = 0;
  let lastGeneratedKey = "";
  const queueGenerate = (source) => {
    window.clearTimeout(generateTimer);
    generateTimer = window.setTimeout(() => {
      const line = state.line.trim();
      if (!line) return;
      const exam = byId.get(state.exam) || EXAMS[0];
      const key = `${state.mode}|${exam.id}|${state.to}|${line}`;
      if (key === lastGeneratedKey) return;
      lastGeneratedKey = key;
      track("ssukkeut_cheer_generate", Object.assign(trackBase(), { line_source: source }));
    }, 800);
  };

  if (lineInput) {
    lineInput.addEventListener("input", () => {
      setLine(lineInput.value);
      queueGenerate("custom");
    });
    lineInput.addEventListener("change", () => setLine(lineInput.value));
  }
  if (presetRow) {
    presetRow.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".preset");
      if (!btn) return;
      setLine(btn.dataset.preset || "");
      queueGenerate("preset");
      if (lineInput) lineInput.focus({ preventScroll: true });
    });
  }

  if (form) form.addEventListener("submit", (ev) => ev.preventDefault());

  /* ═══ 4. 이미지 저장 ════════════════════════════════════ */
  const stamp = () => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  };

  const announce = (msg) => { if (actionStatus) actionStatus.textContent = msg; };

  const flash = (btn, label, ms = 2200) => {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.classList.add("is-done");
    btn.textContent = label;
    announce(label);
    window.setTimeout(() => {
      btn.classList.remove("is-done");
      btn.textContent = btn.dataset.label;
    }, ms);
  };

  if (saveBtn) {
    saveBtn.dataset.label = saveBtn.textContent;
    saveBtn.addEventListener("click", () => {
      const exam = byId.get(state.exam) || EXAMS[0];
      const name = `ssukkeut-cheer-${exam.id}-${stamp()}.png`;
      const done = (url, revoke) => {
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revoke) window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        flash(saveBtn, "저장했습니다");
        track("ssukkeut_cheer_download", trackBase());
      };
      /* 글자 조각이 덜 온 상태로 저장하면 그 글자만 폴백으로 찍히므로 먼저 기다린다 */
      whenCardFontsReady().then(() => {
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (!blob) { done(canvas.toDataURL("image/png"), false); return; }
            done(URL.createObjectURL(blob), true);
          }, "image/png");
        } else {
          done(canvas.toDataURL("image/png"), false);
        }
      });
    });
  }

  /* ═══ 5. 공유 문구 복사 ═════════════════════════════════ */
  function shareText() {
    const exam = byId.get(state.exam) || EXAMS[0];
    const scene = MODES[state.mode] || MODES.before;
    const body = state.line.trim() || scene.defaultLine;
    return `${body}\n\n${state.to}에게 건네는 ${scene.shareScene}.\n쓱끝 ${exam.name}: ${exam.shareUrl}`;
  }

  const legacyCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  };

  if (copyBtn) {
    copyBtn.dataset.label = copyBtn.textContent;
    copyBtn.addEventListener("click", () => {
      const text = shareText();
      const ok = () => {
        flash(copyBtn, "복사했습니다");
        track("ssukkeut_cheer_copy", trackBase());
      };
      const fail = () => {
        if (legacyCopy(text)) ok();
        else {
          announce("복사하지 못했습니다. 공유 문구를 길게 눌러 직접 복사해 주세요.");
          copyBtn.classList.remove("is-done");
          copyBtn.textContent = copyBtn.dataset.label;
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, fail);
      } else {
        fail();
      }
    });
  }

  /* ═══ 6. 시작 ═══════════════════════════════════════════ */
  applyModeCopy();
  if (daySwitch) syncPickedClass(daySwitch, (el) => el.dataset.day === state.mode);
  syncPickedClass(picker, (el) => el.dataset.exam === state.exam);
  syncPickedClass(toPicker, (el) => el.dataset.to === state.to);
  syncMeta();
  applyFilter();
  draw();

  /* 카드에만 쓰인 글자의 서브셋이 늦게 도착하면 그때 다시 그린다 */
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", scheduleDraw);
  }
  whenCardFontsReady();
  window.addEventListener("load", draw);
  /* 아이콘·폰트가 늦게 떠도 미리보기가 비지 않도록 한 번 더 */
  window.setTimeout(draw, 1200);
})();
