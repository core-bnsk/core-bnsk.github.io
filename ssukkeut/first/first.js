/* BNSK LABS — /ssukkeut/first/ 「첫 장, 쓱.」 — 쓱끝 24종
   0원 · 전부 브라우저 안에서 끝나는 정적 페이지.
   - 문항 데이터는 first-data.js (core-bnsk/ssukkeut 공개 버전 데이터의 각 앱 questions[0]을 한 글자도 바꾸지 않고 옮겼다).
   - 시험별 첫 문항은 4지 21종 · 5지 3종(공인중개사 1차·KBS한국어·한국사) 원문 그대로다.
   - 정답·해설은 이 웹페이지에서만 보여 주고, 카드(1080×1350)와 공유 문구에는
     정답을 싣지 않는다.
   - 바깥으로 나가는 링크는 그 시험의 쓱끝 공식 토스 공유 링크(단방향 유입)뿐이다.
   - ?exam=<slug> (24종: driver·com2·sqld·com1·eip·adsp·elec-eng·elec-func·isa·fire-elec·
     hazmat·forklift·drone·hansik·baking·hair·sports2·kbs-korean·realtor-1·history-adv·
     excavator·welding·jobcounselor2·hazmat-ind)로
     그 시험의 첫 문항을 바로 연다. 시험을 바꾸면 주소·제목도 바뀐다.
   - ?exam=com1|com2&mode=reg — 「컴활 첫 접수, 1월 4일」 접수 모드(컴활 1·2급).
     대한상의 공지 제634호(2026-12-22) 기준 안내·카드·공유 문구로 바뀌고,
     GA4 이벤트에는 mode:"reg"만 더한다(새 이벤트명 없음).
   - ?exam=elec-func|hazmat&mode=reg — 「기능사 1회, 1월 5일 10시」 접수 모드(정기 기능사 2종).
     Q-Net 공고 제2026-195호(2026-11-27) 기준. 같은 엔진·같은 이벤트에 mode:"reg"만 더한다.
   - 서버 요청 0 · 입력값 없음. GA4에는 시험 id·고른 보기 번호·정답 여부·버튼 사용만
     보낸다. 토스 이동 클릭(ssukkeut_first_toss_click)은 assets/ga4-events.js가 보낸다.
   - 토스 이동 CTA 위 1줄(TOSS_NOTE)은 12/26 콘솔 유입 TOP3(com2·isa·driver)에만 붙는다.
     링크는 기존 #first-toss 하나 그대로라 이벤트 이름·파라미터는 바뀌지 않는다. */
