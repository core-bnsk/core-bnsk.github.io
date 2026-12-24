/* BNSK LABS — GA4(gtag.js) 공용 이벤트 계측 · G-EB3V25Y1VH
   속성 bnsklabs.com / 웹 스트림 bnsklabs.com 웹 (2026-12-19 개설)

   gtag 스니펫은 각 페이지 <head>에 있고, 이 파일은 클릭을 이벤트로 옮겨 담는다.
   - ssukkeut_exam_click : 시험 '풀어보기' 클릭 (exam_id, page_path)
       /ssukkeut/ .exam-go · .quick-pill(data-exam) · /ssukkeut/schedule/ .sched-go · /ssukkeut/cheer/ #exam-link
   - ssukkeut_entry_click : 쓱끝 밖(메인)에서 /ssukkeut/… 로 들어가는 클릭
       (placement: header|footer|banner|content, link_url, link_text, page_path)
   - ssukkeut_first_toss_click : /ssukkeut/first/ 「첫 장, 쓱.」에서 그 시험의 토스
       '문제 더 풀기' 링크 클릭 (exam_id, page_path) — a[data-first-toss].
       클릭 시점 주소가 ?mode=reg&exam=com1|com2 (컴활 1·2급) 또는
       exam=elec-func|hazmat (기능사 1회)인 접수 모드일 때만 mode:"reg"를 더한다.
   - ssukkeut_cheer_generate / _copy / _download : cheer.js 안에서 직접 보낸다.
   - ssukkeut_first_exam / _answer / _download / _copy : first.js 안에서 직접 보낸다.

   사용자가 적은 문구·이름 같은 입력값은 보내지 않는다(시험 id·위치·길이, 고른 보기 번호·정답 여부만).
   gtag가 없으면(차단·미설치) 조용히 무시하고 화면 동작에는 관여하지 않는다. */
(function () {
  "use strict";

  var GA_ID = "G-EB3V25Y1VH";
  var api = (window.bnskGa = window.bnskGa || {});
  api.id = GA_ID;

  api.track = function (name, params) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, params || {});
  };

  var norm = function (s) {
    return String(s || "").replace(/\s+/g, " ").trim().slice(0, 80);
  };
  var pagePath = function () {
    return window.location.pathname;
  };
  /* 클릭 시점의 현재 주소로 접수 모드(?mode=reg)를 판별한다.
     컴활 1·2급(com1·com2)과 기능사 1회(elec-func·hazmat)만 접수 모드다.
     진입 때 값을 고정하면 컴활 접수 → SQLD 전환 뒤에도 mode:"reg"가 붙는다. */
  var isRegMode = function () {
    try {
      var q = new URLSearchParams(window.location.search);
      var exam = q.get("exam");
      return q.get("mode") === "reg" &&
        (exam === "com1" || exam === "com2" || exam === "elec-func" || exam === "hazmat");
    } catch (err) { return false; }
  };

  /* 시험 '풀어보기' 링크에서 exam_id(18종 slug)를 읽는다 */
  var examIdOf = function (a) {
    /* 링크에 data-exam을 직접 단 경우(히어로 간판 2종 .quick-pill 등) */
    var direct = a.getAttribute("data-exam");
    if (direct) return direct;
    if (a.classList.contains("exam-go")) {
      var card = a.closest(".exam-card");
      if (card && card.id.indexOf("exam-") === 0) return card.id.slice(5);
    }
    if (a.classList.contains("sched-go")) {
      var sched = a.closest("[data-exam]");
      if (sched) return sched.getAttribute("data-exam") || "";
    }
    if (a.id === "exam-link") return a.getAttribute("data-exam") || "";
    return "";
  };

  var placementOf = function (a) {
    if (a.closest("header")) return "header";
    if (a.closest("footer")) return "footer";
    if (a.closest(".float-cta, [class*='banner']")) return "banner";
    return "content";
  };

  document.addEventListener(
    "click",
    function (ev) {
      var t = ev.target;
      var a = t && t.closest ? t.closest("a[href]") : null;
      if (!a) return;

      /* 0) /ssukkeut/first/ 새해 첫 문제 — 시험별 토스 이동 클릭.
         data-exam과 겹치지 않게 data-first-toss만 따로 읽고 여기서 끝낸다. */
      var firstToss = a.getAttribute("data-first-toss");
      if (firstToss) {
        var tossParams = { exam_id: firstToss, page_path: pagePath() };
        if (isRegMode()) tossParams.mode = "reg";
        api.track("ssukkeut_first_toss_click", tossParams);
        return;
      }

      /* 1) 쓱끝 시험 풀어보기 클릭 (토스 미니앱으로 이동) */
      var examId = examIdOf(a);
      if (examId) {
        api.track("ssukkeut_exam_click", {
          exam_id: examId,
          page_path: pagePath()
        });
        return;
      }

      /* 2) 쓱끝 밖(메인)에서 /ssukkeut/… 로 들어오는 클릭 — 헤더·푸터·배너 */
      if (pagePath().indexOf("/ssukkeut") === 0) return;
      var url;
      try {
        url = new URL(a.href, window.location.href);
      } catch (err) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname.indexOf("/ssukkeut") !== 0) return;
      api.track("ssukkeut_entry_click", {
        placement: placementOf(a),
        link_url: url.pathname,
        link_text: norm(a.textContent),
        page_path: pagePath()
      });
    },
    true
  );
})();
