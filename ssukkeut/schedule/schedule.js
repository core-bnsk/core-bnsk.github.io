/* BNSK LABS — /ssukkeut/schedule/ 쓱끝 20종 시험일정 · D-Day 전용 스크립트
   app.js(공용)의 reveal 동작은 그대로 두고, 이 페이지에서만 필요한 것만 얹는다.
   1) 오늘 날짜 기준 D-Day 계산  2) 곧 다가오는 시험 4개 자동 정렬
   3) 카테고리 필터 탭  4) 헤더 스크롤 반응·reveal 지연값 정리 */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY_MS = 86400000;

  /* ── 1. reveal 지연값 정리 ──────────────────────────────── */
  if (!reduce) {
    document.querySelectorAll(".reveal").forEach((el) => {
      const clear = () => { el.style.transitionDelay = ""; };
      el.addEventListener("transitionend", clear, { once: true });
      setTimeout(clear, 2000);
    });
  }

  /* ── 2. 스크롤 위치에 따른 헤더 미세 반응 ───────────────── */
  const head = document.querySelector(".site-head");
  if (head) {
    let ticking = false;
    const update = () => {
      ticking = false;
      head.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ── 3. 오늘 날짜(KST)와 D-Day ────────────────────────────
     기기 시간대와 관계없이 한국 날짜(KST = UTC+9) 기준으로 판정한다. */
  const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  const kstNow = new Date(Date.now() + KST_OFFSET_MS);
  const y = kstNow.getUTCFullYear();
  const mo = kstNow.getUTCMonth();
  const d = kstNow.getUTCDate();
  const todayUTC = Date.UTC(y, mo, d);
  const WEEK = "일월화수목금토";
  const todayText = y + ". " + (mo + 1) + ". " + d + ".(" + WEEK[kstNow.getUTCDay()] + ")";
  document.querySelectorAll("[data-today]").forEach((el) => { el.textContent = todayText; });

  const parseISO = (iso) => {
    const p = String(iso).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  };
  const diffDays = (iso) => Math.round((parseISO(iso) - todayUTC) / DAY_MS);
  const ddayText = (n) => (n === 0 ? "D-DAY" : "D-" + n);
  const rangeText = (startIso, endIso) => {
    const a = String(startIso).split("-").map(Number);
    const b = String(endIso).split("-").map(Number);
    if (a[1] === b[1]) return a[1] + "/" + a[2] + "~" + b[2];
    return a[1] + "/" + a[2] + "~" + b[1] + "/" + b[2];
  };

  const cards = Array.from(document.querySelectorAll(".sched-card"));
  const upcoming = [];

  cards.forEach((card) => {
    const ddayEl = card.querySelector("[data-dday]");
    if (!ddayEl) return;
    const valueEl = card.querySelector("[data-dday-value]");
    const nextEl = card.querySelector("[data-next-text]");
    const inlineEl = card.querySelector("[data-rolling-dday]");
    const kind = ddayEl.dataset.kind || ddayEl.getAttribute("data-kind");

    if (kind === "fixed") {
      let raw = [];
      try { raw = JSON.parse(ddayEl.dataset.events || "[]"); } catch (e) { raw = []; }
      /* 이벤트: [시작일, 종료일(하루 일정은 ""), 시작 전 표시, 날짜 표기, 짧은 이름, 예정 여부] */
      const events = raw.map((ev) => ({
        start: ev[0],
        end: ev[1] || ev[0],
        label: ev[2],
        date: ev[3],
        short: ev[4] || ev[2],
        tentative: !!ev[5],
      })).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
      /* 종료일이 오늘( KST ) 이상인 첫 일정 = 지금 진행 중이거나 다음 일정 */
      const next = events.find((ev) => parseISO(ev.end) >= todayUTC);
      const flagEl = ddayEl.querySelector("[data-dday-flag]");
      if (next) {
        const startMs = parseISO(next.start);
        const endMs = parseISO(next.end);
        const isRange = endMs > startMs;
        const n = Math.round((startMs - todayUTC) / DAY_MS);
        const ongoing = isRange && todayUTC >= startMs && todayUTC <= endMs;
        const onStartDay = ongoing && todayUTC === startMs;
        if (ongoing) {
          /* 기간형 시험: 시작일~종료일 동안 '진행 중', 종료 다음 날부터 다음 일정으로 넘어간다 */
          const during = next.short.replace(/\s*시작$/, "") + " 진행 중";
          const range = rangeText(next.start, next.end);
          if (valueEl) valueEl.textContent = onStartDay ? "D-DAY" : "진행 중";
          if (nextEl) nextEl.textContent = during + " · " + range;
          ddayEl.classList.toggle("is-today", onStartDay);
          ddayEl.classList.toggle("is-ongoing", !onStartDay);
          upcoming.push({
            id: card.id,
            name: card.dataset.name || "",
            order: Number(card.dataset.order) || 99,
            when: startMs,
            days: 0,
            ongoing: true,
            onStartDay: onStartDay,
            tentative: next.tentative,
            what: during + (next.tentative ? " 예정" : ""),
          });
        } else {
          if (valueEl) valueEl.textContent = ddayText(n);
          if (nextEl) nextEl.textContent = next.label + " · " + next.date + (next.tentative ? " 예정" : "");
          ddayEl.classList.toggle("is-today", n === 0);
          ddayEl.classList.remove("is-ongoing");
          upcoming.push({
            id: card.id,
            name: card.dataset.name || "",
            order: Number(card.dataset.order) || 99,
            when: startMs,
            days: n,
            tentative: next.tentative,
            what: next.short + (next.tentative ? " 예정" : ""),
          });
        }
        if (flagEl) flagEl.hidden = !next.tentative;
        ddayEl.classList.toggle("is-tentative", next.tentative);
      } else {
        if (valueEl) valueEl.textContent = "2028 공고 전";
        ddayEl.classList.add("is-done");
        ddayEl.classList.remove("is-today", "is-ongoing", "is-tentative");
        if (flagEl) flagEl.hidden = true;
        if (nextEl) nextEl.textContent = "2027년 일정 종료 · 다음 일정은 공고 후 반영";
      }
      return;
    }

    if (kind === "rolling") {
      const label = ddayEl.getAttribute("data-label") || "상시 접수";
      if (valueEl) valueEl.textContent = label;
      const rdate = ddayEl.getAttribute("data-rolling-date") || "";
      if (inlineEl) {
        if (rdate) {
          const n = diffDays(rdate);
          if (n >= 0) {
            inlineEl.textContent = n === 0 ? "오늘" : "D-" + n;
            inlineEl.hidden = false;
          } else {
            inlineEl.hidden = true;
          }
        } else {
          inlineEl.hidden = true;
        }
      }
      if (rdate && ddayEl.getAttribute("data-rolling-kind") === "exam") {
        const n = diffDays(rdate);
        if (n >= 0) {
          upcoming.push({
            id: card.id,
            name: card.dataset.name || "",
            order: Number(card.dataset.order) || 99,
            when: parseISO(rdate),
            days: n,
            what: ddayEl.getAttribute("data-rolling-short") || "시험 시작",
          });
        }
      }
      return;
    }

    /* pending: 서버(빌드) 시점 그대로 "발표 전"을 유지한다 */
    if (valueEl) valueEl.textContent = ddayEl.getAttribute("data-label") || "발표 전";
  });

  /* ── 4. 곧 다가오는 시험 4개 ─────────────────────────────── */
  const list = document.getElementById("nextup-list");
  if (list) {
    upcoming.sort((a, b) => a.when - b.when || a.order - b.order);
    const top = upcoming.slice(0, 4);
    list.textContent = "";
    top.forEach((it) => {
      const li = document.createElement("li");
      li.className = "nextup-item";
      const a = document.createElement("a");
      a.className = "nextup-chip";
      a.href = "#" + it.id;
      const topRow = document.createElement("span");
      topRow.className = "nextup-top";
      const nm = document.createElement("span");
      nm.className = "nextup-name";
      nm.textContent = it.name;
      const dd = document.createElement("span");
      dd.className = "nextup-dday";
      if (it.ongoing) dd.classList.add("is-ongoing");
      if (it.ongoing && !it.onStartDay) dd.textContent = "진행 중";
      else dd.textContent = ddayText(it.days);
      topRow.append(nm, dd);
      const what = document.createElement("span");
      what.className = "nextup-what";
      what.textContent = it.what;
      a.append(topRow, what);
      li.append(a);
      list.append(li);
    });
    const section = document.getElementById("nextup");
    if (section && top.length === 0) section.hidden = true;
  }

  /* ── 5. 시험 카테고리 필터 탭 ────────────────────────────── */
  const filterBar = document.querySelector(".exam-filter");
  if (filterBar) {
    const tabs = Array.from(filterBar.querySelectorAll(".filter-tab"));
    const indicator = filterBar.querySelector(".filter-indicator");
    const status = document.getElementById("exam-filter-status");

    const moveIndicator = () => {
      const active = filterBar.querySelector(".filter-tab.is-active");
      if (!active || !indicator) return;
      indicator.style.width = active.offsetWidth + "px";
      indicator.style.transform = "translateX(" + active.offsetLeft + "px)";
      indicator.classList.add("is-visible");
    };

    const applyFilter = (key) => {
      let shown = 0;
      cards.forEach((card) => {
        const show = key === "all" || card.dataset.category === key;
        card.hidden = !show;
        if (show) shown += 1;
      });
      tabs.forEach((tab) => {
        const on = tab.dataset.filter === key;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-pressed", on ? "true" : "false");
      });
      moveIndicator();
      const active = filterBar.querySelector(".filter-tab.is-active");
      if (active && filterBar.scrollWidth > filterBar.clientWidth) {
        active.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "nearest", block: "nearest" });
      }
      if (status && active) {
        const label = active.textContent.trim().split(/\s+/)[0];
        status.textContent = label + " " + shown + "종을 보여 주는 중";
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => applyFilter(tab.dataset.filter || "all"));
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(moveIndicator, 120);
    });
    window.addEventListener("load", moveIndicator);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
    moveIndicator();
  }
})();