(() => {
  "use strict";

  const DATA = window.SSUKKEUT_FIRST_DATA;
  if (!DATA) return;
  const ORDER = Object.keys(DATA);
  const byId = (id) => (id && DATA[id] ? DATA[id] : DATA[ORDER[0]]);

  const switchEl = document.getElementById("exam-switch");
  const qCategory = document.getElementById("q-category");
  const qExamName = document.getElementById("q-exam-name");
  const qTitle = document.getElementById("q-title");
  const qOptions = document.getElementById("q-options");
  const revealBtn = document.getElementById("reveal-btn");
  const pickHint = document.getElementById("pick-hint");
  const answerPanel = document.getElementById("answer-panel");
  const answerText = document.getElementById("answer-text");
  const answerPicked = document.getElementById("answer-picked");
  const tipSummary = document.getElementById("tip-summary");
  const tipTrap = document.getElementById("tip-trap");
  const tipMnemonic = document.getElementById("tip-mnemonic");
  const basisText = document.getElementById("q-basis-text");
  const canvas = document.getElementById("first-canvas");
  const saveBtn = document.getElementById("save-card");
  const copyBtn = document.getElementById("copy-text");
  const actionStatus = document.getElementById("action-status");
  const shareBody = document.getElementById("share-body");
  const tossLink = document.getElementById("first-toss");
  const tossNote = document.getElementById("first-toss-note");
  const firstStatus = document.getElementById("first-status");
  const h1Exam = document.getElementById("h1-exam");
  const regSection = document.getElementById("reg");
  const regCards = document.querySelectorAll("[data-reg-group]");
  const regExamNames = document.querySelectorAll("[data-reg-exam-name]");
  const heroRegPre = document.getElementById("hero-reg-pre");
  const heroRegBig = document.getElementById("hero-reg-big");
  const firstHero = document.querySelector(".first-hero");
  const heroKickerFirst = document.getElementById("hero-kicker-first");
  const heroKickerReg = document.getElementById("hero-kicker-reg");
  const heroTitleFirst = document.getElementById("hero-title-first");
  const heroTitleReg = document.getElementById("hero-title-reg");
  const heroLedeFirst = document.getElementById("hero-lede-first");
  const heroLedeReg = document.getElementById("hero-lede-reg");
  const heroNoteFirst = document.getElementById("hero-note-first");
  const heroNoteReg = document.getElementById("hero-note-reg");
  const heroCta = document.getElementById("hero-cta");
  const previewTitle = document.getElementById("preview-title");

  if (!switchEl || !qOptions || !canvas) return;

  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const FONT_STACK = '-apple-system, BlinkMacSystemFont, "Pretendard Variable", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const INK = "#1D1D1F";
  const MUTED = "#6E6E73";
  const SUBTLE = "#86868B";
  const HAIRLINE = "#E4E4E9";
  const BLUE = "#0071E3";

  const HINT_DEFAULT = "보기를 고르지 않아도 정답과 해설을 바로 볼 수 있습니다.";
  const HINT_PICKED = "다른 보기를 누르면 답을 바꿀 수 있습니다. 정답 보기를 누르면 해설이 펼쳐집니다.";
  const HINT_REVEALED = "다시 풀기를 누르면 처음 상태로 돌아갑니다.";

  /* 토스 이동 CTA 위 1줄 — 12/26 콘솔 실측 유입 TOP3(컴활 2급·산업안전기사·운전면허)에만 붙인다.
     운전면허는 앱 안에서 40문항 실전 모의를 '40문제 연습'이라 부른다(engine AppHeader). */
  const TOSS_NOTE = {
    com2: "오늘 3분만 풀면 토스에서 오답 덱과 실전 모의까지 무료로 이어집니다.",
    isa: "오늘 3분만 풀면 토스에서 오답 덱과 실전 모의까지 무료로 이어집니다.",
    driver: "오늘 3분만 풀면 토스에서 오답 덱과 40문제 연습까지 무료로 이어집니다."
  };

  /* 접수 모드(mode=reg) — 두 계열.
     ① com: 컴활 1·2급 — 「컴활 첫 접수, 1월 4일」. 대한상의 공지 제634호(2026-12-22) 기준.
     ② craftsman: 정기 기능사 1회 — 「기능사 1회, 1월 5일 10시」. Q-Net 공고 제2026-195호(2026-11-27) 기준.
        쓱끝 24종 가운데 정기 기능사 1회는 전기기능사·위험물기능사 둘뿐이다
        (지게차운전·한식조리·제과·제빵·미용사(일반)·굴착기운전은 상시검정, 드론은 초경량비행장치,
        피복아크용접기능사는 2027~2030 출제기준). */
  const REG_GROUPS = {
    com: {
      exams: ["com1", "com2"],
      kicker: "2027 첫 접수",
      title: "컴활 첫 접수, 1월 4일",
      titlePre: "컴활 첫 접수,",
      titleBig: "1월 4일",
      titleLines: ["컴활 첫 접수,", "1월 4일"],
      lede: "대한상의 접수 시스템은 0시 재개 예정. 시험장별 개설 날짜와 시간을 확인하세요.",
      heroLede: ["대한상의 접수 시스템은 0시 재개 예정.", "시험장별 개설 날짜와 시간을 확인하세요."],
      heroNote: ["대한상의 공지 제634호(2026. 12. 22.) 기준.", "지역별 개설 시각은 해당 상공회의소 공지에서 확인하세요."],
      facts: [
        { label: "시험장별 개설", value: "서울·김해는 1/4 0시, 부산·고양은 10시, 광명은 1/5 10시 이후" },
        { label: "연말 점검", value: "12/30 18시~1/3 24시 홈페이지·접수 시스템·코참패스 중단 예정" }
      ],
      shareExtra: [],
      sourceLines: ["지역별 공지 license.korcham.net/customer/sangwiGuide.do"],
      sourceIsLink: true,
      shareHead: "2027 첫 접수 — 컴활 첫 접수, 1월 4일",
      shareLink1: "지역별 접수 안내 https://license.korcham.net/customer/sangwiGuide.do",
      shareLink2: "대한상의 공지 제634호 https://license.korcham.net/customer/noticeview.do?num=269326",
      metaDesc: "2027년 컴활 첫 접수는 1월 4일. 대한상의 접수 시스템은 0시 재개 예정. 시험장별 개설 날짜와 시간을 확인하세요. 서울·김해는 1/4 0시, 부산·고양은 10시, 광명은 1/5 10시 이후. 연말 점검 12/30 18시~1/3 24시."
    },
    craftsman: {
      exams: ["elec-func", "hazmat"],
      kicker: "2027 기능사 1회",
      title: "기능사 1회, 1월 5일 10시",
      titlePre: "기능사 1회,",
      titleBig: "1월 5일 10시",
      titleLines: ["1월 5일,", "10시."],
      lede: "Q-Net 원서접수는 첫날 10:00부터 마지막 날 18:00까지.",
      heroLede: ["Q-Net 원서접수는 첫날 10:00부터 마지막 날 18:00까지."],
      heroNote: ["Q-Net 공고 제2026-195호(2026. 11. 27.) 기준.", "종목·지역별로 접수 시작 시각이 다를 수 있어요."],
      facts: [
        { label: "필기 원서접수", value: "1.5(화) 10:00 ~ 1.8(금) 18:00" },
        { label: "필기·발표", value: "필기 1.19(화)~1.23(토) · 발표 1.29(금)" }
      ],
      shareExtra: ["· 실기: 접수 2.2(화)~2.5(금) · 시험 3.13(토)~3.31(수)"],
      sourceLines: [
        "Q-Net 공고 제2026-195호(2026. 11. 27.) · q-net.or.kr",
        "종목·지역별로 접수 시작 시각이 다를 수 있어요."
      ],
      sourceIsLink: false,
      shareHead: "2027 기능사 1회 — 기능사 1회, 1월 5일 10시",
      shareLink1: "Q-Net 원서접수 https://www.q-net.or.kr/",
      shareLink2: "Q-Net 공고 제2026-195호 https://www.q-net.or.kr/man004.do?ARTL_SEQ=5283125&BOARD_ID=Q001",
      metaDesc: "2027년 기능사 1회 필기 원서접수는 1월 5일 10시부터 1월 8일 18시까지. 필기 1월 19일~23일, 합격자 발표 1월 29일, 실기 3월 13일~31일. 종목·지역별로 접수 시작 시각이 다를 수 있습니다. Q-Net 공고 제2026-195호(2026. 11. 27.) 기준."
    }
  };

  const regGroupOf = (examId) => {
    if (REG_GROUPS.com.exams.includes(examId)) return "com";
    if (REG_GROUPS.craftsman.exams.includes(examId)) return "craftsman";
    return null;
  };

  const state = { exam: ORDER[0], mode: null, picked: null, revealed: false };
  let examChosen = false;

  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get("exam");
    if (param && ORDER.includes(param)) { state.exam = param; examChosen = true; }
    if (params.get("mode") === "reg" && regGroupOf(state.exam)) state.mode = "reg";
  } catch (err) { /* 주소를 읽지 못하면 첫 시험(운전면허)으로 시작 */ }

  /* 접수 모드가 아닌 시험에 남아 있는 ?mode=reg 는 주소에서 지운다(?exam=isa&mode=reg → ?exam=isa).
     화면은 원래 일반 모드로 열리지만 주소를 그대로 복사해 공유하면 mode=reg가 따라붙어 오해를 준다. */
  try {
    const p0 = new URLSearchParams(window.location.search);
    if (p0.get("mode") === "reg" && state.mode !== "reg") {
      const u0 = new URL(window.location.href);
      u0.searchParams.delete("mode");
      window.history.replaceState(null, "", u0.toString());
    }
  } catch (err) { /* 주소를 만질 수 없는 환경이면 그냥 둔다 */ }

  /* ═══ GA4 계측 ═══════════════════════════════════════════════
     공용 assets/ga4-events.js의 bnskGa.track으로 이벤트를 보낸다.
     보기 원문·질문 텍스트는 보내지 않고, 시험 id·고른 보기 번호(1~4, 없으면 0)·
     정답 여부(correct|wrong|none)·버튼 사용 여부만 보낸다. */
  const PAGE_PATH = window.location.pathname;
  const track = (name, params) => {
    if (window.bnskGa && typeof window.bnskGa.track === "function") {
      window.bnskGa.track(name, params);
    }
  };
  const regGroup = () => (state.mode === "reg" ? regGroupOf(state.exam) : null);
  const regCfg = () => { const g = regGroup(); return g ? REG_GROUPS[g] : null; };
  const isReg = () => regGroup() !== null;
  const modeParam = () => (isReg() ? { mode: "reg" } : {});
  const examBase = () => ({ exam_id: state.exam, page_path: PAGE_PATH, ...modeParam() });

  /* ═══ 텍스트 줄바꿈 (한국어 어절 단위) ═══════════════════════ */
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
    const words = String(text).trim().split(/\s+/).filter(Boolean);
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

  /* ═══ 카드 그리기 (정답·해설 없음) ═══════════════════════════ */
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
    const exam = byId(state.exam);
    if (isReg()) { drawReg(exam); return; }
    const pad = 96;
    const right = W - pad;
    const maxWidth = right - pad;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";

    /* 상단 — 브랜드 + 첫 장, 쓱. */
    ctx.textAlign = "left";
    setFont(700, 32);
    ctx.fillStyle = INK;
    ctx.fillText("쓱끝", pad, 118);
    const brandW = ctx.measureText("쓱끝").width;
    setFont(500, 30);
    ctx.fillStyle = SUBTLE;
    ctx.fillText("첫 장, 쓱.", pad + brandW + 22, 118);
    hairline(pad, 168, right);

    /* 시험 — 아이콘 + 이름 + 기준 */
    const iconBox = 104;
    const iconY = 212;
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

    const nameX = pad + iconBox + 30;
    const nameMax = right - nameX;
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    let nameSize = 42;
    setFont(700, nameSize);
    while (nameSize > 28 && ctx.measureText(exam.name).width > nameMax) { nameSize -= 2; setFont(700, nameSize); }
    ctx.fillText(exam.name, nameX, iconY + 48);
    ctx.fillStyle = MUTED;
    let subSize = 25;
    setFont(500, subSize);
    while (subSize > 18 && ctx.measureText(exam.exam).width > nameMax) { subSize -= 1; setFont(500, subSize); }
    ctx.fillText(exam.exam, nameX, iconY + 90);

    /* 문제 — 정답·해설은 싣지 않는다 */
    let qSize = 36;
    let qLines = [];
    for (const size of [58, 54, 50, 46, 42, 38, 36]) {
      setFont(700, size);
      const lines = balancedLines(exam.question, maxWidth);
      qSize = size;
      qLines = lines;
      if (lines.length <= (size >= 46 ? 2 : 3)) break;
    }
    setFont(700, qSize);
    ctx.fillStyle = INK;
    const qLineH = qSize * 1.32;
    const qFirst = 462;
    qLines.forEach((line, i) => {
      ctx.fillText(line, pad, qFirst + i * qLineH);
    });

    /* 보기 — 원문 그대로(4지·5지), 정답 표시 없음 */
    const optionCount = exam.options.length;
    const optionsTop = Math.max(630, qFirst + (qLines.length - 1) * qLineH + 78);
    const optH = optionCount >= 5 ? 74 : 84;
    const optGap = optionCount >= 5 ? 10 : 14;
    let optSize = 34;
    for (const text of exam.options) {
      let s = 34;
      while (s > 24) {
        setFont(500, s);
        if (ctx.measureText(text).width <= right - pad - 122) break;
        s -= 2;
      }
      optSize = Math.min(optSize, s);
    }
    exam.options.forEach((text, i) => {
      const y = optionsTop + i * (optH + optGap);
      ctx.fillStyle = "#F5F5F7";
      roundRect(pad, y, right - pad, optH, 22);
      ctx.fill();

      ctx.textAlign = "left";
      setFont(700, 25);
      ctx.fillStyle = BLUE;
      ctx.fillText(String(i + 1), pad + 30, y + optH / 2 + 9);

      setFont(500, optSize);
      ctx.fillStyle = INK;
      ctx.fillText(text, pad + 76, y + optH / 2 + optSize * 0.36);
    });

    /* 하단 — 역할 분리 문구 + 같은 문항을 다시 여는 웹 주소 */
    hairline(pad, 1126, right);
    ctx.textAlign = "left";
    setFont(600, 32);
    ctx.fillStyle = INK;
    ctx.fillText("정답·해설은 웹의 '첫 장, 쓱.'에서.", pad, 1194);
    const foot = `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`;
    let footSize = 32;
    while (footSize > 24 && ctx.measureText(foot).width > maxWidth) { footSize -= 2; setFont(600, footSize); }
    ctx.fillText(foot, pad, 1248);
    ctx.fillStyle = BLUE;
    const url = `bnsklabs.com/ssukkeut/first/?exam=${exam.id}`;
    let urlSize = 25;
    while (urlSize > 19 && ctx.measureText(url).width > maxWidth) { urlSize -= 1; setFont(500, urlSize); }
    ctx.fillText(url, pad, 1306);
  };

  /* ═══ 접수 카드 그리기 (mode=reg) ═══════════════════════════
     ① com 「컴활 첫 접수, 1월 4일」 — 대한상의 공지 제634호(2026-12-22)
     ② craftsman 「기능사 1회, 1월 5일 10시」 — Q-Net 공고 제2026-195호(2026-11-27)
     정답·해설은 싣지 않는다. 출처 줄은 카드 본문 가까이에 둔다. */
  const drawReg = (exam) => {
    const cfg = regCfg();
    if (!cfg) return;
    const pad = 96;
    const right = W - pad;
    const maxWidth = right - pad;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";

    /* 상단 — 브랜드 + 첫 장, 쓱. */
    ctx.textAlign = "left";
    setFont(700, 32);
    ctx.fillStyle = INK;
    ctx.fillText("쓱끝", pad, 118);
    const brandW = ctx.measureText("쓱끝").width;
    setFont(500, 30);
    ctx.fillStyle = SUBTLE;
    ctx.fillText("첫 장, 쓱.", pad + brandW + 22, 118);
    hairline(pad, 168, right);

    /* 시험 — 아이콘 + 이름 + 기준 */
    const iconBox = 104;
    const iconY = 200;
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

    const nameX = pad + iconBox + 30;
    const nameMax = right - nameX;
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    let nameSize = 42;
    setFont(700, nameSize);
    while (nameSize > 28 && ctx.measureText(exam.name).width > nameMax) { nameSize -= 2; setFont(700, nameSize); }
    ctx.fillText(exam.name, nameX, iconY + 48);
    ctx.fillStyle = MUTED;
    let subSize = 25;
    setFont(500, subSize);
    while (subSize > 18 && ctx.measureText(exam.exam).width > nameMax) { subSize -= 1; setFont(500, subSize); }
    ctx.fillText(exam.exam, nameX, iconY + 90);

    /* 키커 · 큰 글 — 컴활은 「컴활 첫 접수, 1월 4일」, 기능사는 「1월 5일, 10시.」 */
    ctx.fillStyle = BLUE;
    setFont(700, 30);
    ctx.fillText(cfg.kicker, pad, 396);

    ctx.fillStyle = INK;
    let t1 = 82;
    setFont(700, t1);
    while (t1 > 56 && ctx.measureText(cfg.titleLines[0]).width > maxWidth) { t1 -= 2; setFont(700, t1); }
    ctx.fillText(cfg.titleLines[0], pad, 500);
    let t2 = 104;
    setFont(700, t2);
    while (t2 > 56 && ctx.measureText(cfg.titleLines[1]).width > maxWidth) { t2 -= 2; setFont(700, t2); }
    ctx.fillText(cfg.titleLines[1], pad, 622);

    /* 안내 — 두 줄을 넘기면 글자를 줄인다 */
    let ledeSize = 34;
    setFont(600, ledeSize);
    let ledeLines = balancedLines(cfg.lede, maxWidth);
    while (ledeLines.length > 2 && ledeSize > 24) {
      ledeSize -= 2;
      setFont(600, ledeSize);
      ledeLines = balancedLines(cfg.lede, maxWidth);
    }
    const ledeLineH = Math.round(ledeSize * 1.35);
    ctx.fillStyle = INK;
    ledeLines.forEach((line, i) => ctx.fillText(line, pad, 704 + i * ledeLineH));

    /* 사실 — 각 항목 값은 두 줄을 넘기면 글자를 줄이고, 박스 높이는 실제 줄 수에 맞춘다 */
    const bx = pad + 34;
    const bMax = right - pad - 68;
    const factLayout = cfg.facts.map((f) => {
      let size = 30;
      setFont(600, size);
      let lines = balancedLines(f.value, bMax);
      while (lines.length > 2 && size > 22) {
        size -= 2;
        setFont(600, size);
        lines = balancedLines(f.value, bMax);
      }
      return { label: f.label, lines, size, lineH: Math.round(size * 1.27) };
    });
    const boxY = 806;
    const padTop = 46;
    const labelGap = 40;
    const rowGap = 50;
    const sourceGap = 46;
    const sourceLineH = 32;
    const sourceCount = cfg.sourceLines.length;
    const boxH = padTop
      + factLayout.reduce((acc, f) => acc + labelGap + (f.lines.length - 1) * f.lineH, 0)
      + rowGap * (factLayout.length - 1)
      + sourceGap + (sourceCount - 1) * sourceLineH + 24;
    ctx.fillStyle = "#F5F5F7";
    roundRect(pad, boxY, right - pad, boxH, 28);
    ctx.fill();

    let by = boxY + padTop;
    factLayout.forEach((f) => {
      ctx.fillStyle = MUTED;
      setFont(700, 23);
      ctx.fillText(f.label, bx, by);
      ctx.fillStyle = INK;
      setFont(600, f.size);
      f.lines.forEach((line, i) => ctx.fillText(line, bx, by + labelGap + i * f.lineH));
      by = by + labelGap + (f.lines.length - 1) * f.lineH + rowGap;
    });
    const lastValueY = by - rowGap;

    /* 출처 줄 — 컴활은 링크(파랑), 기능사는 공고 각주(회색). 폭을 넘으면 글자를 줄인다. */
    ctx.fillStyle = cfg.sourceIsLink ? BLUE : MUTED;
    cfg.sourceLines.forEach((line, i) => {
      let size = 22;
      setFont(500, size);
      while (size > 17 && ctx.measureText(line).width > bMax) { size -= 1; setFont(500, size); }
      ctx.fillText(line, bx, lastValueY + sourceGap + i * sourceLineH);
    });

    /* 하단 — 역할 분리 문구 + 접수 모드 웹 주소 */
    hairline(pad, 1140, right);
    ctx.textAlign = "left";
    setFont(600, 32);
    ctx.fillStyle = INK;
    ctx.fillText("정답·해설은 웹의 '첫 장, 쓱.'에서.", pad, 1198);
    const foot = `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`;
    let footSize = 32;
    setFont(600, footSize);
    while (footSize > 24 && ctx.measureText(foot).width > maxWidth) { footSize -= 2; setFont(600, footSize); }
    ctx.fillText(foot, pad, 1252);
    ctx.fillStyle = BLUE;
    const url = `bnsklabs.com/ssukkeut/first/?exam=${exam.id}&mode=reg`;
    let urlSize = 25;
    setFont(500, urlSize);
    while (urlSize > 19 && ctx.measureText(url).width > maxWidth) { urlSize -= 1; setFont(500, urlSize); }
    ctx.fillText(url, pad, 1306);
  };

  let raf = 0;
  const scheduleDraw = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; draw(); });
  };

  /* ═══ 글꼴 — 카드에 쓰는 글자 조각을 다 받은 뒤 그린다 ═══════════
     Pretendard Variable은 동적 서브셋(unicode-range)이라 '옳' 같은 글자의 woff2 조각은
     그 글자가 화면에 나타날 때 따로 내려받는다. 조각이 오기 전에 canvas에 그리면
     그 글자만 폴백 글꼴로 찍히고, 조각이 뒤늦게 도착해도 다시 그리지 않으면 그대로 남는다
     (헤드리스 검증에서 '옳'만 깨져 보인 원인 — 시험을 바꿀 때 scheduleDraw가 먼저 그렸다).
     → 카드에 실제로 그리는 글자를 넘겨 조각을 기다리고, 도착할 때마다 다시 그린다. */
  const cardText = (exam) => {
    const cfg = regCfg();
    if (cfg) {
      return [
        "쓱끝", "첫 장, 쓱.", exam.name, exam.exam,
        cfg.kicker, cfg.title, cfg.titleLines.join(" "), cfg.lede,
        ...cfg.facts.flatMap((f) => [f.label, f.value]),
        ...cfg.sourceLines,
        "정답·해설은 웹의 '첫 장, 쓱.'에서.",
        `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`,
        `bnsklabs.com/ssukkeut/first/?exam=${exam.id}&mode=reg`
      ].join(" ");
    }
    return [
      "쓱끝", "첫 장, 쓱.", exam.name, exam.exam, exam.question, ...exam.options,
      "정답·해설은 웹의 '첫 장, 쓱.'에서.",
      `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`,
      `bnsklabs.com/ssukkeut/first/?exam=${exam.id}`
    ].join(" ");
  };

  const loadCardFonts = (exam) => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const text = cardText(exam);
    return Promise.all(
      [500, 600, 700].map((weight) => document.fonts.load(`${weight} 58px "Pretendard Variable"`, text))
    ).then(() => undefined);
  };

  /* 이 시험의 글자 조각이 다 온 뒤 최신 상태로 다시 그린다 */
  const whenCardFontsReady = (exam) => loadCardFonts(exam)
    .then(() => { if (state.exam === exam.id) draw(); })
    .catch(() => {});

  /* ═══ 공유 문구 (정답·해설 없음) ═════════════════════════════ */
  const shareText = () => {
    const exam = byId(state.exam);
    const cfg = regCfg();
    if (cfg) {
      return [
        cfg.shareHead,
        "",
        cfg.lede,
        ...cfg.facts.map((f) => `· ${f.label}: ${f.value}`),
        ...cfg.shareExtra,
        "",
        cfg.shareLink1,
        cfg.shareLink2,
        "",
        "정답·해설은 웹의 '첫 장, 쓱.'에서.",
        `${exam.webUrl}&mode=reg`,
        "",
        `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`,
        exam.shareUrl
      ].join("\n");
    }
    const opts = exam.options.map((o, i) => `${i + 1}. ${o}`);
    return [
      `첫 장, 쓱. — ${exam.cardName}`,
      "",
      exam.question,
      ...opts,
      "",
      "정답·해설은 웹의 '첫 장, 쓱.'에서.",
      exam.webUrl,
      "",
      `토스에서는 쓱끝 ${exam.name} 문제를 더 풀어 보세요.`,
      exam.shareUrl
    ].join("\n");
  };

  /* ═══ 상태 → 화면 ═════════════════════════════════════════ */
  const setPickedClass = (group, isActive) => {
    group.querySelectorAll("[role=radio]").forEach((el) => {
      const active = isActive(el);
      el.classList.toggle("is-selected", active);
      el.setAttribute("aria-checked", active ? "true" : "false");
      el.tabIndex = active ? 0 : -1;
    });
  };

  const renderOptions = () => {
    const exam = byId(state.exam);
    qOptions.innerHTML = "";
    exam.options.forEach((text, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      btn.dataset.index = String(i);
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.tabIndex = i === 0 ? 0 : -1;

      const no = document.createElement("span");
      no.className = "opt-no";
      no.setAttribute("aria-hidden", "true");
      no.textContent = String(i + 1);

      const txt = document.createElement("span");
      txt.className = "opt-text";
      txt.textContent = text;

      const mark = document.createElement("span");
      mark.className = "opt-mark";
      mark.setAttribute("aria-hidden", "true");

      btn.append(no, txt, mark);
      qOptions.appendChild(btn);
    });
  };

  const syncUrl = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("exam", state.exam);
      if (isReg()) url.searchParams.set("mode", "reg");
      else url.searchParams.delete("mode");
      window.history.replaceState(null, "", url.toString());
    } catch (err) { /* 주소를 만질 수 없는 환경이면 그냥 둔다 */ }
  };

  const announce = (msg) => { if (firstStatus) firstStatus.textContent = msg; };

  const setMeta = (selector, text) => {
    document.querySelectorAll(selector).forEach((el) => el.setAttribute("content", text));
  };
  const syncHead = () => {
    if (!examChosen) return;
    const exam = byId(state.exam);
    const cfg = regCfg();
    const title = cfg
      ? `${cfg.title} · 쓱끝 ${exam.name} · BNSK LABS`
      : `첫 장, 쓱. · 2027 ${exam.name} 1번 문제 · BNSK LABS`;
    const desc = cfg
      ? cfg.metaDesc
      : `2027년 첫 시험, 첫 장은 이 한 문제로 시작. 쓱끝 ${exam.name}(${exam.exam}) 1번 문제와 정답·해설을 보고, 정답이 없는 첫 장 카드(1080×1350)와 공유 문구를 만들 수 있습니다.`;
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
  };

  /* ═══ 접수 모드 화면 전환 (mode=reg · 컴활 1·2급 / 기능사 1회) ══════ */
  const syncRegUi = () => {
    const g = regGroup();
    const reg = g !== null;
    const cfg = reg ? REG_GROUPS[g] : null;
    if (regSection) regSection.hidden = !reg;
    regCards.forEach((el) => { el.hidden = !(reg && el.dataset.regGroup === g); });
    if (firstHero) firstHero.classList.toggle("is-reg", reg);
    const pairs = [
      [heroKickerFirst, heroKickerReg], [heroTitleFirst, heroTitleReg],
      [heroLedeFirst, heroLedeReg], [heroNoteFirst, heroNoteReg]
    ];
    pairs.forEach(([normal, regEl]) => {
      if (normal) normal.hidden = reg;
      if (regEl) regEl.hidden = !reg;
    });
    if (cfg) {
      if (heroKickerReg) heroKickerReg.textContent = cfg.kicker;
      if (heroRegPre) heroRegPre.textContent = cfg.titlePre;
      if (heroRegBig) heroRegBig.textContent = cfg.titleBig;
      if (heroLedeReg) heroLedeReg.innerHTML = cfg.heroLede.join("<br>");
      if (heroNoteReg) heroNoteReg.innerHTML = cfg.heroNote.join("<br>");
    }
    regExamNames.forEach((el) => { el.textContent = byId(state.exam).name; });
    if (heroCta) {
      heroCta.setAttribute("href", reg ? "#reg" : "#first");
      heroCta.textContent = reg ? "접수 안내 보기" : "문제 풀기";
    }
    if (previewTitle) previewTitle.textContent = reg ? "접수 카드 미리보기" : "첫 장 카드 미리보기";
  };

  const syncMeta = () => {
    const exam = byId(state.exam);
    document.querySelectorAll(".first-exam").forEach((btn) => {
      const on = btn.dataset.exam === state.exam;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-checked", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });
    qCategory.textContent = exam.category;
    qExamName.textContent = exam.name;
    qTitle.textContent = exam.question;
    basisText.textContent = exam.basis;
    if (h1Exam) h1Exam.textContent = exam.name;
    syncHead();

    if (shareBody) shareBody.textContent = shareText();
    if (tossLink) {
      tossLink.href = exam.shareUrl;
      tossLink.dataset.firstToss = exam.id;
      tossLink.setAttribute("aria-label", `토스에서 쓱끝 ${exam.name} 문제 더 풀기`);
      tossLink.innerHTML = `토스에서 쓱끝 ${exam.name} 문제 더 풀기 <span class="arrow" aria-hidden="true">→</span>`;
    }
    if (tossNote) {
      const note = TOSS_NOTE[exam.id] || "";
      tossNote.textContent = note;
      tossNote.hidden = !note;
    }
    const cfgNow = regCfg();
    canvas.setAttribute("aria-label", cfgNow
      ? `${exam.name} ${cfgNow.title} 접수 카드 미리보기`
      : `${exam.name} 첫 장, 쓱. 카드 미리보기`);
    syncRegUi();
  };

  const render = () => {
    const exam = byId(state.exam);
    syncMeta();

    document.querySelectorAll("#q-options .opt").forEach((btn) => {
      const i = Number(btn.dataset.index);
      const mark = btn.querySelector(".opt-mark");
      const on = state.picked === i;
      btn.classList.toggle("is-selected", on && !state.revealed);
      btn.setAttribute("aria-checked", on ? "true" : "false");
      btn.tabIndex = on || (state.picked === null && i === 0) ? 0 : -1;
      btn.removeAttribute("aria-disabled");

      if (state.revealed) {
        const correct = i === exam.answerIndex;
        const wrongPicked = on && i !== exam.answerIndex;
        btn.classList.toggle("is-correct", correct);
        btn.classList.toggle("is-wrong", wrongPicked);
        btn.classList.toggle("is-dim", !correct && !wrongPicked);
        if (mark) mark.textContent = correct ? "정답" : wrongPicked ? "내 선택" : "";
        btn.setAttribute("aria-disabled", "true");
      } else {
        btn.classList.remove("is-correct", "is-wrong", "is-dim");
        if (mark) mark.textContent = "";
      }
    });

    if (state.revealed) {
      answerText.textContent = `${exam.answerIndex + 1}. ${exam.options[exam.answerIndex]}`;
      const wrongPicked = state.picked !== null && state.picked !== exam.answerIndex;
      if (wrongPicked) {
        answerPicked.textContent = `내가 고른 답 · ${state.picked + 1}. ${exam.options[state.picked]}`;
        answerPicked.hidden = false;
      } else {
        answerPicked.textContent = "";
        answerPicked.hidden = true;
      }
      tipSummary.textContent = exam.summary;
      tipTrap.textContent = exam.trap;
      tipMnemonic.textContent = exam.mnemonic;
      answerPanel.hidden = false;
      answerPanel.classList.remove("is-revealed");
      void answerPanel.offsetWidth;
      answerPanel.classList.add("is-revealed");
      pickHint.textContent = HINT_REVEALED;
    } else {
      answerPanel.hidden = true;
      answerPanel.classList.remove("is-revealed");
      pickHint.textContent = state.picked === null ? HINT_DEFAULT : HINT_PICKED;
    }
  };

  /* ═══ 1. 시험 고르기 ═══════════════════════════════════════ */
  /* 좁은 화면에서는 24종 칩이 한 줄 가로 스트립이다 — 고른 칩이 보이도록 가로만 맞춘다. */
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealSelectedExam = (smooth) => {
    if (switchEl.scrollWidth <= switchEl.clientWidth + 1) return;
    const el = switchEl.querySelector(".first-exam.is-selected");
    if (!el) return;
    const box = switchEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const left = switchEl.scrollLeft + (r.left - box.left) - (switchEl.clientWidth - r.width) / 2;
    switchEl.scrollTo({ left: Math.max(0, left), behavior: smooth && !reduceMotion ? "smooth" : "auto" });
  };

  const selectExam = (id, focus) => {
    if (!ORDER.includes(id) || state.exam === id) {
      if (focus) {
        const el = switchEl.querySelector(`[data-exam="${id}"]`);
        if (el) el.focus({ preventScroll: true });
      }
      return;
    }
    const prevGroup = regGroupOf(state.exam);
    state.exam = id;
    /* 접수 모드는 같은 계열 안에서만 유지한다(컴활 1↔2급, 전기기능사↔위험물기능사). */
    if (state.mode === "reg" && regGroupOf(id) !== prevGroup) state.mode = null;
    state.picked = null;
    state.revealed = false;
    examChosen = true;
    revealBtn.textContent = "정답 보기";
    revealBtn.classList.add("pill-primary");
    revealBtn.classList.remove("pill-ghost");
    renderOptions();
    render();
    syncUrl();
    scheduleDraw();
    whenCardFontsReady(byId(id));
    revealSelectedExam(true);
    track("ssukkeut_first_exam", examBase());
    announce(`${byId(id).name}로 바꿨습니다.`);
    if (focus) {
      const el = switchEl.querySelector(`[data-exam="${id}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  };

  switchEl.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-exam]");
    if (!btn || !switchEl.contains(btn)) return;
    selectExam(btn.dataset.exam, true);
  });
  switchEl.addEventListener("keydown", (ev) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(ev.key)) return;
    const items = Array.from(switchEl.querySelectorAll("[role=radio]"));
    const cur = items.findIndex((el) => el.getAttribute("aria-checked") === "true");
    let next = cur;
    if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = items.length - 1;
    else if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (cur + 1 + items.length) % items.length;
    else next = (cur - 1 + items.length) % items.length;
    ev.preventDefault();
    selectExam(items[next].dataset.exam, true);
  });

  /* ═══ 2. 보기 고르기 ═══════════════════════════════════════ */
  const selectOption = (index, focus) => {
    if (state.revealed) return;
    if (index < 0 || index >= byId(state.exam).options.length) return;
    state.picked = index;
    render();
    announce(`${index + 1}번 보기를 골랐습니다.`);
    if (focus) {
      const el = qOptions.querySelector(`[data-index="${index}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  };

  qOptions.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".opt");
    if (!btn || !qOptions.contains(btn)) return;
    selectOption(Number(btn.dataset.index), false);
  });
  qOptions.addEventListener("keydown", (ev) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(ev.key)) return;
    if (state.revealed) return;
    const items = Array.from(qOptions.querySelectorAll(".opt"));
    const cur = Math.max(0, items.findIndex((el) => el.getAttribute("aria-checked") === "true"));
    let next = cur;
    if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = items.length - 1;
    else if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (cur + 1) % items.length;
    else next = (cur - 1 + items.length) % items.length;
    ev.preventDefault();
    selectOption(next, true);
  });

  /* ═══ 3. 정답 보기 / 다시 풀기 ═════════════════════════════ */
  revealBtn.addEventListener("click", () => {
    const exam = byId(state.exam);
    if (!state.revealed) {
      state.revealed = true;
      revealBtn.textContent = "다시 풀기";
      revealBtn.classList.remove("pill-primary");
      revealBtn.classList.add("pill-ghost");
      render();
      track("ssukkeut_first_answer", {
        exam_id: state.exam,
        picked_option: state.picked === null ? 0 : state.picked + 1,
        answer_result: state.picked === null ? "none" : state.picked === exam.answerIndex ? "correct" : "wrong",
        page_path: PAGE_PATH,
        ...modeParam()
      });
      if (state.picked === null) announce(`정답은 ${exam.answerIndex + 1}번입니다. 해설을 펼쳤습니다.`);
      else if (state.picked === exam.answerIndex) announce("정답입니다. 해설을 펼쳤습니다.");
      else announce(`아쉽지만 정답은 ${exam.answerIndex + 1}번입니다. 해설을 펼쳤습니다.`);
      const panelTop = answerPanel.getBoundingClientRect().top;
      if (panelTop > window.innerHeight * 0.86) {
        answerPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } else {
      state.revealed = false;
      state.picked = null;
      revealBtn.textContent = "정답 보기";
      revealBtn.classList.add("pill-primary");
      revealBtn.classList.remove("pill-ghost");
      render();
      announce("처음 상태로 돌아갔습니다.");
    }
  });

  /* ═══ 4. 이미지 저장 ═══════════════════════════════════════ */
  const stamp = () => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  };

  const flash = (btn, label, ms = 2200) => {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.classList.add("is-done");
    btn.textContent = label;
    if (actionStatus) actionStatus.textContent = label;
    window.setTimeout(() => {
      btn.classList.remove("is-done");
      btn.textContent = btn.dataset.label;
    }, ms);
  };

  if (saveBtn) {
    saveBtn.dataset.label = saveBtn.textContent;
    saveBtn.addEventListener("click", () => {
      const exam = byId(state.exam);
      const name = `ssukkeut-first-${exam.id}-${stamp()}.png`;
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
        track("ssukkeut_first_download", examBase());
      };
      /* 글자 조각이 덜 온 상태로 저장하면 그 글자만 폴백으로 찍히므로 먼저 기다린다 */
      whenCardFontsReady(exam).then(() => {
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

  /* ═══ 5. 공유 문구 복사 ═══════════════════════════════════ */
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
        track("ssukkeut_first_copy", examBase());
      };
      const fail = () => {
        if (legacyCopy(text)) ok();
        else {
          if (actionStatus) actionStatus.textContent = "복사하지 못했습니다. 공유 문구를 길게 눌러 직접 복사해 주세요.";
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

  /* ═══ 6. 시작 ═════════════════════════════════════════════ */
  renderOptions();
  render();
  draw();
  revealSelectedExam(false);
  window.addEventListener("load", () => revealSelectedExam(false));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => revealSelectedExam(false));
  }
  let switchResizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(switchResizeTimer);
    switchResizeTimer = window.setTimeout(() => revealSelectedExam(false), 120);
  });

  /* 카드에만 쓰인 글자의 서브셋이 늦게 도착하면 그때 다시 그린다 */
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", scheduleDraw);
  }
  whenCardFontsReady(byId(state.exam));
  window.addEventListener("load", draw);
  /* 아이콘·폰트가 늦게 떠도 미리보기가 비지 않도록 한 번 더 */
  window.setTimeout(draw, 1200);
})();
