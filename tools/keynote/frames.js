// 이슈 쇼츠 키노트 프레임 (1080x1920) — 애플 키노트(스티브 잡스 발표 자료) 스타일 (노아 님 2026-12-19: 캐릭터 대신)
// 검은 배경 · 한 장에 메시지 하나 · 아주 큰 숫자/단어 · 넓은 여백 · 은은한 그라데이션. 캐릭터·소품 그림 없음.
// 사용: node tools/keynote/frames.js spec.json <출력 폴더>
// spec: {"kicker":"금값 · 12월 18일","beats":[{"slide":"<슬라이드>","subs":["자막 앞","자막 뒤"]}, …]}
// 슬라이드 종류 ( | 로 칸 나눔, 상승 u=빨강 · 하락 d=파랑 · 금 g · 흰색 w ):
//   hook:작은 윗줄|큰 한 줄|색          첫 장(커버). 예: hook:금 한 돈|100만 → 70만|d
//   big:라벨|큰 숫자|아래 한 줄|색       숫자 하나. 예: big:국제 금값 · 온스당|$3,600대|연초 고점 대비 30% 넘게 ↓|d
//   vs:라벨|왼쪽 이름=값|오른쪽 이름=값|색 전→후 비교(오른쪽이 강조). 예: vs:순금 한 돈|살 때=약 70만 원|팔 때=약 60만 원|d
//   word:단어|작은 아랫줄|색             한두 단어만 크게. 예: word:왜?|달러 강세 · 금리 인상|w
//   flow:A|B|C                          원인 → 결과 세 단계(세로). 예: flow:금리 ↑|달러 ↑|이자 없는 금 ↓
//   list:제목|항목=값|항목=값*|…         얇은 구분선 목록(값 끝 * 강조, 3~4줄). 내 계좌 공개에
//   quote:첫 줄|둘째 줄                 원칙 한 문장(마지막 장). 예: quote:한 방은 없다.|반복이 이긴다.
//   app:<캡처 png>|y0|y1                 제가 만든 배당분석앱 화면(검은 휴대폰 틀)
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const [specPath, out] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const e = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const GR = {
  u: "linear-gradient(180deg,#FF8A80 0%,#F04452 100%)",
  d: "linear-gradient(180deg,#8EC5FF 0%,#3182F6 100%)",
  g: "linear-gradient(180deg,#FFE8A3 0%,#E0B04A 60%,#B8862B 100%)",
  w: "linear-gradient(180deg,#FFFFFF 0%,#B9BEC6 100%)",
};
const ACC = { u: "#FF6B6B", d: "#5AA2FF", g: "#E8C766", w: "#FFFFFF" };
const gr = (c) => `background:${GR[c] || GR.w};-webkit-background-clip:text;background-clip:text;color:transparent`;
// 글자 수에 맞춰 큰 글씨 크기 줄이기 (폭 900px 안)
const fit = (s, max, k = 0.92) => { const w = [...s].reduce((a, ch) => a + (/[가-힣]/.test(ch) ? 1 : /[\s]/.test(ch) ? 0.3 : 0.62), 0); return Math.min(max, Math.floor(900 / Math.max(1, w * k))); };

