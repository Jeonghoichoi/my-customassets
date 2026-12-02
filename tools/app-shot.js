// 판독기 '검색 결과 화면'을 실제 앱 UI 그대로 캡처해요 (쇼츠 ③ 앱 화면용)
// 데이터는 노아 님 맥의 내장 브라우저(접근 코드 로그인된 판독기)에서 받은 실제 JSON을 써요:
//   그 브라우저에서 reader.html 을 열고 javascript 로 `JSON.stringify(await api('/api/stock/MKC'))` 실행 → stock.json 으로 저장
// 사용: node tools/app-shot.js <main 저장소 경로> <stock.json> <출력 폴더> [chart.json]
// 출력: card1.png, card2.png … (#stock-area 안의 카드들, 휴대폰 폭 390 · 2.8배)
const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const { chromium } = require("playwright");
const [repo, stockP, out, chartP] = process.argv.slice(2);
const stock = fs.readFileSync(stockP, "utf8"), chart = chartP && fs.existsSync(chartP) ? fs.readFileSync(chartP, "utf8") : null;
const sym = JSON.parse(stock).symbol;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const port = 3077;
  const srv = spawn("node", ["src/server.js"], { cwd: repo, stdio: "ignore", env: { ...process.env, DEMO: "1", PORT: String(port) } });
  await new Promise((r) => setTimeout(r, 2500));
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.8 });
  await pg.route("**/api/**", (rt) => {
    const u = new URL(rt.request().url()).pathname;
    if (u === "/api/config") return rt.fulfill({ json: { demo: false, ai: false, needsCode: false, demoSymbols: [] } });
    if (/^\/api\/stock\/[^/]+$/.test(u)) return rt.fulfill({ body: stock, contentType: "application/json" });
    if (/^\/api\/chart\//.test(u) && chart) return rt.fulfill({ body: chart, contentType: "application/json" });
    if (/^\/api\/(briefing|macro|indices)/.test(u)) return rt.continue();
    return rt.fulfill({ status: 404, json: { error: "skip" } });
  });
  await pg.goto(`http://localhost:${port}/reader.html#${encodeURIComponent(sym)}`);
  // 캡처할 때 위에 붙는 검색창·안내 팝업이 카드를 가리지 않게
  await pg.addStyleTag({ content: "header,.top,.sticky,[class*=sticky]{position:static!important} .tip,.pop,[role=dialog]{display:none!important}" });
  await pg.waitForSelector("#stock-area section:not([aria-busy])", { timeout: 20000 });
  await pg.waitForTimeout(1500);
  const cards = await pg.$$("#stock-area > section, #stock-area > details, #stock-area > div.card");
  let n = 0;
  for (const c of cards.slice(0, 6)) { const bx = await c.boundingBox(); if (!bx || bx.height < 60) continue; await c.screenshot({ path: path.join(out, `card${++n}.png`) }); }
  await pg.screenshot({ path: path.join(out, "full.png"), fullPage: false });
  console.log("캡처", n, "장 →", out);
  await br.close(); srv.kill();
})();
