/* BNSK LABS — /ssukkeut/schedule/ 쓱끝 18종 시험일정 · D-Day 전용 스크립트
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

  /* ── 3. 오늘 날짜와 D-Day ────────────────────────────────── */
  const now = new Date();
  const pad2 = (n) => (n < 10 ? "0" + n : "" + n);
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const WEEK = "일월화수목금토";
  const todayText =
    now.getFullYear() + ". " + (now.getMonth() + 1) + ". " + now.getDate() + ".(" + WEEK[now.getDay()] + ")";
  document.querySelectorAll("[data-today]").forEach((el) => { el.textContent = todayText; });

  const parseISO = (iso) => {
    const p = String(iso).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  };
  const diffDays = (iso) => Math.round((parseISO(iso) - todayUTC) / DAY_MS);
  const ddayText = (n) => (n === 0 ? "D-DAY" : "D-" + n);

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
      let events = [];
      try { events = JSON.parse(ddayEl.dataset.events || "[]"); } catch (e) { events = []; }
      events.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      const next = events.find((ev) => parseISO(ev[0]) >= todayUTC);
      if (next) {
        const n = diffDays(next[0]);
        if (valueEl) valueEl.textContent = ddayText(n);
        if (nextEl) nextEl.textContent = next[1] + " · " + next[2];
        ddayEl.classList.toggle("is-today", n === 0);
        upcoming.push({
          id: card.id,
          name: card.dataset.name || "",
          order: Number(card.dataset.order) || 99,
          when: parseISO(next[0]),
          days: n,
          what: next[3] || next[1],
        });
      } else if (valueEl) {
        valueEl.textContent = "2028 공고 전";
        ddayEl.classList.add("is-done");
        if (nextEl) nextEl.textContent = "2027년 일정이 끝났습니다 · 다음 일정은 공고 후 반영";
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
      dd.textContent = ddayText(it.days);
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
