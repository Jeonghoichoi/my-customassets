// 배당셰프 습관 쇼츠용 평면 일러스트 (원작 캐릭터: 책상 앞 30대 직장인) — viewBox 0 0 800 820
const SK = "#F1D3B8", SKD = "#E2B898", HAIR = "#2A2522", SW = "#3E4C66", SWD = "#33405A", DESK = "#C9A27A", DESKD = "#A9825C", INK = "#2A2522";

function face(e = "normal") {
  const eyes = {
    normal: `<circle cx="368" cy="292" r="7" fill="${INK}"/><circle cx="432" cy="292" r="7" fill="${INK}"/>`,
    wide: `<circle cx="368" cy="290" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="368" cy="291" r="5" fill="${INK}"/><circle cx="432" cy="290" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="432" cy="291" r="5" fill="${INK}"/>`,
    tired: `<path d="M356 294 q12 -6 24 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M420 294 q12 -6 24 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M358 306 q10 5 20 0 M422 306 q10 5 20 0" stroke="#B08B78" stroke-width="3" fill="none"/>`,
    happy: `<path d="M356 296 q12 -12 24 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M420 296 q12 -12 24 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    side: `<circle cx="376" cy="294" r="7" fill="${INK}"/><circle cx="440" cy="294" r="7" fill="${INK}"/>`,
  }[e];
  const brows = e === "wide" ? `<path d="M352 266 l28 -6 M420 260 l28 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
    : e === "tired" ? `<path d="M352 272 l28 4 M420 276 l28 -4" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
    : `<path d="M352 270 q14 -6 28 0 M420 270 q14 -6 28 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return { eyes, brows };
}
function mouth(m = "flat") {
  return {
    flat: `<path d="M384 346 h32" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    smile: `<path d="M380 340 q20 18 40 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="400" cy="348" rx="11" ry="14" fill="#7A3B33"/>`,
    frown: `<path d="M382 352 q18 -14 36 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    grin: `<path d="M378 336 q22 26 44 0 z" fill="#fff" stroke="${INK}" stroke-width="4"/>`,
  }[m];
}
function person({ e = "normal", m = "flat", arm = "desk", sweat = false }) {
  const f = face(e);
  const armsDesk = `<path d="M262 470 q-30 70 -10 120 h110 q-10 -30 -60 -40 z" fill="${SW}"/><path d="M538 470 q30 70 10 120 h-110 q10 -30 60 -40 z" fill="${SW}"/>
    <ellipse cx="350" cy="594" rx="34" ry="18" fill="${SK}"/><ellipse cx="450" cy="594" rx="34" ry="18" fill="${SK}"/>`;
  const armsHold = `<path d="M262 470 q-30 70 -10 120 h110 q-10 -30 -60 -40 z" fill="${SW}"/><ellipse cx="350" cy="594" rx="34" ry="18" fill="${SK}"/>
    <path d="M538 470 q40 40 30 110 l-40 0 q0 -50 -40 -70 z" fill="${SW}"/><path d="M560 560 q-20 -60 -70 -90" stroke="${SW}" stroke-width="58" fill="none" stroke-linecap="round"/>
    <circle cx="488" cy="462" r="30" fill="${SK}"/>`;
  const armsThumb = `<path d="M262 470 q-30 70 -10 120 h110 q-10 -30 -60 -40 z" fill="${SW}"/><ellipse cx="350" cy="594" rx="34" ry="18" fill="${SK}"/>
    <path d="M560 570 q-10 -70 -40 -120" stroke="${SW}" stroke-width="58" fill="none" stroke-linecap="round"/>
    <rect x="496" y="400" width="52" height="50" rx="16" fill="${SK}"/><rect x="506" y="360" width="20" height="50" rx="10" fill="${SK}"/>`;
  const arms = { desk: armsDesk, hold: armsHold, thumb: armsThumb }[arm];
  return `
    <path d="M250 600 q-10 -150 60 -175 q90 -30 180 0 q70 25 60 175 z" fill="${SW}"/>
    <path d="M360 430 q40 30 80 0" stroke="${SWD}" stroke-width="10" fill="none"/>
    <rect x="372" y="370" width="56" height="64" fill="${SKD}"/>
    <ellipse cx="300" cy="305" rx="16" ry="24" fill="${SKD}"/><ellipse cx="500" cy="305" rx="16" ry="24" fill="${SKD}"/>
    <ellipse cx="400" cy="300" rx="100" ry="110" fill="${SK}"/>
    <path d="M298 290 q-6 -120 102 -126 q112 2 104 122 q-14 -60 -60 -74 q-40 30 -100 22 q-30 10 -46 56 z" fill="${HAIR}"/>
    ${f.brows}${f.eyes}
    <path d="M398 304 q-8 22 4 26" stroke="#C99A80" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${mouth(m)}
    <ellipse cx="350" cy="330" rx="16" ry="8" fill="#F0A99A" opacity=".45"/><ellipse cx="450" cy="330" rx="16" ry="8" fill="#F0A99A" opacity=".45"/>
    ${sweat ? `<path d="M494 250 q10 18 0 26 q-10 -8 0 -26z" fill="#8EC5E8"/>` : ""}
    ${arms}`;
}
const desk = `<rect x="40" y="600" width="720" height="40" rx="8" fill="${DESK}"/><rect x="40" y="636" width="720" height="14" fill="${DESKD}"/><rect x="90" y="650" width="26" height="170" fill="${DESKD}"/><rect x="684" y="650" width="26" height="170" fill="${DESKD}"/>`;

// 소품
const phone = (x, y, inner, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="0" y="0" width="120" height="210" rx="18" fill="#222"/><rect x="8" y="14" width="104" height="182" rx="10" fill="#fff"/>${inner}</g>`;
const zig = (col = "#E5484D") => `<polyline points="18,150 36,90 54,130 72,60 90,120 102,80" fill="none" stroke="${col}" stroke-width="6" stroke-linejoin="round"/>`;
const down = `<polyline points="18,60 40,80 58,70 78,130 100,160" fill="none" stroke="#3B82F6" stroke-width="7" stroke-linejoin="round"/><text x="60" y="185" font-size="22" font-weight="900" text-anchor="middle" fill="#3B82F6" font-family="Noto Sans CJK KR">-12%</text>`;
const bubble = (x, y, w, t, col = "#fff", tc = INK) => `<g><rect x="${x}" y="${y}" width="${w}" height="64" rx="32" fill="${col}" stroke="${INK}" stroke-width="3"/><text x="${x + w / 2}" y="${y + 43}" font-size="30" font-weight="900" text-anchor="middle" fill="${tc}" font-family="Noto Sans CJK KR">${t}</text></g>`;
const clock = (x, y, t) => `<g><circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M${x} ${y} v-22 M${x} ${y} h16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><text x="${x}" y="${y + 70}" font-size="24" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">${t}</text></g>`;

const SCENES = {
  intro: () => `${desk}${person({ e: "wide", m: "o", arm: "hold", sweat: true })}${phone(440, 380, down, .9)}${bubble(560, 150, 190, "왜 이래?!")}`,
  chart: () => `${desk}${person({ e: "tired", m: "flat", arm: "hold" })}${phone(440, 380, zig(), .9)}${clock(120, 150, "출근길")}${clock(250, 90, "점심")}${clock(640, 110, "자기 전")}`,
  trade: () => `${desk}${person({ e: "wide", m: "grin", arm: "desk" })}
    ${bubble(80, 170, 150, "매수", "#E5484D", "#fff")}${bubble(570, 170, 150, "매도", "#3B82F6", "#fff")}${bubble(100, 330, 150, "매수", "#E5484D", "#fff")}${bubble(550, 330, 150, "매도", "#3B82F6", "#fff")}
    <text x="400" y="110" font-size="44" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">도파민 ↑ 일상 재미 ↓</text>`,
  // 떨어지는 날 = 담는 날 (파란 하락 차트 + 장바구니)
  dip: () => `${desk}${person({ e: "happy", m: "smile", arm: "thumb" })}
    <g transform="translate(60,150)"><rect width="250" height="190" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <polyline points="20,40 70,70 110,60 160,120 220,160" fill="none" stroke="#3182F6" stroke-width="7"/><circle cx="220" cy="160" r="10" fill="#3182F6"/></g>
    ${bubble(80, 370, 230, "추매 타이밍 ✓", "#C9A646", "#fff")}`,
  // 50 → 100 목표 카드
  goal: () => `${desk}${person({ e: "normal", m: "smile", arm: "desk" })}
    <g transform="translate(500,300) rotate(5)"><rect width="240" height="280" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <text x="120" y="50" font-size="28" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">월 배당</text>
    <text x="120" y="120" font-size="46" font-weight="900" text-anchor="middle" fill="#aaa" text-decoration="line-through" font-family="Noto Sans CJK KR">50만 ✓</text>
    <text x="120" y="160" font-size="34" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">↓</text>
    <text x="120" y="230" font-size="58" font-weight="900" text-anchor="middle" fill="#C9A646" font-family="Noto Sans CJK KR">100만</text></g>`,
  // 월 100 × 12 = 연 1,200
  salary: () => `${desk}${person({ e: "happy", m: "smile", arm: "desk" })}
    <g transform="translate(470,170)"><rect width="290" height="250" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <text x="145" y="60" font-size="34" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">월 100만 원</text>
    <text x="145" y="120" font-size="34" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">× 12개월</text>
    <line x1="30" y1="145" x2="260" y2="145" stroke="${INK}" stroke-width="3"/>
    <text x="145" y="215" font-size="50" font-weight="900" text-anchor="middle" fill="#C9A646" font-family="Noto Sans CJK KR">1,200만</text></g>
    ${bubble(50, 480, 230, "연봉 +1,200", "#C9A646", "#fff")}`,
  rule: () => `${desk}${person({ e: "normal", m: "smile", arm: "desk" })}
    <g transform="translate(500,330) rotate(6)"><rect width="230" height="260" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <text x="115" y="50" font-size="28" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">내 기준</text>
    <text x="24" y="110" font-size="26" font-weight="700" fill="${INK}" font-family="Noto Sans CJK KR">SCHD 배당률</text>
    <text x="115" y="180" font-size="58" font-weight="900" text-anchor="middle" fill="#C9A646" font-family="Noto Sans CJK KR">3.6%↑</text>
    <text x="115" y="230" font-size="24" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">일 때만 ✓</text></g>`,
  greed: () => `${desk}${person({ e: "happy", m: "smile", arm: "thumb" })}
    <g transform="translate(70,150)"><rect width="250" height="190" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <polyline points="20,160 70,130 110,140 160,80 220,40" fill="none" stroke="#E5484D" stroke-width="7"/>
    <circle cx="220" cy="40" r="10" fill="#C9A646"/><text x="125" y="185" font-size="1" fill="none">.</text></g>
    ${bubble(80, 370, 230, "약 +70% 매도", "#C9A646", "#fff")}`,
  trend: () => `${desk}${person({ e: "side", m: "flat", arm: "desk" })}
    <g opacity=".45"><path d="M130 330 l40 -150 l40 150 z" fill="#bbb"/><text x="170" y="380" font-size="28" font-weight="700" text-anchor="middle" fill="#888" font-family="Noto Sans CJK KR">유행 테마</text>
    <line x1="100" y1="170" x2="240" y2="360" stroke="#888" stroke-width="8"/></g>
    <g transform="translate(560,160)"><rect width="170" height="180" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M0 60 l40 -40 l40 40 l40 -40 l50 40" fill="none" stroke="${INK}" stroke-width="4"/>
    <rect x="30" y="90" width="30" height="40" fill="#C9A646"/><rect x="110" y="90" width="30" height="40" fill="#C9A646"/>
    <text x="85" y="230" font-size="30" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">기업가치</text></g>`,
  // 금리 인상 예고: 달력(이번 주 회의) + 빨간 위 화살표 '금리 ↑' 팻말, 놀라 땀 흘리는 표정 (이슈 쇼츠 is1207)
  rate: () => `${desk}${person({ e: "wide", m: "frown", arm: "desk", sweat: true })}
    <g transform="translate(60,140)"><rect width="230" height="230" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <rect width="230" height="62" rx="14" fill="#E5484D"/><rect y="40" width="230" height="22" fill="#E5484D"/>
    <circle cx="60" cy="8" r="9" fill="${INK}"/><circle cx="170" cy="8" r="9" fill="${INK}"/>
    <text x="115" y="45" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">이번 주</text>
    <text x="115" y="150" font-size="44" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">금리</text>
    <text x="115" y="205" font-size="40" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">회의</text></g>
    <g transform="translate(540,110)"><path d="M100 0 l90 110 h-50 v150 h-80 v-150 h-50 z" fill="#E5484D" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <text x="100" y="320" font-size="44" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">금리 ↑?</text></g>`,
  // 해킹으로 공장 멈춤: 공장(톱니 멈춤) + 빨간 '가동 중단' 띠 + 뽑힌 플러그, 놀란 표정 (이슈 쇼츠 is1208)
  hack: () => `${desk}${person({ e: "wide", m: "o", arm: "desk", sweat: true })}
    <g transform="translate(20,100) scale(.92)"><path d="M0 250 v-150 l60 -50 v50 l60 -50 v50 l60 -50 v50 l60 -50 v200 z" fill="#9AA6BC" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="190" y="0" width="34" height="80" fill="#7F8AA0" stroke="${INK}" stroke-width="4"/>
    <circle cx="80" cy="180" r="34" fill="none" stroke="${INK}" stroke-width="10" stroke-dasharray="14 10"/><circle cx="170" cy="190" r="24" fill="none" stroke="${INK}" stroke-width="9" stroke-dasharray="10 8"/>
    <g transform="rotate(-8 120 140)"><rect x="-6" y="112" width="252" height="56" rx="8" fill="#E5484D" stroke="${INK}" stroke-width="4"/>
    <text x="120" y="152" font-size="36" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">가동 중단</text></g></g>
    <g transform="translate(560,120)"><rect x="0" y="40" width="90" height="70" rx="12" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="18" y="0" width="14" height="44" fill="${INK}"/><rect x="58" y="0" width="14" height="44" fill="${INK}"/>
    <path d="M45 110 q0 60 60 70 q60 10 40 80" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 0 l14 26 l-20 0 l16 30" fill="none" stroke="#F5B400" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="70" y="320" font-size="34" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">연결 차단</text></g>`,
  // 합병 협상 결렬: 왼쪽 위 반으로 찢어진 '합병 계약서' + 빨간 '결렬' 도장, 오른쪽 위 빌딩 두 채 사이 끊긴 다리, 시무룩한 표정 (이슈 쇼츠 is1209)
  deal: () => `${desk}${person({ e: "tired", m: "frown", arm: "desk" })}
    <g transform="translate(20,110)"><text x="130" y="0" font-size="32" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">합병 계약서</text>
    <path d="M0 24 h120 l-12 26 l16 26 l-14 26 l12 26 l-10 26 l8 26 l-10 26 h-110 z" fill="#FBFAF6" stroke="${INK}" stroke-width="4" transform="rotate(-7 60 120)"/>
    <path d="M148 24 h112 v208 h-104 l-8 -26 l12 -26 l-14 -26 l12 -26 l-16 -26 l14 -26 z" fill="#FBFAF6" stroke="${INK}" stroke-width="4" transform="rotate(7 200 120)"/>
    ${[0, 1, 2].map(i => `<path d="M20 ${70 + i * 34} h70 M170 ${70 + i * 34} h70" stroke="#CFC8BB" stroke-width="6"/>`).join("")}
    <g transform="rotate(-14 130 160)"><rect x="55" y="128" width="150" height="72" rx="10" fill="#FBFAF6" stroke="#E5484D" stroke-width="7"/>
    <text x="130" y="181" font-size="46" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">결렬</text></g></g>
    <g transform="translate(540,110)"><rect x="0" y="40" width="80" height="190" fill="#9AA6BC" stroke="${INK}" stroke-width="4"/><rect x="160" y="20" width="80" height="210" fill="#C9B79A" stroke="${INK}" stroke-width="4"/>
    ${[0, 1, 2, 3].map(i => `<rect x="14" y="${60 + i * 42}" width="20" height="22" fill="#fff"/><rect x="46" y="${60 + i * 42}" width="20" height="22" fill="#fff"/><rect x="174" y="${40 + i * 46}" width="20" height="24" fill="#fff"/><rect x="206" y="${40 + i * 46}" width="20" height="24" fill="#fff"/>`).join("")}
    <path d="M80 120 h30 l8 -10 M160 120 h-30 l-8 12" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <text x="40" y="270" font-size="30" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">A사</text><text x="200" y="270" font-size="30" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">B사</text></g>`,
  // 큰 일정이 하루에 몰림: 달력 한 장 '목' + 일정 3줄(쪽지), 눈치 보는 표정 + 물음표 (이슈 쇼츠 is1210)
  super: () => `${desk}${person({ e: "side", m: "flat", arm: "desk", sweat: true })}
    <g transform="translate(40,90)"><rect width="200" height="230" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <rect width="200" height="58" rx="14" fill="#E5484D"/><rect y="38" width="200" height="20" fill="#E5484D"/>
    <circle cx="50" cy="6" r="9" fill="${INK}"/><circle cx="150" cy="6" r="9" fill="${INK}"/>
    <text x="100" y="44" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">목요일</text>
    <text x="100" y="180" font-size="110" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">!</text></g>
    ${["금리 결정", "물가 발표", "동시만기"].map((t, i) => `<g transform="translate(${500 + (i % 2) * 24},${90 + i * 92}) rotate(${[-4, 3, -2][i]})"><rect width="250" height="70" rx="10" fill="${["#FFE9A8", "#FFD6D0", "#D7E6FF"][i]}" stroke="${INK}" stroke-width="4"/>
    <text x="125" y="48" font-size="36" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">${t}</text></g>`).join("")}
    ${bubble(285, 90, 150, "?!")}`,
  // 금리는 올랐는데 주가도 오름: 왼쪽 위 '금리 인상' 결정문(빨간 도장) + 오른쪽 위 빨간 상승 차트 '코스피', 놀라면서 웃는 표정 (이슈 쇼츠 is1211)
  hikeup: () => `${desk}${person({ e: "wide", m: "smile", arm: "desk" })}
    <g transform="translate(40,100) rotate(-5 120 130)"><rect width="240" height="260" rx="8" fill="#FBFAF6" stroke="${INK}" stroke-width="4"/>
    <text x="120" y="52" font-size="32" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">금리 결정</text>
    ${[0, 1].map(i => `<path d="M30 ${84 + i * 30} h180" stroke="#CFC8BB" stroke-width="6"/>`).join("")}
    <g transform="rotate(-12 120 190)"><rect x="40" y="150" width="160" height="76" rx="10" fill="none" stroke="#E5484D" stroke-width="7"/>
    <text x="120" y="205" font-size="44" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">인상 ↑</text></g></g>
    <g transform="translate(520,100)"><rect width="250" height="230" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <polyline points="24,190 70,160 104,176 146,110 180,128 226,50" fill="none" stroke="#E5484D" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M206 44 l24 2 l-6 24" fill="none" stroke="#E5484D" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="125" y="280" font-size="40" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">주가도 ↑</text></g>
    ${bubble(300, 40, 170, "어라?")}`,
  // 국제유가 급락: 왼쪽 위 기름통(드럼) + 파란 아래 화살표 '유가 ↓', 오른쪽 위 주유기, 놀란 표정 (이슈 쇼츠 is1213)
  oil: () => `${desk}${person({ e: "wide", m: "o", arm: "desk" })}
    <g transform="translate(40,110)"><rect x="0" y="20" width="140" height="200" rx="14" fill="#3D3A36" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="70" cy="22" rx="70" ry="16" fill="#5A5650" stroke="${INK}" stroke-width="4"/><path d="M0 85 h140 M0 155 h140" stroke="#6E6A63" stroke-width="8"/>
    <path d="M70 96 q-18 28 0 42 q18 -14 0 -42z" fill="#F5B400"/>
    <g transform="translate(160,20)"><path d="M30 0 h46 v110 h36 l-59 76 l-59 -76 h36 z" fill="#3182F6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
    <text x="130" y="275" font-size="42" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">유가 ↓</text></g>
    <g transform="translate(580,110)"><rect x="0" y="0" width="130" height="250" rx="16" fill="#E5484D" stroke="${INK}" stroke-width="4"/>
    <rect x="18" y="22" width="94" height="64" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <text x="65" y="66" font-size="30" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">↓↓</text>
    <path d="M130 120 q40 0 40 50 v60" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="156" y="226" width="30" height="44" rx="6" fill="${INK}"/>
    <text x="65" y="150" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">주유</text></g>`,
  // 정부 셧다운 피함: 왼쪽 위 기둥 있는 관청 건물 + 문에 걸린 'OPEN' 팻말, 오른쪽 위 달력 '3월 19일까지', 안도하며 땀 닦는 표정 (이슈 쇼츠 is1214)
  shutdown: () => `${desk}${person({ e: "happy", m: "smile", arm: "desk", sweat: true })}
    <g transform="translate(30,100)"><path d="M10 90 l130 -70 l130 70 z" fill="#E9E2D3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="20" y="90" width="240" height="18" fill="#D8CFBC" stroke="${INK}" stroke-width="4"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${36 + i * 60}" y="110" width="26" height="130" fill="#F4EFE4" stroke="${INK}" stroke-width="3"/>`).join("")}
    <rect x="0" y="240" width="280" height="22" fill="#D8CFBC" stroke="${INK}" stroke-width="4"/>
    <g transform="rotate(-5 140 175)"><path d="M100 128 l40 -22 l40 22" fill="none" stroke="${INK}" stroke-width="3"/><rect x="76" y="128" width="128" height="56" rx="8" fill="#2FA36B" stroke="${INK}" stroke-width="4"/>
    <text x="140" y="168" font-size="34" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">OPEN</text></g></g>
    <g transform="translate(540,100)"><rect width="220" height="240" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <rect width="220" height="62" rx="14" fill="#E5484D"/><rect y="40" width="220" height="22" fill="#E5484D"/>
    <circle cx="55" cy="8" r="9" fill="${INK}"/><circle cx="165" cy="8" r="9" fill="${INK}"/>
    <text x="110" y="46" font-size="32" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans CJK KR">3월</text>
    <text x="110" y="168" font-size="92" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">19</text>
    <text x="110" y="220" font-size="30" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">까지</text></g>
    ${bubble(300, 30, 180, "휴...")}`,
  // 일본 금리 인상 예상 + 엔화 약세: 왼쪽 위 '¥' 동전 + 파란 아래 화살표 '엔화 ↓', 오른쪽 위 빨간 위 화살표 팻말 '금리 1.5%?', 놀라 땀 흘리는 표정 (이슈 쇼츠 is1215)
  yen: () => `${desk}${person({ e: "wide", m: "o", arm: "desk", sweat: true })}
    <g transform="translate(40,110)"><circle cx="80" cy="90" r="80" fill="#E8C766" stroke="${INK}" stroke-width="5"/><circle cx="80" cy="90" r="62" fill="none" stroke="#B8862B" stroke-width="4"/>
    <text x="80" y="122" font-size="92" font-weight="900" text-anchor="middle" fill="#7A5A12" font-family="Noto Sans CJK KR">¥</text>
    <g transform="translate(170,40)"><path d="M24 0 h40 v100 h30 l-50 66 l-50 -66 h30 z" fill="#3182F6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
    <text x="130" y="250" font-size="42" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">엔화 ↓</text></g>
    <g transform="translate(560,90)"><path d="M110 0 l90 100 h-50 v90 h-80 v-90 h-50 z" fill="#E5484D" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="-10" y="210" width="240" height="74" rx="12" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <text x="110" y="260" font-size="36" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">금리 1.5%?</text></g>`,
  // 금리는 올랐는데 은행주는 급락: 왼쪽 위 기둥 있는 '은행' 건물 + 파란 아래 화살표 '은행주 ↓', 오른쪽 위 좁아지는 두 선(장단기 금리차) 그래프, 갸웃하는 표정 (이슈 쇼츠 is1216)
  bank: () => `${desk}${person({ e: "side", m: "frown", arm: "desk", sweat: true })}
    <g transform="translate(30,100)"><path d="M10 80 l110 -60 l110 60 z" fill="#E9E2D3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <text x="120" y="70" font-size="30" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">은행</text>
    <rect x="20" y="80" width="200" height="16" fill="#D8CFBC" stroke="${INK}" stroke-width="4"/>
    ${[0, 1, 2].map(i => `<rect x="${40 + i * 66}" y="98" width="28" height="120" fill="#F4EFE4" stroke="${INK}" stroke-width="3"/>`).join("")}
    <rect x="6" y="218" width="228" height="20" fill="#D8CFBC" stroke="${INK}" stroke-width="4"/>
    <text x="120" y="295" font-size="46" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">은행주 ↓</text></g>
    <g transform="translate(520,90)"><rect width="250" height="240" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M24 60 Q130 70 226 112" fill="none" stroke="#E5484D" stroke-width="7" stroke-linecap="round"/>
    <path d="M24 200 Q130 170 226 132" fill="none" stroke="#9AA6BC" stroke-width="7" stroke-linecap="round"/>
    <path d="M206 116 v12 M196 120 l10 -6 l10 6 M196 126 l10 6 l10 -6" stroke="${INK}" stroke-width="3" fill="none"/>
    <text x="125" y="290" font-size="34" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">금리차 ↓</text></g>
    ${bubble(290, 30, 190, "왜 은행이?")}`,
  // 환율 급등(원화 약세): 왼쪽 위 금색 '$' 동전 + 빨간 위 화살표 '달러 ↑', 오른쪽 위 은색 '₩' 동전 + 파란 '원화 ↓', 놀란 표정 + "환율이?!" 말풍선(숫자 없이) (이슈 쇼츠 is1217)
  won: () => `${desk}${person({ e: "wide", m: "o", arm: "desk", sweat: true })}
    <g transform="translate(30,120)"><circle cx="80" cy="90" r="80" fill="#E8C766" stroke="${INK}" stroke-width="5"/><circle cx="80" cy="90" r="62" fill="none" stroke="#B8862B" stroke-width="4"/>
    <text x="80" y="124" font-size="96" font-weight="900" text-anchor="middle" fill="#7A5A12" font-family="Noto Sans CJK KR">$</text>
    <g transform="translate(166,10)"><path d="M44 0 l50 66 h-30 v100 h-40 v-100 h-30 z" fill="#E5484D" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
    <text x="130" y="250" font-size="42" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">달러 ↑</text></g>
    <g transform="translate(560,120)"><circle cx="80" cy="90" r="80" fill="#DCDFE5" stroke="${INK}" stroke-width="5"/><circle cx="80" cy="90" r="62" fill="none" stroke="#9AA6BC" stroke-width="4"/>
    <text x="80" y="124" font-size="92" font-weight="900" text-anchor="middle" fill="#4A5568" font-family="Noto Sans CJK KR">₩</text>
    <text x="80" y="250" font-size="42" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">원화 ↓</text></g>
    ${bubble(300, 20, 190, "환율이?!")}`,
  // 항공사 통합·마지막 비행: 오른쪽 위로 떠나는 무늬 없는 흰 여객기(로고·글자 없음), 왼쪽 위 탑승권, 아쉬운 표정 + "잘 가요" 말풍선(숫자 없이) (이슈 쇼츠 is1217b)
  plane: () => `${desk}${person({ e: "tired", m: "smile", arm: "desk" })}
    <g transform="translate(600,150) rotate(-22)"><path d="M-110 0 q0 -22 30 -24 h150 q40 0 60 24 q-20 24 -60 24 h-150 q-30 -2 -30 -24z" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <path d="M-20 -6 l-60 -80 h34 l80 80 z" fill="#E9EEF5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-20 6 l-60 80 h34 l80 -80 z" fill="#E9EEF5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-100 -4 l-22 -46 h22 l34 46 z" fill="#E9EEF5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="${-40 + i * 26}" cy="-6" r="6" fill="#8EC5E8"/>`).join("")}<path d="M76 -12 q14 2 18 12 h-20 z" fill="#8EC5E8"/></g>
    <g transform="translate(40,130) rotate(-6)"><rect width="230" height="120" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M160 8 v104" stroke="${INK}" stroke-width="3" stroke-dasharray="8 8"/>
    <text x="80" y="54" font-size="30" font-weight="900" text-anchor="middle" fill="${INK}" font-family="Noto Sans CJK KR">탑승권</text>
    <rect x="22" y="72" width="116" height="10" rx="5" fill="#C9D3E0"/><rect x="22" y="90" width="80" height="10" rx="5" fill="#C9D3E0"/>
    <path d="M186 40 l14 14 l-14 14 l-14 -14 z" fill="#3182F6"/></g>
    ${bubble(300, 20, 190, "잘 가요")}`,
  // 금값 급락: 왼쪽 위 쌓인 금괴 세 개 + 파란 '금값 ↓', 오른쪽 위 금색 '$' 동전 + 빨간 위 화살표 '달러 ↑', 놀란 표정 + "금이?!" 말풍선(숫자 없이) (이슈 쇼츠 is1219)
  gold: () => `${desk}${person({ e: "wide", m: "o", arm: "desk", sweat: true })}
    <g transform="translate(20,150)">${[[0, 70], [110, 70], [55, 0]].map(([x, y]) => `<g transform="translate(${x},${y})"><path d="M18 0 h84 l18 60 h-120 z" fill="#E8C766" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 10 h64 l8 30 h-80 z" fill="#F5DD8A"/></g>`).join("")}
    <text x="115" y="215" font-size="50" font-weight="900" text-anchor="middle" fill="#3182F6" font-family="Noto Sans CJK KR">금값 ↓</text></g>
    <g transform="translate(560,120)"><circle cx="80" cy="90" r="80" fill="#DCDFE5" stroke="${INK}" stroke-width="5"/><circle cx="80" cy="90" r="62" fill="none" stroke="#9AA6BC" stroke-width="4"/>
    <text x="80" y="124" font-size="96" font-weight="900" text-anchor="middle" fill="#4A5568" font-family="Noto Sans CJK KR">$</text>
    <text x="80" y="250" font-size="42" font-weight="900" text-anchor="middle" fill="#E5484D" font-family="Noto Sans CJK KR">달러 ↑</text></g>
    ${bubble(305, 20, 190, "금이?!")}`,
  outro: () => `${desk}${person({ e: "happy", m: "smile", arm: "thumb" })}
    <g transform="translate(90,170)">${[0, 1, 2, 3, 4].map(i => `<rect x="${i * 46}" y="${200 - i * 40}" width="36" height="${i * 40 + 40}" fill="${i === 4 ? "#C9A646" : "#9AA6BC"}"/>`).join("")}</g>
    ${bubble(80, 110, 260, "반복이 이긴다", "#fff")}`,
};
// 보유 종목 보드: "port:0,1" → 0·1번 줄 강조. 종목·수량은 노아 님이 알려 준 것만 (2026-11-29), 월 배당은 공개 배당 자료로 계산
const PORT = [["유나이티드헬스", "100주"], ["펩시", "20주"], ["구글", "10주 +매주 1"], ["마이크로소프트", "10주 +매주 1"], ["SCHD", "700주"], ["JEPQ", "350주"], ["월 배당 (세전)", "약 47만 원"], ["홈디포", "올라서 매도"], ["보험주·버크셔", "헤지용"]];
function port(hl) {
  const F = `font-family="Noto Sans CJK KR"`;
  const rows = PORT.map(([n, v], i) => {
    const y = 124 + i * 62, on = hl.includes(i), dim = hl.length && !on;
    return `<g opacity="${dim ? 0.38 : 1}">${on ? `<rect x="44" y="${y - 44}" width="572" height="58" rx="12" fill="#C9A646"/>` : ""}
      <text x="66" y="${y}" font-size="33" font-weight="${on ? 900 : 700}" fill="${on ? "#fff" : INK}" ${F}>${n}</text>
      <text x="596" y="${y}" font-size="33" font-weight="900" text-anchor="end" fill="${on ? "#fff" : INK}" ${F}${i === 7 ? ' text-decoration="line-through"' : ""}>${v}</text></g>`;
  }).join("");
  return `<rect x="24" y="10" width="612" height="690" rx="22" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text x="330" y="62" font-size="36" font-weight="900" text-anchor="middle" fill="${INK}" ${F}>내 배당 포트</text>
    <line x1="60" y1="80" x2="600" y2="80" stroke="#E5DDD0" stroke-width="3"/>${rows}
    <g transform="translate(490,500) scale(.6)">${person({ e: "happy", m: "smile", arm: "thumb" })}</g>`;
}
// 범용 숫자 카드: "card:위 글|큰 숫자|아래 글|r" (r 이면 큰 숫자를 파랑-하락색으로)
function card(arg) {
  const [a = "", b = "", c = "", tone = ""] = arg.split("|"), F = `font-family="Noto Sans CJK KR"`;
  return `<g transform="translate(-130,0)">${desk}${person({ e: "normal", m: "smile", arm: "desk" })}</g>
    <g transform="translate(460,170) rotate(3)"><rect width="320" height="300" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text x="160" y="70" font-size="32" font-weight="800" text-anchor="middle" fill="${INK}" ${F}>${a}</text>
    <text x="160" y="175" font-size="${b.length > 6 ? 56 : 72}" font-weight="900" text-anchor="middle" fill="${tone === "r" ? "#3182F6" : "#C9A646"}" ${F}>${b}</text>
    <text x="160" y="245" font-size="28" font-weight="700" text-anchor="middle" fill="#777" ${F}>${c}</text></g>`;
}
// 뉴스 장면: "news:신문 제목|큰 숫자|말풍선(생략하면 '하루 만에?!')" — 놀란 표정으로 신문을 든 모습(큰 숫자는 하락 파랑). 이슈 쇼츠 후킹용
function news(arg) {
  const [h = "", n = "", q = "하루 만에?!"] = arg.split("|"), F = `font-family="Noto Sans CJK KR"`;
  const e = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `${desk}${person({ e: "wide", m: "o", arm: "desk", sweat: true })}
    <g transform="translate(515,190) rotate(4)"><rect width="270" height="250" rx="6" fill="#FBFAF6" stroke="${INK}" stroke-width="4"/>
    <rect x="16" y="16" width="238" height="34" fill="${INK}"/><text x="135" y="42" font-size="24" font-weight="900" text-anchor="middle" fill="#fff" ${F}>경제 속보</text>
    <text x="135" y="100" font-size="${h.length > 8 ? 26 : 32}" font-weight="900" text-anchor="middle" fill="${INK}" ${F}>${e(h)}</text>
    <text x="135" y="190" font-size="${n.length > 5 ? 56 : 70}" font-weight="900" text-anchor="middle" fill="#3182F6" ${F}>${e(n)}</text>
    <path d="M26 220 h218" stroke="#CFC8BB" stroke-width="5"/></g>
    ${q.length > 6 ? bubble(40, 86, q.length * 30 + 50, e(q)) : bubble(60, 150, 210, e(q))}`;
}
// ⑨ 캐릭터 + 숫자 UI (노아 님 결정 2026-12-16: 캐릭터와 토스식 숫자 UI를 섞기)
// 숫자가 나오는 장면엔 캐릭터를 넣지 않아요(노아 님 2026-12-16). 캐릭터는 숫자 없는 장면(intro·outro·won 등)에서만.
// "ui:라벨|큰 숫자|변화|u 또는 d|아래 한 줄" — 흰 카드에 큰 숫자 + 변화 알약(상승 빨강 u / 하락 파랑 d) + 막대
// "uil:카드 제목|항목=값|항목=값*|…" — 토스식 목록 카드(값 끝에 * 면 강조)
const UP = "#E5484D", DN = "#3182F6";
function ui(arg) {
  const [k = "", n = "", ch = "", dir = "u", sub = ""] = arg.split("|"), F = `font-family="Noto Sans CJK KR"`;
  const e = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const col = dir === "d" ? DN : UP, arrow = dir === "d" ? "▼" : "▲";
  const fz = n.length > 8 ? 120 : n.length > 6 ? 140 : 170;
  const bars = [60, 80, 70, 96, 88, 120, 150].map((h, i) => `<rect x="${110 + i * 86}" y="${700 - (dir === "d" ? 210 - h : h)}" width="58" height="${dir === "d" ? 210 - h : h}" rx="10" fill="${i === 6 ? col : "#E5E8EB"}"/>`).join("");
  const pw = Math.max(220, ch.length * 38 + 90);
  return `<rect x="30" y="30" width="740" height="${sub ? 700 : 740}" rx="40" fill="#fff" filter="drop-shadow(0 10px 24px rgba(0,27,55,.10))"/>
    <text x="100" y="128" font-size="44" font-weight="700" fill="#6B7684" ${F}>${e(k)}</text>
    <text x="92" y="${140 + fz}" font-size="${fz}" font-weight="900" fill="#191F28" letter-spacing="-4" ${F}>${e(n)}</text>
    ${ch ? `<rect x="100" y="${190 + fz}" width="${pw}" height="76" rx="38" fill="${col}" opacity=".12"/><text x="${100 + pw / 2}" y="${241 + fz}" font-size="42" font-weight="900" text-anchor="middle" fill="${col}" ${F}>${arrow} ${e(ch)}</text>` : ""}
    ${bars}
    ${sub ? `<rect x="30" y="750" width="740" height="64" rx="32" fill="#191F28"/><text x="400" y="793" font-size="34" font-weight="800" text-anchor="middle" fill="#fff" ${F}>${e(sub)}</text>` : ""}`;
}
function uil(arg) {
  const [h = "", ...rows] = arg.split("|"), F = `font-family="Noto Sans CJK KR"`;
  const e = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const R = rows.slice(0, 5).map((r, i) => {
    const [a, b0 = ""] = r.split("="), hl = b0.endsWith("*"), b = hl ? b0.slice(0, -1) : b0, y = 190 + i * 120;
    return `${hl ? `<rect x="60" y="${y - 70}" width="680" height="104" rx="20" fill="#F2F8FF"/>` : ""}<text x="92" y="${y}" font-size="42" font-weight="700" fill="#4E5968" ${F}>${e(a)}</text>
      <text x="708" y="${y}" font-size="${hl ? 52 : 44}" font-weight="900" text-anchor="end" fill="${hl ? DN : "#191F28"}" ${F}>${e(b)}</text>`;
  }).join("");
  const hh = 130 + Math.min(rows.length, 5) * 120;
  return `<rect x="40" y="10" width="720" height="${hh}" rx="36" fill="#fff" filter="drop-shadow(0 10px 24px rgba(0,27,55,.10))"/>
    <text x="92" y="96" font-size="46" font-weight="900" fill="#191F28" ${F}>${e(h)}</text>${R}`;
}
// ⑩ 캐릭터 + 말풍선(숫자 없이): "say:말풍선 글|표정(wide·side·happy·tired)" — 숫자가 없는 후킹·감정 줄에
function say(arg) {
  const [t = "", f = "wide"] = arg.split("|"), F = `font-family="Noto Sans CJK KR"`;
  const e = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const face = { wide: { e: "wide", m: "o", sweat: true }, side: { e: "side", m: "frown", sweat: true }, happy: { e: "happy", m: "smile", arm: "thumb" }, tired: { e: "tired", m: "flat" } }[f] || {};
  const w = Math.min(700, Math.max(260, [...t].length * 52 + 90));
  return `${desk}${person({ arm: "desk", ...face })}
    <g transform="translate(${400 - w / 2},40)"><rect width="${w}" height="110" rx="55" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M${w / 2 - 22} 108 l22 36 l22 -36" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="${w / 2 - 20}" y="100" width="40" height="12" fill="#fff"/>
    <text x="${w / 2}" y="72" font-size="48" font-weight="900" text-anchor="middle" fill="${INK}" ${F}>${e(t)}</text></g>`;
}
// ⑧ 칠판·분필: "chalk:첫 줄|*강조 줄|셋째 줄" (* 로 시작하면 노란 분필·크게). 손글씨 글꼴은 frames.js 가 fonts/pen.css 로 넣어요
function chalk(arg) {
  const L = arg.split("|"), P = `font-family="Nanum Pen Script, Noto Sans CJK KR"`;
  const em = (s) => [...s].reduce((a, c) => a + (/[가-힣]/.test(c) ? 0.62 : /[ ]/.test(c) ? 0.25 : 0.45), 0); // 글자 폭 어림(손글씨)
  const rows = L.map((t, i) => { const hl = t.startsWith("*"), s = hl ? t.slice(1) : t; const fz = Math.min(hl ? 118 : 78, Math.floor(620 / Math.max(1, em(s)))); return `<text x="70" y="${170 + i * 150}" font-size="${fz}" fill="${hl ? "#FFE38A" : "#F3F1E8"}" ${P}>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`; }).join("");
  return `<defs><filter id="chk"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .10 0"/></filter>
    <filter id="dust"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2"/><feComposite in2="SourceGraphic" operator="in"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter></defs>
    <rect x="10" y="20" width="780" height="740" rx="18" fill="#2B4A78"/><rect x="40" y="50" width="720" height="680" rx="8" fill="#14243F"/>
    <rect x="40" y="50" width="720" height="680" rx="8" filter="url(#chk)"/>
    <g>${rows}</g><g filter="url(#dust)">${rows}</g>
    <rect x="300" y="736" width="200" height="20" rx="6" fill="#d9d3c4"/>`;
}
// ③ 판독기 앱 화면: "app:<png 경로>|y0|y1|원x,원y,원r" — 캡처(tools/app-shot.js)에서 y0~y1(px) 부분을 휴대폰 틀에 넣고, 원을 주면 빨간 동그라미로 짚어요(좌표는 잘라낸 그림 기준 0~1)
function app(arg) {
  const [file, y0 = "0", y1 = "", circ = ""] = arg.split("|");
  const fs = require("fs"); const b64 = fs.readFileSync(file).toString("base64");
  const png = Buffer.from(b64, "base64"), W = png.readUInt32BE(16), H = png.readUInt32BE(20);
  const top = Number(y0), bot = y1 ? Number(y1) : Math.min(H, top + W * 1.55), h = bot - top;
  const sh0 = (440 * h) / W, sh = Math.min(770, sh0), sw = sh0 > 770 ? (770 * W) / h : 440, sx = 400 - sw / 2, sy = 22 + (770 - sh) / 2;
  const [cx, cy, cr] = circ ? circ.split(",").map(Number) : [];
  return `<defs><clipPath id="scr"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26"/></clipPath></defs>
    <rect x="${sx - 16}" y="${sy - 16}" width="${sw + 32}" height="${sh + 32}" rx="40" fill="#111" stroke="#333" stroke-width="3"/>
    <g clip-path="url(#scr)"><image href="data:image/png;base64,${b64}" x="${sx}" y="${sy - (top * sw) / W}" width="${sw}" height="${(H * sw) / W}"/>
    ${circ ? `<ellipse cx="${sx + cx * sw}" cy="${sy + cy * sh}" rx="${cr * sw}" ry="${cr * sw * 0.68}" fill="none" stroke="#E5332F" stroke-width="8" transform="rotate(-6 ${sx + cx * sw} ${sy + cy * sh})"/>` : ""}</g>`;
}
module.exports = (k) => `<svg viewBox="0 0 800 820" width="100%" height="100%">${k.startsWith("say:") ? say(k.slice(4)) : k.startsWith("uil:") ? uil(k.slice(4)) : k.startsWith("ui:") ? ui(k.slice(3)) : k.startsWith("chalk:") ? chalk(k.slice(6)) : k.startsWith("app:") ? app(k.slice(4)) : k.startsWith("card:") ? card(k.slice(5)) : k.startsWith("news:") ? news(k.slice(5)) : k.startsWith("port") ? port((k.split(":")[1] || "").split(",").filter(Boolean).map(Number)) : SCENES[k]()}</svg>`;

module.exports.person = person;
module.exports.desk = desk;
