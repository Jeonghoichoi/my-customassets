// 배당셰프 본편 렌더러 (1920x1080, 키노트 톤: 검은 화면 + 장면 번호·제목 + 가운데 도식 + 아래 자막)
// node render.js spec.json timings.json voice/ out.mp4
//  spec: {title, scenes:[{title, src, lines:[{sub, vis:{type,...}}]}]}  (scenes·lines 순서 = 녹음 순서)
//  timings: voice-kit 의 timings.json (장면마다 file, lines[{st,en}])
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
// 톤: 기본 "toss" — 다크 블루 바탕·카드·파랑 강조(노아 님 2026-12-16, 이전: 짙은 남흑). 지난 키노트 톤은 LF_THEME=keynote
const TOSS = (process.env.LF_THEME || "toss") === "toss";
const O = TOSS ? "#4C9AFF" : "#F5A33C", R = TOSS ? "#FF6B6B" : "#FF6B57", W = TOSS ? "#E8EAED" : "#f4f4f4", G = TOSS ? "#9EA6B1" : "#8a8a8a", G2 = "#555";
const RING = TOSS ? O : R; // 앱 화면 동그라미
const theme = (h) => !TOSS ? h : h.replace(/#000\b|#000000/g, "#0A1628").replace(/#(141414|0f0f0f|1c1c1c|1a1a1a|111\b)/gi, "#13233D").replace(/#(1d1d1d|222|1f1f1f)\b/gi, "#1C3152").replace(/box-shadow:[^;"}]+;?/g, "");
const CSS = `*{margin:0;padding:0;box-sizing:border-box}body{background:#000;font-family:'Noto Sans CJK KR',sans-serif;color:${W};word-break:keep-all}
.c{position:relative;width:1920px;height:1080px;overflow:hidden;background:#000}
.hd{position:absolute;left:46px;top:40px;font-size:24px;color:#bbb;font-weight:700}.hd b{color:${O};margin-right:12px}
.src{position:absolute;right:46px;top:42px;font-size:20px;color:#666}
.mid{position:absolute;left:0;right:0;top:150px;height:610px;display:flex;align-items:center;justify-content:center}
.sub{position:absolute;left:180px;right:180px;bottom:70px;text-align:center;font-size:36px;line-height:1.55;font-weight:700;color:#f0f0f0}
o,.o{color:${O}} r,.r{color:${R}} g,.g{color:${G}}
.vs{display:flex;align-items:center;gap:120px}.vs .k{font-size:36px;color:#ccc;font-weight:700;text-align:center;margin-bottom:10px}
.vs .v{font-size:150px;font-weight:900;letter-spacing:-5px;text-align:center;line-height:1}.vs .v small{font-size:52px;letter-spacing:-1px}
.vs .x{font-size:44px;color:#555;font-weight:900}.vs .n{text-align:center;font-size:30px;color:#999;margin-top:14px;font-weight:700}
.big{text-align:center;font-size:76px;font-weight:900;line-height:1.35;letter-spacing:-2px}.big .s{display:block;font-size:38px;color:#aaa;font-weight:700;margin-top:24px;letter-spacing:0}
.tbl{width:1060px}.tbl .h{text-align:center;font-size:30px;color:#bbb;font-weight:700;margin-bottom:22px}
.tr{display:flex;justify-content:space-between;align-items:center;padding:20px 8px;border-bottom:1px solid #222;font-size:42px;font-weight:800;opacity:.38}.tr.on{opacity:1}.tr small{font-size:26px;color:#888;margin-left:16px;font-weight:600}
.ck{display:flex;align-items:center;gap:26px;padding:20px 0;font-size:46px;font-weight:800;opacity:.28;width:1100px;border-bottom:1px solid #1d1d1d}.ck.on{opacity:1}.ck .b{width:56px;height:56px;border-radius:12px;border:3px solid #555;display:flex;align-items:center;justify-content:center;font-size:36px;color:#000}
.ck.ok .b{background:${O};border-color:${O}}.ck small{display:block;font-size:28px;color:#999;font-weight:600;margin-top:6px}
.memo{width:1000px;background:#141414;border-radius:22px;padding:48px 56px;box-shadow:0 20px 60px rgba(0,0,0,.6)}.memo .m{font-size:24px;color:#888;margin-bottom:18px}.memo .t{font-size:52px;font-weight:900;line-height:1.4}
.quote{text-align:center}.quote .q{font-size:64px;font-weight:900;line-height:1.4;letter-spacing:-1.5px}.quote .w{font-size:32px;color:#999;margin-top:28px;font-weight:700}
.lanes{display:flex;gap:40px}.lane{width:520px;background:#111;border-radius:22px;padding:40px 44px}.lane h4{font-size:30px;color:${O};margin-bottom:18px}.lane p{font-size:42px;font-weight:800;line-height:1.45}
.calc{width:1100px;background:#0f0f0f;border:2px solid #222;border-radius:24px;padding:40px 56px}.calc .row{display:flex;justify-content:space-between;font-size:40px;font-weight:800;padding:16px 0;border-bottom:1px solid #1f1f1f}.calc .row span:first-child{color:#aaa;font-weight:700}.calc .row.hl span:last-child{color:${O};font-size:52px}
.bars{width:1100px}.bar{display:flex;align-items:center;gap:26px;margin:28px 0}.bar .nm{width:300px;font-size:36px;font-weight:800;text-align:right}.bar .tr2{flex:1;height:64px;background:#1a1a1a;border-radius:12px;overflow:hidden}.bar .fl{height:100%;border-radius:12px}.bar .vv{width:180px;font-size:42px;font-weight:900}
.title{text-align:center}.title .k{font-size:34px;color:${O};font-weight:800;letter-spacing:2px;margin-bottom:26px}.title .t{font-size:108px;font-weight:900;letter-spacing:-3px;line-height:1.2}.title .s{font-size:40px;color:#aaa;margin-top:30px;font-weight:700}`;
const V = {
  vs: (d) => `<div class="vs">${d.items.map((it, i) => `${i ? '<div class="x">vs</div>' : ""}<div><div class="k">${it.k}</div><div class="v" style="color:${it.c === "r" ? R : it.c === "g" ? "#9a9a9a" : O}">${it.v}</div>${it.n ? `<div class="n">${it.n}</div>` : ""}</div>`).join("")}</div>`,
  big: (d) => `<div class="big">${d.t}${d.s ? `<span class="s">${d.s}</span>` : ""}</div>`,
  table: (d) => `<div class="tbl">${d.h ? `<div class="h">${d.h}</div>` : ""}${d.rows.map((r, i) => `<div class="tr ${d.on == null || [].concat(d.on).includes(i) ? "on" : ""}"><span>${r[0]}${r[2] ? `<small>${r[2]}</small>` : ""}</span><span style="color:${r[3] === "r" ? R : O}">${r[1]}</span></div>`).join("")}</div>`,
  checks: (d) => `<div>${d.items.map((it, i) => `<div class="ck ${i < d.upto ? "on" : ""} ${i < d.ok ? "ok" : ""}"><div class="b">${i < d.ok ? "✓" : ""}</div><div>${it.t}${it.s ? `<small>${it.s}</small>` : ""}</div></div>`).join("")}</div>`,
  memo: (d) => `<div class="memo"><div class="m">${d.m || "배당셰프의 메모"}</div><div class="t">${d.t}</div></div>`,
  quote: (d) => `<div class="quote"><div class="q">${d.q}</div>${d.w ? `<div class="w">${d.w}</div>` : ""}</div>`,
  lanes: (d) => `<div class="lanes">${d.lanes.map((l) => `<div class="lane"><h4>${l.h}</h4><p>${l.p}</p></div>`).join("")}</div>`,
  calc: (d) => `<div class="calc">${d.rows.map((r) => `<div class="row ${r[2] ? "hl" : ""}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join("")}</div>`,
  bars: (d) => `<div class="bars">${d.rows.map((r) => `<div class="bar"><div class="nm">${r[0]}</div><div class="tr2"><div class="fl" style="width:${r[1]}%;background:${r[3] ? O : "#555"}"></div></div><div class="vv" style="color:${r[3] ? O : W}">${r[2]}</div></div>`).join("")}</div>`,
  // 앱 화면: 제가 만든 배당분석앱 캡처(png)를 휴대폰 틀에 넣고 빨간 동그라미로 짚기 + 오른쪽 설명
  // {type:"app", img, y0, y1, cx, cy, r, k, t, s}  (cx·cy·r 은 잘라낸 그림 기준 0~1)
  app: (d) => {
    const buf = fs.readFileSync(d.img), W = buf.readUInt32BE(16), H = buf.readUInt32BE(20);
    const y0 = d.y0 || 0, y1 = Math.min(d.y1 || H, H), ph = 590, pw = Math.round((ph * W) / (y1 - y0));
    const circ = d.cx != null ? `<div style="position:absolute;left:${d.cx * pw - d.r * pw}px;top:${d.cy * ph - d.r * pw * 0.62}px;width:${2 * d.r * pw}px;height:${2 * d.r * pw * 0.62}px;border:7px solid ${RING};border-radius:50%;transform:rotate(-5deg)"></div>` : "";
    return `<div style="display:flex;align-items:center;gap:90px"><div style="padding:14px;background:#1c1c1c;border-radius:44px;box-shadow:0 30px 80px rgba(0,0,0,.7)"><div style="position:relative;width:${pw}px;height:${ph}px;overflow:hidden;border-radius:30px;background:#fff"><img src="data:image/png;base64,${buf.toString("base64")}" style="position:absolute;left:0;top:${(-y0 * pw) / W}px;width:${pw}px">${circ}</div></div>${d.t ? `<div style="max-width:760px">${d.k ? `<div style="font-size:30px;color:${O};font-weight:800;margin-bottom:18px">${d.k}</div>` : ""}<div style="font-size:72px;font-weight:900;line-height:1.25;letter-spacing:-2px">${d.t}</div>${d.s ? `<div style="font-size:34px;color:#aaa;font-weight:700;margin-top:22px;line-height:1.5">${d.s}</div>` : ""}</div>` : ""}</div>`;
  },
  // 캐릭터와 숫자 UI를 장면마다 섞어요(노아 님 2026-12-16) — 숫자가 나오는 화면엔 캐릭터를 넣지 않아요
  // 숫자 UI: {type:"num", k:"라벨", t:"큰 숫자", c:"변화", dir:"u|d", s:"아래 한 줄"} — 토스식 큰 숫자 카드(상승 빨강·하락 파랑)
  num: (d) => {
    const up = d.dir !== "d", col = up ? "#FF6B6B" : "#4C9AFF";
    return `<div style="width:1240px;background:#13233D;border-radius:40px;padding:60px 80px">
      <div style="font-size:42px;color:${G};font-weight:700">${d.k || ""}</div>
      <div style="font-size:${String(d.t || "").length > 8 ? 150 : 190}px;font-weight:900;letter-spacing:-5px;line-height:1.1;margin-top:10px">${d.t || ""}</div>
      ${d.c ? `<div style="display:inline-block;margin-top:26px;font-size:44px;font-weight:900;color:${col};background:${col}22;border-radius:44px;padding:12px 34px">${up ? "▲" : "▼"} ${d.c}</div>` : ""}
      ${d.s ? `<div style="margin-top:32px;font-size:40px;font-weight:700;color:${W};opacity:.85">${d.s}</div>` : ""}</div>`;
  },
  // 캐릭터: {type:"char", e:"wide|happy|side|tired|normal", say:"말풍선 한마디(숫자 없이)"} — 쇼츠와 같은 캐릭터(art.js), 숫자 없는 장면(감정·내 행동·원칙)에만
  char: (d) => {
    const A = require("../habit/art.js");
    const face = { wide: { e: "wide", m: "o", sweat: true }, happy: { e: "happy", m: "smile", arm: "thumb" }, side: { e: "side", m: "frown", sweat: true }, tired: { e: "tired", m: "flat" }, normal: { e: "normal", m: "smile" } }[d.e || "normal"] || {};
    const svg = `<svg viewBox="0 0 800 820" width="600" height="615">${A.desk}${A.person({ arm: "desk", ...face })}</svg>`;
    return `<div style="display:flex;align-items:center;gap:60px">${svg}${d.say ? `<div style="max-width:760px;background:#13233D;border-radius:44px;padding:44px 60px;font-size:60px;font-weight:900;line-height:1.35;letter-spacing:-1.5px">${d.say}</div>` : ""}</div>`;
  },
  title: (d) => `<div class="title"><div class="k">${d.k || ""}</div><div class="t">${d.t}</div>${d.s ? `<div class="s">${d.s}</div>` : ""}</div>`,
};
// 긴 문장은 문장 단위로 나눠 자막 2줄 안쪽으로
// 자막을 문장 단위로 나눠요(3.8% 같은 소수점에서는 자르지 않기)
const chunks = (t) => { const p = t.match(/(?:\d\.\d|[^.?!])+[.?!]?\s*/g) || [t]; const out = []; let cur = ""; for (const s of p) { if ((cur + s).replace(/\s/g, "").length > 52 && cur) { out.push(cur.trim()); cur = s; } else cur += s; } if (cur.trim()) out.push(cur.trim()); return out; };
(async () => {
  const [specP, timP, voiceDir, outP] = process.argv.slice(2);
  const spec = JSON.parse(fs.readFileSync(specP, "utf8")), tim = JSON.parse(fs.readFileSync(timP, "utf8"));
  const work = path.resolve(path.dirname(outP), "lf_work"); fs.mkdirSync(work, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const segs = []; let k = 0;
  for (let si = 0; si < spec.scenes.length; si++) {
    const sc = spec.scenes[si], T = tim.scenes[si], wav = path.join(voiceDir, T.file);
    const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).toString());
    const list = [];
    for (let li = 0; li < sc.lines.length; li++) {
      const ln = sc.lines[li], t = T.lines[li];
      const st = li === 0 ? 0 : t.st, en = li < sc.lines.length - 1 ? T.lines[li + 1].st : dur + 0.6;
      const parts = chunks(ln.sub); const tot = parts.reduce((a, p) => a + p.length, 0); let acc = st;
      parts.forEach((p, pi) => {
        const d = pi === parts.length - 1 ? en - acc : (t.en - t.st) * (p.length / tot) + (pi === 0 ? t.st - st : 0);
        list.push({ html: `<div class="c"><div class="hd"><b>${String(si + 1).padStart(2, "0")}</b>${esc(sc.title)}</div>${sc.src ? `<div class="src">${esc(sc.src)}</div>` : ""}<div class="mid">${V[ln.vis.type](ln.vis)}</div><div class="sub">${esc(p)}</div></div>`, d }); acc += d;
      });
    }
    const fl = [];
    for (const it of list) { const f = path.join(work, `f${String(k++).padStart(4, "0")}.png`); await pg.setContent(theme(`<html><head><style>${CSS}</style></head><body>${it.html}</body></html>`)); await pg.screenshot({ path: f }); fl.push(`file '${f}'\nduration ${Math.max(it.d, 0.3).toFixed(3)}`); }
    fs.writeFileSync(path.join(work, `s${si}.txt`), fl.join("\n") + `\nfile '${path.join(work, `f${String(k - 1).padStart(4, "0")}.png`)}'\n`);
    const seg = path.join(work, `seg${si}.mp4`);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(work, `s${si}.txt`), "-i", wav, "-filter_complex", "[1:a]aresample=48000,apad[a]", "-map", "0:v", "-map", "[a]", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(dur + 0.6), seg]);
    segs.push(seg); console.log("장면", si + 1, dur.toFixed(1) + "s");
  }
  await b.close();
  fs.writeFileSync(path.join(work, "segs.txt"), segs.map((s) => `file '${s}'`).join("\n"));
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(work, "segs.txt"), "-c", "copy", "-movflags", "+faststart", outP]);
  console.log("완료", outP);
})();
