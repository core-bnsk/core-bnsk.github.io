/* BNSK LABS — /ssukkeut/first/ 「새해 첫 문제」 문항 데이터
   원문: core-bnsk/ssukkeut master(97f89a2) 공개 버전 데이터에서 그대로 옮겼다.
   - 운전면허: apps/ssukkeut-driver/app/src/data/driver-license.json questions[0] (dl-001 · contentRevision 0.3.0)
   - 컴활 2급: apps/ssukkeut-com2/app/src/data/com2-100.json questions[0] (com-001 · contentRevision com2-content-1)
   문항·보기·정답·해설(summary·trap·mnemonic)은 한 글자도 바꾸지 않는다.
   예외: 2026-12-21 전수점검(다니엘) 반영 — com2 trap 문구를 정확한 CPU 구성 설명으로 교체했다.
   공식 토스 공유 링크는 /ssukkeut/index.html 의 .exam-go 링크를 그대로 쓴다.
   수정할 때는 build_first_data.py를 고쳐 다시 만들고 원문 대조를 통과시킨다. */
window.SSUKKEUT_FIRST_DATA = {
  "driver": {
    "id": "driver",
    "name": "운전면허",
    "cardName": "쓱끝 운전면허",
    "exam": "운전면허 학과시험 · 1·2종 보통",
    "questionId": "dl-001",
    "category": "법규",
    "question": "제2종 보통면허의 운전 범위를 벗어나는 차는?",
    "options": [
      "일반 승용자동차",
      "적재중량 3톤인 화물자동차",
      "배기량 110시시 원동기장치자전거",
      "승차정원 15명인 승합차"
    ],
    "answerIndex": 3,
    "summary": "제2종 보통면허로 운전할 수 있는 승합자동차는 승차정원 10명까지다. 15인승 승합차는 이 범위를 벗어난다.",
    "trap": "실제 탄 사람 수로 판단하는 실수. 11인승 차에 5명만 타도 승차정원 기준이라 2종 보통으로는 운전할 수 없다.",
    "mnemonic": "승합차는 사람을 세기 전에 등록된 승차정원부터 확인한다.",
    "basis": "자체 학습 100문항 · 11/30 시행판 참고",
    "contentRevision": "0.3.0",
    "shareUrl": "https://tossminiapp.com/s/zUBTdn73",
    "webUrl": "https://bnsklabs.com/ssukkeut/first/?exam=driver"
  },
  "com2": {
    "id": "com2",
    "name": "컴활 2급",
    "cardName": "쓱끝 컴활 2급",
    "exam": "컴퓨터활용능력 2급 필기",
    "questionId": "com-001",
    "category": "컴퓨터 일반",
    "question": "CPU를 구성하는 요소로 가장 옳은 것은?",
    "options": [
      "연산장치, 제어장치, 레지스터",
      "주기억장치, 보조기억장치, 캐시",
      "입력장치, 출력장치, 기억장치",
      "운영체제, 유틸리티, 응용 프로그램"
    ],
    "answerIndex": 0,
    "summary": "CPU는 명령을 해석하는 제어장치, 계산을 맡는 연산장치, 중간 값을 담는 레지스터로 이루어진다.",
    "trap": "캐시는 자주 쓰는 데이터를 빠르게 꺼내기 위한 메모리입니다. CPU 내부에도 있을 수 있지만, 이 문제에서 묻는 기본 구성은 연산장치·제어장치·레지스터입니다.",
    "mnemonic": "'제·연·레' — 제어, 연산, 레지스터.",
    "basis": "자체 학습 100문항 · 컴활 2급 필기(2027 개편 반영)",
    "contentRevision": "com2-content-1",
    "shareUrl": "https://tossminiapp.com/s/xLme1iW",
    "webUrl": "https://bnsklabs.com/ssukkeut/first/?exam=com2"
  }
};