function slide(k) {
  const i = k.indexOf(":"), type = k.slice(0, i), a = k.slice(i + 1).split("|");
  if (type === "hook") { const [top, big, c = "w"] = a;
    return `<div class="c"><div class="lab">${e(top)}</div><div class="num" style="font-size:${fit(big, 210)}px;${gr(c)}">${e(big)}</div></div>`; }
  if (type === "big") { const [lab, big, sub = "", c = "w"] = a;
    return `<div class="c"><div class="lab">${e(lab)}</div><div class="num" style="font-size:${fit(big, 260, 1)}px;${gr(c)}">${e(big)}</div>${sub ? `<div class="sub" style="color:${ACC[c] || "#fff"}">${e(sub)}</div>` : ""}</div>`; }
  if (type === "vs") { const [lab, l, r, c = "w"] = a, [ln, lv] = l.split("="), [rn, rv] = r.split("=");
    return `<div class="c"><div class="lab">${e(lab)}</div><div class="vs">
      <div class="col"><div class="vn">${e(ln)}</div><div class="vv dim" style="font-size:${fit(lv, 140, 2.5)}px">${e(lv)}</div></div>
      <div class="arr">→</div>
      <div class="col"><div class="vn">${e(rn)}</div><div class="vv" style="font-size:${fit(rv, 140, 2.5)}px;${gr(c)}">${e(rv)}</div></div></div></div>`; }
  if (type === "word") { const [w, sub = "", c = "w"] = a;
    return `<div class="c"><div class="num" style="font-size:${fit(w, 300)}px;${gr(c)}">${e(w)}</div>${sub ? `<div class="sub dimt">${e(sub)}</div>` : ""}</div>`; }
  if (type === "flow") {
    const col = (s) => /↑/.test(s) ? "u" : /↓/.test(s) ? "d" : "w";
    return `<div class="c flow">${a.map((s, j) => `${j ? `<div class="down">↓</div>` : ""}<div class="fl" style="${j === a.length - 1 ? gr(col(s)) : "color:#fff"}">${e(s)}</div>`).join("")}</div>`; }
  if (type === "list") { const [h, ...rows] = a;
    return `<div class="c"><div class="lab">${e(h)}</div><div class="list">${rows.slice(0, 5).map((r) => { const [n, v0 = ""] = r.split("="), hl = v0.endsWith("*"), v = hl ? v0.slice(0, -1) : v0;
      return `<div class="row"><span class="rn">${e(n)}</span><span class="rv" style="${hl ? gr("d") : "color:#fff"}">${e(v)}</span></div>`; }).join("")}</div></div>`; }
  if (type === "quote") return `<div class="c"><div class="q">${a.map((s, j) => `<div style="${j === a.length - 1 ? gr("g") : "color:#fff"}">${e(s)}</div>`).join("")}</div></div>`;
  if (type === "app") { const [file, y0 = "0", y1 = ""] = a; const b = fs.readFileSync(file), W = b.readUInt32BE(16), H = b.readUInt32BE(20);
    const top = +y0, bot = y1 ? +y1 : Math.min(H, top + W * 1.6), sw = 560, sh = (sw * (bot - top)) / W;
    return `<div class="c"><div class="phone" style="width:${sw}px;height:${sh}px"><img src="data:image/png;base64,${b.toString("base64")}" style="width:${sw}px;margin-top:${(-top * sw) / W}px"></div></div>`; }
  throw new Error("모르는 슬라이드: " + k);
}
const CSS = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;background:radial-gradient(ellipse 120% 70% at 50% 42%,#1A1C22 0%,#000 70%);font-family:'Noto Sans CJK KR',sans-serif;color:#fff;word-break:keep-all;overflow:hidden;-webkit-font-smoothing:antialiased}
.k{position:absolute;top:210px;left:0;right:0;text-align:center;font-size:34px;font-weight:500;color:#86868B;letter-spacing:1px}
.stage{position:absolute;left:70px;right:70px;top:330px;height:1060px;display:flex;align-items:center;justify-content:center}
.c{width:100%;text-align:center}
.lab{font-size:46px;font-weight:500;color:#A1A1A6;margin-bottom:34px;letter-spacing:-.5px}
.num{font-weight:900;letter-spacing:-6px;line-height:1.08;padding:0 10px 14px}
.sub{font-size:48px;font-weight:700;margin-top:34px;letter-spacing:-1px}
.dimt{color:#A1A1A6;font-weight:500}
.vs{display:flex;align-items:center;justify-content:center;gap:26px}
.col{flex:1}.vn{font-size:40px;color:#86868B;font-weight:500;margin-bottom:18px}
.vv{white-space:nowrap;font-weight:900;letter-spacing:-3px;line-height:1.1;padding-bottom:8px}.vv.dim{color:#6E6E73}
.arr{font-size:80px;color:#48484A;font-weight:300}
.flow .fl{font-size:96px;font-weight:900;letter-spacing:-3px;line-height:1.15;padding-bottom:6px}
.flow .down{font-size:60px;color:#48484A;margin:18px 0;font-weight:300}
.list{border-top:1px solid #2C2C2E;margin-top:10px}
.row{display:flex;justify-content:space-between;align-items:baseline;padding:42px 20px;border-bottom:1px solid #2C2C2E}
.rn{font-size:46px;color:#A1A1A6;font-weight:500}.rv{font-size:58px;font-weight:900;letter-spacing:-1.5px}
.q{font-size:108px;font-weight:900;line-height:1.3;letter-spacing:-4px}
.phone{margin:0 auto;border-radius:48px;overflow:hidden;border:14px solid #1C1C1E;box-shadow:0 0 0 2px #3A3A3C,0 40px 120px rgba(80,140,255,.18)}
.s{position:absolute;left:80px;right:80px;top:1470px;text-align:center;font-size:50px;font-weight:700;line-height:1.5;letter-spacing:-1px;color:#F5F5F7}
.h{position:absolute;right:70px;bottom:330px;font-size:26px;color:#48484A;font-weight:700}`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < spec.beats.length; i++) {
    const b = spec.beats[i], html = slide(b.slide);
    for (let j = 0; j < b.subs.length; j++) {
      await pg.setContent(`<html><head><style>${CSS}</style></head><body>${spec.kicker ? `<div class="k">${e(spec.kicker)}</div>` : ""}
        <div class="stage">${html}</div><div class="s">${b.subs[j]}</div><div class="h">@배당셰프</div></body></html>`);
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(out, `b${String(i + 1).padStart(2, "0")}_${j}.png`) });
    }
  }
  await br.close();
})();
