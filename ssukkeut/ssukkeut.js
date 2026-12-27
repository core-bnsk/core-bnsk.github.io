/* BNSK LABS — /ssukkeut/ 쓱끝 입구 페이지 전용 미세 인터랙션
   app.js(공용)의 reveal·헤더 헤어라인 동작은 그대로 두고, 이 페이지에서만
   필요한 세 가지만 얹는다. 충돌 없음(app.js 실행 뒤 defer 순서로 동작). */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 1. reveal 종료 뒤 stagger 지연값 정리 ──────────────
     app.js가 .reveal 요소에 inline transition-delay를 남기므로,
     그 값이 카드 hover·:active 전환까지 늦추지 않도록 떠오름이 끝나면 지운다. */
  if (!reduce) {
    document.querySelectorAll(".reveal").forEach((el) => {
      const clear = () => { el.style.transitionDelay = ""; };
      el.addEventListener("transitionend", clear, { once: true });
      /* transitionend가 오지 않는 환경(백그라운드 탭 등) 안전망 */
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
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  /* ── 3. 시험 카테고리 필터 탭 ─────────────────────────────
     5개 탭(전체·IT·데이터·전기·안전·운전·조종·조리·미용·생활·상담)으로
     24종 카드를 거르고, 활성 탭 밑줄 인디케이터를 새 탭 위치로 민다. */
  const filterBar = document.querySelector(".exam-filter");
  if (filterBar) {
    const tabs = Array.from(filterBar.querySelectorAll(".filter-tab"));
    const indicator = filterBar.querySelector(".filter-indicator");
    const cards = Array.from(document.querySelectorAll(".exam-card[data-category]"));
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

      /* 모바일 가로 스크롤 탭 바에서 활성 탭이 보이도록 맞춘다 */
      const active = filterBar.querySelector(".filter-tab.is-active");
      if (active && filterBar.scrollWidth > filterBar.clientWidth) {
        active.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          inline: "nearest",
          block: "nearest",
        });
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
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(moveIndicator);
    }
    moveIndicator();
  }
})();
