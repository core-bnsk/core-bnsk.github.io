/* BNSK LABS — /ssukkeut/ 쓱끝 입구 페이지 전용 미세 인터랙션
   app.js(공용)의 reveal·헤더 헤어라인 동작은 그대로 두고, 이 페이지에서만
   필요한 두 가지만 얹는다. 충돌 없음(app.js 실행 뒤 defer 순서로 동작). */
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
})();
