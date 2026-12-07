// 인스타 릴스·쓰레드 바로 올리기: data/uploads.json의 쇼츠를 공식 API로 게시해요
// 키는 Vercel 환경변수에만 있어요: IG_ACCESS_TOKEN, IG_USER_ID, THREADS_ACCESS_TOKEN (THREADS_USER_ID는 더 안 써요)
// 영상은 media 브랜치 파일을 jsDelivr 주소로 넘기면, 메타 서버가 직접 가져가요 (video/mp4로 내려줘요)
// 서버리스 60초 제한 때문에 유튜브처럼 단계를 나눠요: start(컨테이너 만들기) → check(처리 확인, 화면이 반복) → publish(게시)
const CDN = "https://cdn.jsdelivr.net/gh/Jeonghoichoi/my-customassets@";
const IG_MAX = 2200; // 릴스 캡션 최대 글자
const TH_MAX = 500; // 쓰레드 글 최대 글자

const clean = (v) => String(v || "").trim().replace(/^["']|["']$/g, "");

const cfg = () => ({
  // 복사·붙여넣기 때 따라온 공백·줄바꿈·따옴표는 지워요
  ig: { token: clean(process.env.IG_ACCESS_TOKEN), user: clean(process.env.IG_USER_ID), ver: clean(process.env.IG_GRAPH_VERSION) || "v25.0" },
  // 쓰레드는 계정 번호 대신 "me"(토큰 주인)로 올려요 — 앱·토큰을 새로 만들어도 번호가 어긋나 실패하지 않게
  th: { token: clean(process.env.THREADS_ACCESS_TOKEN), user: "me" },
});

function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

function queue() {
  try {
    return require("../data/uploads.json");
  } catch {
    return { items: [] };
  }
}

function item(id) {
  const it = queue().items.find((x) => x.id === id);
  if (!it) throw fail(404, "대기열에 없는 영상이에요.");
  if (it.kind === "long") throw fail(400, "본편은 유튜브에만 올려요. 쇼츠만 올릴 수 있어요.");
  if (it.draft || !it.video) throw fail(409, "아직 만들고 있는 영상이에요.");
  return it;
}

const media = (p) => `${CDN}${queue().branch || "media"}/${p}`;

// 화면이 만든 캡션은 encodeURIComponent로 헤더에 실려 와요
function textFrom(headers, max) {
  let t = "";
  try {
    t = decodeURIComponent(headers["x-sns-text"] || "");
  } catch {
    throw fail(400, "캡션을 읽지 못했어요.");
  }
  if (!t.trim()) throw fail(400, "캡션이 비어 있어요.");
  if ([...t].length > max) throw fail(400, `캡션이 ${max}자를 넘어요.`);
  return t;
}

const containerId = (s) => {
  if (!/^\d{5,30}$/.test(s)) throw fail(400, "컨테이너 번호가 이상해요.");
  return s;
};

function metaMessage(j, status, who) {
  const e = j.error || {};
  // 원인을 알 수 있게 메타가 보낸 원래 문구도 괄호로 붙여요 (토큰 값은 들어 있지 않아요)
  if (e.code === 190) return `${who} 토큰이 만료됐거나 잘못됐어요. 개발자 대시보드에서 새 토큰을 받아 Vercel에 다시 넣어 주세요. (${e.message || "code 190"})`;
  if (e.code === 4 || e.code === 17 || e.code === 32) return `${who} API 사용 한도를 넘었어요. 잠시 뒤 다시 눌러 주세요.`;
  if (e.error_subcode === 2207081) return `${who} 체험판 릴스는 팔로워 200명 이상(공개 프로페셔널 계정)부터 쓸 수 있어서 아직 못 올렸어요. 체험판 체크를 끄면 일반 릴스로 올라가요. (2207081)`;
  if (e.code === 10 || e.code === 200) return `${who} 게시 권한이 없어요. 앱 권한(콘텐츠 게시)을 확인해 주세요. (${e.error_user_msg || e.message || "code " + e.code}${e.error_subcode ? " · " + e.error_subcode : ""})`;
  return `${who} 오류예요 (${e.error_user_msg || e.message || status}).`;
}

async function call(base, path, params, method, token, who) {
  const qs = new URLSearchParams({ ...params, access_token: token });
  const res = await fetch(method === "GET" ? `${base}${path}?${qs}` : `${base}${path}`, {
    method,
    headers: method === "POST" ? { "content-type": "application/x-www-form-urlencoded" } : undefined,
    body: method === "POST" ? qs : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw fail(j.error?.code === 190 ? 401 : 502, metaMessage(j, res.status, who));
  return j;
}

// ── 인스타 릴스 ──
const ig = (path, params = {}, method = "POST") => {
  const c = cfg().ig;
  if (!c.token || !c.user) throw fail(400, "Vercel에 IG_ACCESS_TOKEN과 IG_USER_ID를 먼저 넣어 주세요.");
  return call(`https://graph.facebook.com/${c.ver}`, path, params, method, c.token, "인스타");
};

async function igStart(id, headers) {
  const it = item(id);
  const caption = textFrom(headers, IG_MAX);
  // 방금 올린 쇼츠는 CDN이 못 찾을 수 있어요 → 못 찾으면 GitHub 원본 주소로
  const url = await warm([it.video, it.thumb].filter(Boolean));
  const params = { media_type: "REELS", video_url: url[it.video], caption, share_to_feed: "true" };
  if (it.thumb) params.cover_url = url[it.thumb];
  // 체험판 릴스 (팔로워 200명 이상 공개 프로페셔널 계정부터): 팔로워 아닌 사람에게 먼저 보여 주고, 반응 좋으면 자동 공개
  if (headers["x-insta-trial"] === "1") {
    params.trial_params = JSON.stringify({ graduation_strategy: "SS_PERFORMANCE" });
    delete params.share_to_feed;
  }
  const j = await ig(`/${cfg().ig.user}/media`, params);
  return { container: j.id };
}

async function igCheck(cid) {
  const j = await ig(`/${containerId(cid)}`, { fields: "status_code,status" }, "GET");
  // IN_PROGRESS → FINISHED (또는 ERROR / EXPIRED)
  return { state: j.status_code, detail: j.status || "" };
}

// 인스타에 이미 올라갔는지 확인: 최근 게시물의 캡션 첫 줄이 같으면 같은 게시물로 봐요
// (게시 API가 오류를 돌려줘도 실제로는 올라간 경우가 있어서, 다시 올리기 전에 꼭 확인 → 중복 게시 방지)
const capKey = (t) => String(t || "").split("\n").find((l) => l.trim())?.replace(/\s+/g, "").slice(0, 40) || "";
let igRecentCache = null;
async function igRecent() {
  if (igRecentCache) return igRecentCache;
  const j = await ig(`/${cfg().ig.user}/media`, { fields: "id,caption,permalink,timestamp", limit: "40" }, "GET");
  return (igRecentCache = j.data || []);
}
async function igFindPosted(caption) {
  const k = capKey(caption);
  if (!k) return null;
  const m = (await igRecent().catch(() => [])).find((x) => capKey(x.caption) === k);
  return m ? { mediaId: m.id, url: m.permalink || "", postedAt: m.timestamp } : null;
}
const capOf = async (kind, id) => {
  if (kind === "cards") return instaItems().find((x) => x.id === id)?.caption || "";
  const it = queue().items.find((x) => x.id === id);
  return it ? reelCaption(it) : "";
};

async function igPublish(cid) {
  const j = await ig(`/${cfg().ig.user}/media_publish`, { creation_id: containerId(cid) });
  const p = await ig(`/${j.id}`, { fields: "permalink" }, "GET").catch(() => ({}));
  return { id: j.id, url: p.permalink || "" };
}


// ── 인스타 피드 게시물 (카드뉴스 묶음·릴스) ──
// data/insta.json 에 예약 작업·제작 세션이 게시물을 쌓아요. 이미지는 media 브랜치의 JPG(인스타 API는 JPG만 받아요)
// 카드뉴스: 이미지마다 묶음용 컨테이너 → 묶음 컨테이너(CAROUSEL) → 처리 확인 → 게시
function instaItems() {
  try {
    return require("../data/insta.json").items || [];
  } catch {
    return [];
  }
}
function instaItem(id) {
  const it = instaItems().find((x) => x.id === id);
  if (!it) throw fail(404, "인스타 게시물 목록에 없는 항목이에요.");
  if (!it.caption || [...it.caption].length > IG_MAX) throw fail(400, "캡션이 비었거나 2,200자를 넘어요.");
  return it;
}
// jsDelivr는 media 브랜치를 몇 시간씩 캐시해서, 방금 올린 파일은 한동안 404일 수 있어요
// → CDN에서 먼저 받아 보고(미리 불러 두기도 겸해요), 안 되면 GitHub 원본 주소로 넘겨요
const RAW = "https://raw.githubusercontent.com/Jeonghoichoi/my-customassets/";
const rawMedia = (p) => `${RAW}${queue().branch || "media"}/${p}`;
// 그래서 media 브랜치의 지금 커밋 번호로 고정한 주소(@<커밋>)를 써요 — 커밋 주소는 캐시가 낡을 일이 없어요
async function mediaSha() {
  const token = clean(process.env.GITHUB_TOKEN);
  try {
    const r = await fetch(`https://api.github.com/repos/Jeonghoichoi/my-customassets/commits/${queue().branch || "media"}`, {
      headers: { accept: "application/vnd.github.sha", "user-agent": "baedang-chef-reader", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    });
    const t = (await r.text()).trim();
    return r.ok && /^[0-9a-f]{40}$/.test(t) ? t : "";
  } catch {
    return "";
  }
}
async function warm(paths) {
  const urls = {};
  const sha = await mediaSha();
  const pinned = (p) => (sha ? `${CDN}${sha}/${p}` : media(p));
  const okAt = (u) => fetch(u).then(async (r) => (await r.arrayBuffer(), r.ok && /^image\/|^video\//.test(r.headers.get("content-type") || ""))).catch(() => false);
  await Promise.all(paths.map(async (p) => {
    urls[p] = (await okAt(pinned(p))) ? pinned(p) : (await okAt(media(p))) ? media(p) : rawMedia(p);
  }));
  return urls;
}
async function retry(fn, n = 3) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= n || e.status === 401) throw e;
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}
async function instaStart(id, headers = {}) {
  const trial = headers["x-insta-trial"] === "1";
  const it = instaItem(id);
  const user = cfg().ig.user;
  if (it.kind === "reel") {
    if (!it.video) throw fail(400, "릴스 영상 파일이 아직 없어요.");
    const url = await warm([it.video, it.cover].filter(Boolean));
    const params = { media_type: "REELS", video_url: url[it.video], caption: it.caption, share_to_feed: "true" };
    if (it.cover) params.cover_url = url[it.cover];
    // 체험판 릴스: 팔로워가 아닌 사람에게 먼저 보여 주고, 반응이 좋으면 자동으로 정식 공개돼요
    // 체험판 릴스: 팔로워가 아닌 사람에게 먼저 보여 주고, 반응이 좋으면 자동으로 정식 공개돼요
    // 인스타 조건: 공개 프로페셔널 계정 + 팔로워 200명 이상 (안 되면 2207081 오류 → 일반 릴스로 몰래 바꾸지 않고 알려요)
    if (trial) {
      params.trial_params = JSON.stringify({ graduation_strategy: "SS_PERFORMANCE" });
      delete params.share_to_feed;
    }
    return { container: (await ig(`/${user}/media`, params)).id };
  }
  const imgs = it.images || [];
  if (imgs.length < 2 || imgs.length > 10) throw fail(400, "카드뉴스는 2~10장이어야 해요.");
  // CDN이 처음 받는 파일은 느려서 인스타가 못 가져갈 때가 있어요 → 먼저 한 번씩 불러 두고, 실패하면 두 번 더 시도해요
  const url = await warm(imgs);
  const kids = [];
  for (const p of imgs) kids.push(await retry(() => ig(`/${user}/media`, { image_url: url[p], is_carousel_item: "true" }).then((j) => j.id)));
  // 장마다 인스타가 이미지를 다 받았는지(FINISHED) 확인한 뒤에 묶어요 — 덜 받은 채로 묶으면 "Media upload has failed"
  for (let round = 0; round < 8; round++) {
    const st = await Promise.all(kids.map((k) => igCheck(k).catch((e) => ({ state: "ERROR", detail: e.message }))));
    const bad = st.findIndex((x) => x.state === "ERROR" || x.state === "EXPIRED");
    if (bad >= 0) throw fail(502, `${bad + 1}장째 이미지를 인스타가 못 받았어요: ${st[bad].detail || st[bad].state} (${url[imgs[bad]]})`);
    if (st.every((x) => x.state === "FINISHED")) break;
    await new Promise((r) => setTimeout(r, 2500));
  }
  const j = await ig(`/${user}/media`, { media_type: "CAROUSEL", children: kids.join(","), caption: it.caption });
  return { container: j.id };
}
const instaList = () => ({ items: instaItems().map(({ id, kind, title, images, video, cover, caption, pair }) => ({ id, kind, title, images, video, cover, caption, pair })) });

// ── 쓰레드 ──
const th = (path, params = {}, method = "POST") => {
  const c = cfg().th;
  if (!c.token) throw fail(400, "Vercel에 THREADS_ACCESS_TOKEN을 먼저 넣어 주세요.");
  return call("https://graph.threads.net/v1.0", path, params, method, c.token, "쓰레드");
};

async function thStart(id, headers) {
  const it = item(id);
  const j = await th(`/${cfg().th.user}/threads`, { media_type: "VIDEO", video_url: media(it.video), text: textFrom(headers, TH_MAX) });
  return { container: j.id };
}

async function thCheck(cid) {
  const j = await th(`/${containerId(cid)}`, { fields: "status,error_message" }, "GET");
  // IN_PROGRESS → FINISHED (또는 ERROR / EXPIRED)
  return { state: j.status, detail: j.error_message || "" };
}

async function thPublish(cid) {
  const j = await th(`/${cfg().th.user}/threads_publish`, { creation_id: containerId(cid) });
  const p = await th(`/${j.id}`, { fields: "permalink" }, "GET").catch(() => ({}));
  return { id: j.id, url: p.permalink || "" };
}

// ── 쓰레드 글(텍스트) ──
// 매일 아침 예약 작업이 threads 브랜치의 threads.json에 초안을 올려요. 노아 님이 앱에서 승인하면
// 아침 글(am)은 바로, 저녁 글(pm)은 밤 9시 Vercel Cron이 올려요.
// threads 브랜치는 배포가 꺼져 있어서(vercel.json) 승인할 때마다 앱이 다시 배포되지 않아요
const GH_DIR = "https://api.github.com/repos/Jeonghoichoi/my-customassets/contents/";
const STORE_BRANCH = "threads";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kstDate = (ms = Date.now()) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);

async function gh(method, body, file = "threads.json") {
  const GH = GH_DIR + file;
  const token = clean(process.env.GITHUB_TOKEN);
  if (!token) throw fail(400, "Vercel에 GITHUB_TOKEN을 먼저 넣어 주세요.");
  const res = await fetch(method === "GET" ? `${GH}?ref=${STORE_BRANCH}` : GH, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "user-agent": "baedang-chef-reader",
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (method === "GET" && res.status === 404) return null;
  const j = await res.json().catch(() => ({}));
  if (res.status === 401) throw fail(401, "GITHUB_TOKEN이 만료됐거나 잘못됐어요.");
  if (res.status === 409) throw fail(409, "다른 곳에서 동시에 저장했어요. 새로고침하고 다시 눌러 주세요.");
  if (!res.ok) throw fail(502, `글 목록 저장소 오류예요 (${j.message || res.status}).`);
  return j;
}

async function loadStore(file = "threads.json") {
  const j = await gh("GET", null, file);
  if (!j) return { data: file === "threads.json" ? { items: [] } : {}, sha: null };
  return { data: JSON.parse(Buffer.from(j.content, "base64").toString("utf8")), sha: j.sha };
}

async function saveStore(data, sha, message, file = "threads.json") {
  const content = Buffer.from(JSON.stringify(data, null, 1) + "\n", "utf8").toString("base64");
  await gh("PUT", { message, content, branch: STORE_BRANCH, ...(sha ? { sha } : {}) }, file);
}

// 글(+카드 이미지) 올리기: 컨테이너 만들기 → 게시 (준비가 덜 됐으면 몇 초 기다렸다 다시)
// image는 media 브랜치 경로예요 (예: threads/2026-11-28-noon.png) — jsDelivr 주소로 넘기면 메타가 가져가요
async function postText(text, image, topic) {
  const params = image ? { media_type: "IMAGE", image_url: `${CDN}media/${image}`, text } : { media_type: "TEXT", text };
  // 주제 태그(글마다 1개, 50자 이내, 마침표·& 금지): 쓰레드 '재테크'·'주식' 같은 주제 피드에 노출돼요
  const tp = String(topic || "").replace(/[.&#]/g, "").trim().slice(0, 50);
  if (tp) params.topic_tag = tp;
  const { id: container } = await th(`/${cfg().th.user}/threads`, params);
  let last;
  for (let i = 0; i < 5; i++) {
    try {
      const j = await th(`/${cfg().th.user}/threads_publish`, { creation_id: container });
      const p = await th(`/${j.id}`, { fields: "permalink" }, "GET").catch(() => ({}));
      return { id: j.id, url: p.permalink || "" };
    } catch (e) {
      last = e;
      await sleep(3000);
    }
  }
  throw last;
}

async function drafts() {
  const { data } = await loadStore();
  const items = (data.items || []).filter((x) => x.date >= kstDate(Date.now() - 6 * 86400e3));
  return { today: kstDate(), items: items.sort((a, b) => (a.date === b.date ? a.slot.localeCompare(b.slot) : b.date.localeCompare(a.date))) };
}

// 시간대별 자동 게시 시각(KST, 크론이 그 시간 안에서 조금 늦게 돌 수 있어요)
const TH_SLOT_HOUR = { am: 8, noon: 12, pm: 14, eve: 19 };
const slotPassed = (slot) => kstHour() >= (TH_SLOT_HOUR[slot] ?? 12) + 1;

async function decide(id, action, headers) {
  const { data, sha } = await loadStore();
  const it = (data.items || []).find((x) => x.id === id);
  if (!it) throw fail(404, "그 초안을 찾지 못했어요.");
  if (it.status === "posted") throw fail(409, "이미 올린 글이에요.");
  if (action === "skip") {
    it.status = "skipped";
    await saveStore(data, sha, `쓰레드 ${id} 건너뛰기`);
    return { status: it.status };
  }
  const text = textFrom(headers, TH_MAX);
  if (blank(text)) throw fail(400, "빈칸([ ]이나 어제 칸)을 채워야 올릴 수 있어요.");
  await approveOne(it, text, headers["x-sns-now"] === "1");
  await saveStore(data, sha, `쓰레드 ${id} ${it.status === "posted" ? "게시" : "승인"}`);
  return { status: it.status, url: it.url || "" };
}
// 승인 = 그 글의 시간대에 자동으로 올라가게 예약. '지금 올리기'를 눌렀거나, 오늘 그 시간대가 이미 지났으면 바로 올려요
async function approveOne(it, text, now) {
  it.final = text;
  it.approvedAt = new Date().toISOString();
  if (now || (it.date <= kstDate() && slotPassed(it.slot))) {
    const r = await postText(text, it.image, it.topic);
    Object.assign(it, { status: "posted", postedAt: new Date().toISOString(), url: r.url, postId: r.id });
    delete it.error;
  } else {
    it.status = "approved";
  }
}
// 하루 한 번 컨펌: 오늘(과 내일) 글을 한 번에 승인 → 각 시간대에 알아서 올라가요
// x-sns-day = encodeURIComponent(JSON {id: 버전번호(0~) 또는 고친 글})
async function approveDay(headers) {
  let pick;
  try {
    pick = JSON.parse(decodeURIComponent(headers["x-sns-day"] || ""));
  } catch {
    throw fail(400, "승인할 글 목록을 읽지 못했어요.");
  }
  const { data, sha } = await loadStore();
  const out = { approved: [], posted: [], failed: [] };
  for (const [id, v] of Object.entries(pick || {})) {
    const it = (data.items || []).find((x) => x.id === id);
    if (!it || it.status === "posted" || it.status === "skipped") continue;
    const text = typeof v === "number" ? [it.text, ...(it.alts || [])][v] : String(v || "");
    if (!text || blank(text) || [...text].length > TH_MAX) {
      out.failed.push(`${id}: 빈칸이 있거나 너무 길어요`);
      continue;
    }
    try {
      await approveOne(it, text, false);
      out[it.status === "posted" ? "posted" : "approved"].push(id);
    } catch (e) {
      it.error = e.message;
      out.failed.push(`${id}: ${e.message}`);
    }
  }
  if (out.approved.length || out.posted.length) await saveStore(data, sha, `쓰레드 하루 승인 ${[...out.posted, ...out.approved].join(", ")}`);
  return out;
}

// ── 자동 운영 (Vercel Cron) ──────────────────────────────────────────
// 노아 님이 승인하지 않아도 정해진 시간에 올라가요. 판독기에서 '건너뛰기'를 누른 것만 빠져요.
//  · cron/morning (매일 08:30 KST): 아침 쓰레드 글 게시 + 인스타 카드뉴스·릴스 컨테이너 만들기(인스타가 처리할 시간 주기)
//  · cron/threads (매일 12:30 KST): 점심 쓰레드 카드 게시 + 아침에 만든 인스타 컨테이너 게시
//  · cron/youtube (매일 07:00 KST): 대기열의 다음 영상 1개를 유튜브에 예약 업로드
// 인스타 진행 상태는 threads 브랜치 auto.json 에 기록해요 (배포가 꺼진 브랜치라 기록할 때마다 앱이 다시 배포되지 않아요)
const blank = (t) => /\{어제\}|\[[^\]]*\]/.test(String(t || ""));
const AUTO = "auto.json";
const cleanTitle = (t) => String(t || "").replace(/\s*#shorts\b/gi, "").replace(/\s*\|\s*\d+월 \d+일.*$/, "").trim();
function reelCaption(it) {
  const skip = /^(shorts|쇼츠|배당셰프)$/i;
  const tags = ["배당셰프", ...(it.tags || []).filter((t) => !skip.test(t))].slice(0, 12).map((t) => "#" + t.replace(/\s+/g, ""));
  const body = String(it.description || "").split("\n").filter((l) => l.trim() && !/^출처|투자 권유|^https?:|본편|youtu/.test(l)).slice(0, 3).join("\n");
  return [cleanTitle(it.title), "", body, "", "더 긴 이야기는 유튜브 '배당셰프'에서 볼 수 있어요.", "※ 투자 권유가 아니에요.", "", tags.join(" ")].join("\n").slice(0, IG_MAX);
}
function checkCron(headers) {
  const secret = clean(process.env.CRON_SECRET);
  if (!secret || headers.authorization !== `Bearer ${secret}`) throw fail(401, "허용되지 않은 요청이에요.");
}
// 쓰레드: slots 중 오늘(또는 지난) 글을 올려요. 승인한 글은 고친 글(final)로, 승인 안 한 글은 버전 1로
async function autoThreads(slots, max) {
  const { data, sha } = await loadStore();
  const due = (data.items || [])
    .filter((x) => slots.includes(x.slot) && x.date <= kstDate() && x.date >= kstDate(Date.now() - 2 * 86400e3))
    .filter((x) => x.status === "approved" || ((x.status || "draft") === "draft" && !blank(x.text)))
    // 오늘 글 먼저(밀린 지난 초안이 오늘 글 자리를 먹지 않게), 같은 날은 목록 순서대로
    .map((x, i) => [x, i]).sort((a, b) => b[0].date.localeCompare(a[0].date) || a[1] - b[1]).map(([x]) => x)
    .slice(0, max);
  const done = [];
  for (const it of due) {
    try {
      const text = it.status === "approved" ? it.final : it.text;
      const r = await postText(text, it.image, it.topic);
      Object.assign(it, { status: "posted", postedAt: new Date().toISOString(), url: r.url, postId: r.id, auto: it.status !== "approved" });
      done.push(it.id);
    } catch (e) {
      it.error = e.message;
    }
  }
  if (due.length) await saveStore(data, sha, `쓰레드 자동 게시 ${done.join(", ") || "실패"}`);
  return { posted: done, tried: due.length };
}
// 인스타 다음 순서: 카드뉴스는 목록 순서대로, 릴스는 유튜브에 이미 공개된 쇼츠 중 최신
async function nextReel(state) {
  const yt = require("./youtube.js");
  let pub = new Set();
  try {
    pub = new Set((await yt.uploads()).videos.filter((v) => v.privacy === "public").map((v) => cleanTitle(v.title)));
  } catch {
    return null;
  }
  // 릴스는 최신 것만: 공개된 지 2일 안 된 쇼츠만 (밀린 옛날 쇼츠는 릴스로 안 올려요 — 노아 님 결정: 릴스도 시의성)
  const fresh = (x) => Date.now() - new Date(x.publishAt).getTime() < 2 * 86400e3;
  return queue().items
    .filter((x) => x.kind !== "long" && x.video && !x.draft && fresh(x) && pub.has(cleanTitle(x.title)) && !state.reels[x.id])
    // 이슈 쇼츠(issue: true)가 있으면 먼저 — 시의성이 있어서 늦게 올리면 의미가 줄어요
    .sort((a, b) => Boolean(b.issue) - Boolean(a.issue) || String(b.publishAt).localeCompare(String(a.publishAt)))[0] || null;
}
// 인스타 게시 시간대: 하루 여러 번 크론(12:30·18:30·21:30 KST)이 돌고, 항목마다 정해 둔 시간대가 되면 올려요.
// 시간대는 playbook.json best_times.insta_cards / insta_reels (주간 분석이 성과·팔로워 접속 시간으로 고쳐요)를 따르고, 없으면 기본값
const IG_SLOTS = ["12:30", "18:30", "21:30"];
const IG_DEFAULT = { cards: "12:30", reels: "21:30" };
async function igSlot(kind) {
  const pb = (await loadStore("playbook.json").catch(() => ({ data: {} }))).data || {};
  const want = (pb.best_times || {})[kind === "cards" ? "insta_cards" : "insta_reels"];
  const t = [].concat(want || []).find((x) => IG_SLOTS.includes(x));
  return t || IG_DEFAULT[kind];
}
const kstHour = (ms = Date.now()) => new Date(ms + 9 * 3600e3).getUTCHours();
async function autoInstaStart() {
  igRecentCache = null;
  const c = cfg().ig;
  if (!c.token || !c.user) return { skipped: "인스타 키 없음" };
  const { data: st, sha } = await loadStore(AUTO);
  st.cards = st.cards || {};
  st.reels = st.reels || {};
  const out = {};
  // 실패한 카드뉴스는 다음 날 다시 시도해요(최대 3번) — 처음 올리는 것보다 밀린 것을 먼저
  const retryable = (v) => v && v.status === "error" && (v.tries || 1) < 3 && kstDate(new Date(v.at || 0).getTime()) !== kstDate();
  let card = null;
  for (const x of instaItems().filter((x) => x.kind !== "reel" && (!st.cards[x.id] || retryable(st.cards[x.id])))) {
    // 다시 시도하기 전에 인스타에 이미 올라가 있는지 확인 (실패로 기록됐지만 실제로는 올라간 경우가 있어요)
    const already = await igFindPosted(x.caption);
    if (already) {
      st.cards[x.id] = { ...(st.cards[x.id] || {}), status: "posted", ...already };
      delete st.cards[x.id].error;
      out.fixed = [...(out.fixed || []), x.id];
      continue;
    }
    card = x;
    break;
  }
  if (card) {
    try {
      const { container } = await instaStart(card.id);
      const tries = (st.cards[card.id]?.tries || (st.cards[card.id] ? 1 : 0)) + 1;
      st.cards[card.id] = { status: "pending", container, slot: await igSlot("cards"), at: new Date().toISOString(), tries };
      out.card = card.id;
    } catch (e) {
      const tries = (st.cards[card.id]?.tries || (st.cards[card.id] ? 1 : 0)) + 1;
      st.cards[card.id] = { status: "error", error: e.message, at: new Date().toISOString(), tries };
    }
  }
  const reel = null; // 릴스는 autoReels()가 쇼츠 공개 시각에 맞춰 따로 준비해요
  if (card || reel || out.fixed) await saveStore(st, sha, `인스타 자동 준비 ${[out.card, out.reel].filter(Boolean).join(", ") || "실패"}${out.fixed ? ` · 이미 게시됨 확인 ${out.fixed.join(", ")}` : ""}`, AUTO);
  return out;
}
// 릴스 = 유튜브 쇼츠와 같은 순서·같은 시각 (노아 님 결정 2026-12-07)
// 공개 4시간 전부터 그 쇼츠의 릴스를 준비해 두고, 공개 시각(시 단위)이 되면 autoInstaPublish 가 게시해요.
// 공개 시각이 이미 지난 것(24시간 안)은 다음 실행 때 바로 올려요. 그보다 오래된 쇼츠는 릴스로 안 올려요.
const kstHM = (t) => new Date(new Date(t).getTime() + 9 * 3600e3).toISOString().slice(11, 16);
async function autoReels() {
  const c = cfg().ig;
  if (!c.token || !c.user) return { skipped: "인스타 키 없음" };
  igRecentCache = null;
  const { data: st, sha } = await loadStore(AUTO);
  st.reels = st.reels || {};
  const now = Date.now();
  const due = queue().items
    .filter((x) => x.kind !== "long" && x.video && !x.draft && x.publishAt && !st.reels[x.id])
    .filter((x) => {
      const t = new Date(x.publishAt).getTime();
      return t - now < 4 * 3600e3 && now - t < 24 * 3600e3;
    })
    .sort((a, b) => String(a.publishAt).localeCompare(String(b.publishAt)));
  const out = [];
  for (const it of due.slice(0, 2)) {
    const cap = reelCaption(it);
    const already = await igFindPosted(cap);
    if (already) {
      st.reels[it.id] = { status: "posted", ...already };
      out.push(`${it.id}(이미 게시)`);
      continue;
    }
    try {
      const { container } = await igStart(it.id, { "x-sns-text": encodeURIComponent(cap) });
      const past = new Date(it.publishAt).getTime() <= now;
      st.reels[it.id] = { status: "pending", container, slot: past ? null : kstHM(it.publishAt), publishAt: it.publishAt, at: new Date().toISOString() };
      out.push(it.id);
    } catch (e) {
      st.reels[it.id] = { status: "error", error: e.message, at: new Date().toISOString() };
      out.push(`${it.id}(실패)`);
    }
  }
  if (out.length) await saveStore(st, sha, `인스타 릴스 준비 ${out.join(", ")}`, AUTO);
  return { reels: out };
}
async function autoInstaPublish() {
  igRecentCache = null;
  const { data: st, sha } = await loadStore(AUTO);
  const out = [];
  let changed = false;
  for (const kind of ["cards", "reels"]) {
    for (const [id, v] of Object.entries(st[kind] || {})) {
      if (v.status !== "pending") continue;
      // 정해 둔 시간대 전이면 기다려요 (크론은 그 시간 안에서 조금 늦게 돌 수 있어서 '시'로 비교)
      // 전날 준비한 게 남아 있으면(크론이 빠진 날) 컨테이너가 24시간 뒤 만료되니 시간대와 상관없이 올려요
      const prepDay = v.at ? kstDate(new Date(v.at).getTime()) : kstDate();
      if (v.slot && prepDay === kstDate() && kstHour() < Number(v.slot.slice(0, 2))) continue;
      changed = true;
      const cap = await capOf(kind, id);
      try {
        // 이미 올라가 있으면(지난번에 게시는 됐는데 오류로 기록된 경우) 다시 올리지 않고 '게시됨'으로
        const already = await igFindPosted(cap);
        if (already) {
          Object.assign(v, { status: "posted", ...already });
          delete v.error;
          continue;
        }
        const c = await igCheck(v.container);
        if (c.state === "FINISHED") {
          const r = await igPublish(v.container);
          Object.assign(v, { status: "posted", url: r.url, mediaId: r.id, postedAt: new Date().toISOString() });
          delete v.error;
          out.push(id);
        } else if (c.state === "PUBLISHED") Object.assign(v, { status: "posted", postedAt: new Date().toISOString() });
        else if (c.state === "ERROR" || c.state === "EXPIRED") Object.assign(v, { status: "error", error: c.detail || c.state });
      } catch (e) {
        igRecentCache = null;
        const already = await igFindPosted(cap).catch(() => null);
        if (already) Object.assign(v, { status: "posted", ...already });
        else v.error = e.message;
      }
    }
  }
  if (changed) await saveStore(st, sha, `인스타 자동 게시 ${out.join(", ") || "대기"}`, AUTO);
  return { posted: out };
}
async function instaSkip(key) {
  const [kind, id] = key.split(":");
  if (!["cards", "reels"].includes(kind)) throw fail(400, "건너뛸 항목이 이상해요.");
  const { data: st, sha } = await loadStore(AUTO);
  st[kind] = st[kind] || {};
  if (st[kind][id]?.status === "posted") throw fail(409, "이미 올린 거예요.");
  st[kind][id] = { status: "skipped", at: new Date().toISOString() };
  await saveStore(st, sha, `인스타 건너뛰기 ${key}`, AUTO);
  return { ok: true };
}

// 성과 수집 (매주 일요일 20:00 KST, cron/metrics): threads 브랜치 metrics.json 에 저장 →
// 주간 예약 작업이 읽고 분석해서 playbook.json(잘된 주제·첫 문장·시간)을 고쳐요 → 다음 생산이 플레이북을 따라요 (선순환)
const num = (x) => Number(x?.total_value?.value ?? x?.values?.[0]?.value ?? 0);
async function pool(list, n, fn) {
  const out = [];
  for (let i = 0; i < list.length; i += n) out.push(...(await Promise.all(list.slice(i, i + n).map((x) => fn(x).catch(() => null)))));
  return out.filter(Boolean);
}
async function autoMetrics() {
  const t0 = new Date().toISOString();
  const res = { at: t0, threads: [], insta: [], youtube: [], errors: [] };
  // 쓰레드: 최근 30일 내가 올린 글
  try {
    const { data } = await loadStore();
    const posted = (data.items || []).filter((x) => x.status === "posted" && x.postId && x.date >= kstDate(Date.now() - 30 * 86400e3));
    res.threads = await pool(posted, 5, async (x) => {
      const j = await th(`/${x.postId}/insights`, { metric: "views,likes,replies,reposts,quotes,shares" }, "GET");
      const m = Object.fromEntries((j.data || []).map((d) => [d.name, num(d)]));
      return { id: x.id, date: x.date, slot: x.slot, topic: x.topic || "", series: x.series || "", auto: Boolean(x.auto), hook: String(x.final || x.text).split("\n")[0], ...m };
    });
  } catch (e) {
    res.errors.push(`쓰레드: ${e.message}`);
  }
  // 인스타: 최근 게시물 25개
  try {
    const c = cfg().ig;
    if (c.token && c.user) {
      const list = await ig(`/${c.user}/media`, { fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count", limit: "25" }, "GET");
      res.insta = await pool(list.data || [], 5, async (m) => {
        const reel = m.media_product_type === "REELS";
        const metric = reel ? "views,reach,saved,shares,total_interactions" : "reach,saved,shares,total_interactions";
        const j = await ig(`/${m.id}/insights`, { metric }, "GET").catch(() => ({ data: [] }));
        const k = Object.fromEntries((j.data || []).map((d) => [d.name, num(d)]));
        return { id: m.id, type: reel ? "reel" : m.media_type, at: m.timestamp, url: m.permalink, hook: String(m.caption || "").split("\n")[0].slice(0, 80), likes: m.like_count || 0, comments: m.comments_count || 0, ...k };
      });
    }
  } catch (e) {
    res.errors.push(`인스타: ${e.message}`);
  }
  // 인스타 팔로워 접속 시간대 (게시 시간대 고르는 근거, 시간은 메타 기준 태평양 시간이라 +17시간이 한국 시간)
  try {
    const c = cfg().ig;
    if (c.token && c.user) {
      const j = await ig(`/${c.user}/insights`, { metric: "online_followers", period: "lifetime" }, "GET");
      res.instaOnline = { tz: "America/Los_Angeles", hours: j.data?.[0]?.values?.slice(-1)[0]?.value || {} };
    }
  } catch (e) {
    res.errors.push(`인스타 접속 시간: ${e.message}`);
  }
  // 유튜브
  try {
    res.youtube = await require("./youtube.js").stats();
  } catch (e) {
    res.errors.push(`유튜브: ${e.message}`);
  }
  const { data: old, sha } = await loadStore("metrics.json");
  const hist = (old.history || []).concat({ at: t0, threads: res.threads.length, insta: res.insta.length, youtube: res.youtube.length }).slice(-52);
  await saveStore({ ...res, history: hist }, sha, `성과 수집 ${kstDate()}`, "metrics.json");
  return { threads: res.threads.length, insta: res.insta.length, youtube: res.youtube.length, errors: res.errors };
}

// ── 먼저 다가가기 (매일 아침 목록) ──
// 좋아요·댓글은 노아 님이 직접 눌러요(자동 좋아요는 플랫폼이 계정을 제한해서 안 해요). 서버는 '누구에게 갈지' 목록만 만들어요:
// ① 내 쓰레드 글에 달린 답글 ② 내 인스타 게시물 댓글 ③ 쓰레드 키워드 검색(최근 글). threads 브랜치 reach.json 에 하루 한 번 저장,
// 댓글 초안(drafts)은 아침 예약 작업이 같은 파일에 채워요
const REACH = "reach.json";
const REACH_Q = ["배당주", "재테크", "미국주식", "SCHD", "직장인 부업"];
const reachLinks = () => [
  ...REACH_Q.map((q) => ({ pl: "threads", q, url: `https://www.threads.com/search?q=${encodeURIComponent(q)}&serp_type=default&filter=recent` })),
  ...REACH_Q.map((q) => ({ pl: "insta", q, url: `https://www.instagram.com/explore/tags/${encodeURIComponent(q.replace(/\s+/g, ""))}/` })),
];
const short = (t) => String(t || "").replace(/\s+/g, " ").trim().slice(0, 220);
async function reachBuild(old = {}) {
  const out = { date: kstDate(), at: new Date().toISOString(), items: [], errors: [], links: reachLinks(), drafts: old.date === kstDate() ? old.drafts || {} : {}, sent: old.date === kstDate() ? old.sent || {} : {} };
  const seen = new Set();
  let me = "";
  const add = (x) => {
    const k = `${x.pl}:${x.id}`;
    if (!x.id || seen.has(k) || (me && x.user === me)) return;
    seen.add(k);
    out.items.push(x);
  };
  if (cfg().th.token) {
    me = (await th("/me", { fields: "username" }, "GET").catch(() => ({}))).username || "";
    // ① 내 글 답글 (최근 3일, 최대 6개 글)
    try {
      const { data } = await loadStore();
      const mine = (data.items || []).filter((x) => x.status === "posted" && x.postId && x.date >= kstDate(Date.now() - 3 * 86400e3)).slice(-6);
      for (const p of mine) {
        const j = await th(`/${p.postId}/replies`, { fields: "id,text,username,permalink,timestamp" }, "GET");
        (j.data || []).forEach((r) => add({ kind: "reply", pl: "threads", id: r.id, user: r.username, text: short(r.text), url: r.permalink, at: r.timestamp, on: p.id }));
      }
    } catch (e) {
      out.errors.push(`쓰레드 내 글 답글: ${e.message}`);
    }
  }
  // ② 인스타 내 게시물 댓글 (최근 6개)
  try {
    const c = cfg().ig;
    if (c.token && c.user) {
      const list = await ig(`/${c.user}/media`, { fields: "id,permalink", limit: "6" }, "GET");
      for (const m of list.data || []) {
        const j = await ig(`/${m.id}/comments`, { fields: "id,text,username,timestamp" }, "GET");
        (j.data || []).filter((r) => Date.now() - new Date(r.timestamp) < 7 * 86400e3).forEach((r) => add({ kind: "comment", pl: "insta", id: r.id, user: r.username, text: short(r.text), url: m.permalink, at: r.timestamp }));
      }
    }
  } catch (e) {
    out.errors.push(`인스타 댓글: ${e.message}`);
  }
  // ③ 쓰레드 키워드 검색 (48시간 안 글, 링크·광고 글 빼고 키워드당 3개)
  if (cfg().th.token) {
    for (const q of REACH_Q) {
      try {
        const j = await th("/keyword_search", { q, search_type: "RECENT", fields: "id,text,permalink,timestamp,username" }, "GET");
        (j.data || [])
          .filter((r) => r.permalink && Date.now() - new Date(r.timestamp) < 48 * 3600e3 && String(r.text || "").length > 20 && !/https?:|협찬|광고|오픈채팅|리딩방/.test(r.text))
          .slice(0, 3)
          .forEach((r) => add({ kind: "search", pl: "threads", q, id: r.id, user: r.username, text: short(r.text), url: r.permalink, at: r.timestamp }));
      } catch (e) {
        out.errors.push(`쓰레드 검색(${q}): ${e.message}`);
        break; // 권한이 없으면 키워드마다 같은 오류라 한 번만
      }
    }
  }
  // 내 글에 온 사람 먼저, 그다음 검색 글 — 하루 12명까지
  out.items = out.items.filter((x) => x.kind !== "search").concat(out.items.filter((x) => x.kind === "search")).slice(0, 12);
  return out;
}
// 댓글 보내기: 노아 님이 앱에서 누른 것만 (초안은 reach.json drafts). 쓰레드는 그 글에 답글, 인스타는 내 게시물 댓글에 답글.
// 좋아요는 공식 API가 없어서 직접 눌러요
async function reachSend(key, headers = {}) {
  const { data: r, sha } = await loadStore(REACH);
  const x = (r.items || []).find((i) => `${i.pl}:${i.id}` === key);
  if (!x) throw fail(404, "목록에 없는 글이에요. 새로고침해 주세요.");
  r.sent = r.sent || {};
  if (r.sent[key]) return { ok: true, already: true, ...r.sent[key] };
  const edited = headers["x-sns-text"] ? decodeURIComponent(headers["x-sns-text"]) : "";
  const text = String(edited || (r.drafts || {})[key] || "").trim();
  if (!text) throw fail(400, "보낼 댓글 초안이 없어요.");
  if (/https?:|#/.test(text)) throw fail(400, "링크·해시태그가 든 댓글은 보내지 않아요.");
  let res;
  if (x.pl === "threads") {
    const { id: container } = await th(`/${cfg().th.user}/threads`, { media_type: "TEXT", text: text.slice(0, 500), reply_to_id: x.id });
    let last;
    for (let i = 0; i < 5 && !res; i++) {
      try {
        const j = await th(`/${cfg().th.user}/threads_publish`, { creation_id: container });
        const p = await th(`/${j.id}`, { fields: "permalink" }, "GET").catch(() => ({}));
        res = { id: j.id, url: p.permalink || "" };
      } catch (e) {
        last = e;
        await sleep(2500);
      }
    }
    if (!res) throw last;
  } else {
    const j = await ig(`/${x.id}/replies`, { message: text.slice(0, 300) });
    res = { id: j.id, url: x.url };
  }
  const fresh = await loadStore(REACH);
  fresh.data.sent = { ...(fresh.data.sent || {}), [key]: { ...res, text, at: new Date().toISOString() } };
  await saveStore(fresh.data, fresh.sha, `먼저 다가가기 댓글 ${key}`, REACH).catch(() => {});
  return { ok: true, ...res };
}
async function reachGet(force) {
  const { data: old, sha } = await loadStore(REACH).catch(() => ({ data: {}, sha: null }));
  if (!force && old.date === kstDate()) return old;
  const fresh = await reachBuild(old);
  await saveStore(fresh, sha, `먼저 다가가기 ${fresh.date} (${fresh.items.length}명)`, REACH).catch(() => {});
  return fresh;
}

async function handleCron(headers, which = "threads") {
  checkCron(headers);
  const out = {};
  const safe = async (k, fn) => {
    try {
      out[k] = await fn();
    } catch (e) {
      out[k] = { error: e.message };
    }
  };
  if (which === "morning") {
    await safe("threads", () => autoThreads(["am"], 1));
    await safe("insta", autoInstaStart);
    await safe("reels", autoReels);
  } else if (which === "threads-eve") {
    await safe("threads", () => autoThreads(["eve"], 1));
  } else if (which === "threads-pm") {
    await safe("threads", () => autoThreads(["pm"], 1));
    await safe("reels", autoReels);
  } else if (which === "insta") {
    await safe("reels", autoReels);
    await safe("insta", autoInstaPublish);
  } else if (which === "metrics") {
    await safe("metrics", autoMetrics);
  } else if (which === "youtube2") {
    // 아침에 만든 이슈 쇼츠를 낮 12시 공개 전에 올리는 두 번째 업로드 + 낮 12시 릴스 준비
    await safe("youtube", () => require("./youtube.js").autoUpload());
    await safe("reels", autoReels);
  } else if (which === "youtube") {
    await safe("youtube", () => require("./youtube.js").autoUpload());
    await safe("reach", async () => (await reachGet()).items.length);
  } else {
    await safe("threads", () => autoThreads(["noon"], 2));
    await safe("reels", autoReels);
    await safe("insta", autoInstaPublish);
  }
  return out;
}

// 연결 상태: 토큰이 살아 있는지 계정 이름을 한 번 불러서 확인해요
async function status() {
  const c = cfg();
  const out = { reels: { ready: Boolean(c.ig.token && c.ig.user) }, threads: { ready: Boolean(c.th.token) } };
  const probe = async (key, fn) => {
    if (!out[key].ready) return;
    try {
      out[key].username = (await fn()).username || "";
    } catch (e) {
      out[key].error = e.message;
    }
  };
  await Promise.all([
    probe("reels", () => ig(`/${c.ig.user}`, { fields: "username" }, "GET")),
    probe("threads", () => th(`/${c.th.user}`, { fields: "username" }, "GET")),
  ]);
  return out;
}

// path 예: "sns/status", "sns/reels/start/56-1", "sns/reels/check/1789…", "sns/threads/publish/1789…"
// ── 오늘 (하루 요약 + 체크리스트) ──
// 자동으로 된 것(쓰레드·유튜브·릴스·카드뉴스·틱톡)과 노아 님이 직접 할 일(쓰레드 승인·먼저 다가가기·네이버 클립·유튜브 앱 할 일)을
// 한 화면에 모아요. 직접 한 일의 체크는 auto.json 의 manual[날짜] 에 저장해요(휴대폰·PC 어디서 봐도 같게).
const TH_TIME = { am: "08:30", noon: "12:30", pm: "14:30", eve: "19:30" };
const TH_NAME = { am: "아침 시황", noon: "점심", pm: "오후", eve: "퇴근길" };
const firstLine = (t) => String(t || "").split("\n").find((l) => l.trim())?.trim() || "";
const cleanT = (t) => String(t || "").replace(/\s*#shorts\b/gi, "").replace(/\s*\|\s*\d+월 \d+일.*$/, "").trim();
function clipCaption(it) {
  let set = {};
  try {
    set = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../public/clip-tags.json"), "utf8"));
  } catch {}
  const body = String(it.description || "").split("\n").filter((l) => l.trim() && !/^출처|투자 권유|^https?:|본편|youtu/.test(l)).slice(0, 3);
  const month = set.month === kstDate().slice(0, 7) && set.monthTag ? [set.monthTag] : [];
  const bonus = (set.bonus?.tags || []).slice(0, 2).map((x) => x.tag);
  const own = ["배당셰프", ...(it.tags || []).filter((t) => !/^(shorts|쇼츠|배당셰프)$/i.test(t))].slice(0, 5);
  const tags = [...month, ...bonus, ...own].map((t) => "#" + String(t).replace(/^#/, "").replace(/\s+/g, "")).filter((x, i, a) => a.indexOf(x) === i);
  return [cleanT(it.title), "", ...body, "", "※ 투자 권유가 아니에요.", "", tags.join(" ")].join("\n");
}
async function today() {
  const d = kstDate(), now = Date.now();
  const [th, au, re] = await Promise.all([
    loadStore().catch(() => ({ data: { items: [] } })),
    loadStore(AUTO).catch(() => ({ data: {} })),
    loadStore(REACH).catch(() => ({ data: {} })),
  ]);
  const st = au.data, man = (st.manual || {})[d] || {};
  let yt = null, ytErr = "";
  try {
    yt = await require("./youtube.js").status();
  } catch (e) {
    ytErr = e.message || "유튜브 상태를 읽지 못했어요";
  }
  const items = (yt?.items || queue().items).filter((x) => !x.draft);
  const dayOf = (t) => (t ? kstDate(new Date(t).getTime()) : "");
  const rows = [];
  const add = (time, pf, name, state, note = "", url = "") => rows.push({ time, pf, name, state, note, url });

  // 유튜브 + 릴스 (오늘 공개)
  for (const it of items.filter((x) => dayOf(x.publishAt) === d).sort((a, b) => String(a.publishAt).localeCompare(String(b.publishAt)))) {
    const t = kstHM(it.publishAt), past = new Date(it.publishAt).getTime() <= now, v = it.done;
    const name = (it.kind === "long" ? `${it.ep}편 본편 · ` : it.issue ? "이슈 · " : "") + cleanT(it.title);
    if (!yt?.connected) add(t, "유튜브", name, "wait", "연결 확인 필요");
    else if (v?.privacy === "public") add(t, "유튜브", name, "done", "공개됨", `https://youtu.be/${v.id}`);
    else if (v) add(t, "유튜브", name, "wait", "예약됨");
    else add(t, "유튜브", name, past ? "fail" : "wait", past ? "업로드 안 됨" : "업로드 대기");
    if (it.kind !== "long" && it.video) {
      const r = (st.reels || {})[it.id];
      if (r?.status === "posted") add(r.postedAt ? kstHM(r.postedAt) : t, "릴스", cleanT(it.title), "done", dayOf(r.postedAt) && dayOf(r.postedAt) !== d ? `${dayOf(r.postedAt).slice(5)} 이미 게시` : "게시됨", r.url || "");
      else if (r?.status === "pending") add(t, "릴스", cleanT(it.title), "wait", "준비됨");
      else if (r?.status === "error") add(t, "릴스", cleanT(it.title), "fail", r.error || "실패");
      else if (r?.status === "skipped") add(t, "릴스", cleanT(it.title), "skip", "건너뜀");
      else add(t, "릴스", cleanT(it.title), "wait", past ? "곧 게시" : "예약");
    }
  }
  // 카드뉴스 (오늘 준비했거나 오늘 올린 것)
  const insta = instaItems();
  for (const [id, v] of Object.entries(st.cards || {})) {
    if (dayOf(v.at) !== d && dayOf(v.postedAt) !== d) continue;
    const title = insta.find((x) => x.id === id)?.title || id;
    const t = v.postedAt ? kstHM(v.postedAt) : v.slot || "12:30";
    if (v.status === "posted") add(t, "카드뉴스", title, "done", "게시됨", v.url || "");
    else if (v.status === "pending") add(t, "카드뉴스", title, "wait", "준비됨");
    else if (v.status === "error") add(t, "카드뉴스", title, "fail", v.error || "실패");
  }
  // 쓰레드
  for (const it of (th.data.items || []).filter((x) => x.date === d)) {
    const t = it.postedAt ? kstHM(it.postedAt) : TH_TIME[it.slot] || "12:30";
    const name = `${TH_NAME[it.slot] || it.slot} · ${firstLine(it.final || it.text)}`;
    if (it.status === "posted") add(t, "쓰레드", name, "done", "게시됨", it.url || "");
    else if (it.status === "skipped") add(t, "쓰레드", name, "skip", "건너뜀");
    else if (it.error) add(t, "쓰레드", name, "fail", it.error);
    else add(t, "쓰레드", name, "wait", it.status === "approved" ? "승인·예약" : "자동 예정");
  }
  // 틱톡 (예약 작업 기록)
  for (const [id, v] of Object.entries(st.cross?.tiktok || {})) {
    if (dayOf(v.at) !== d) continue;
    const it = items.find((x) => x.id === id);
    add(kstHM(v.at), "틱톡", cleanT(it?.title || id), v.status === "posted" ? "done" : "fail", v.status === "posted" ? "게시됨" : v.error || "실패", v.url || "");
  }
  rows.sort((a, b) => a.time.localeCompare(b.time));

  // 내가 할 일
  const todo = [];
  const thToday = (th.data.items || []).filter((x) => x.date === d);
  const thLeft = thToday.filter((x) => x.status === "draft").length;
  todo.push({ key: "threads", title: "쓰레드 오늘 글 승인", sub: thToday.length ? (thLeft ? `${thLeft}개 남음 · 안 눌러도 버전 1로 자동` : "모두 승인·게시됨") : "오늘 글이 아직 없어요", done: thToday.length > 0 && thLeft === 0, auto: true, link: "/threads.html" });
  const rk = (re.data.date === d ? re.data.items || [] : []).map((x) => `${x.pl}:${x.id}`);
  const rSent = rk.filter((k) => (re.data.sent || {})[k]).length;
  todo.push({ key: "reach-comment", title: "먼저 다가가기 · 댓글", sub: rk.length ? `${rSent} / ${rk.length}개 보냄` : "오늘 목록 없음", done: rk.length > 0 && rSent === rk.length, auto: true, link: "/threads.html#reach" });
  todo.push({ key: "reach-like", title: "먼저 다가가기 · 좋아요", sub: rk.length ? `${rk.length}명 · 다 눌렀으면 체크` : "오늘 목록 없음", done: Boolean(man["reach-like"]), check: true, link: "/threads.html#reach" });
  // 유튜브 앱에서 할 일: 오늘 공개된 영상 고정 댓글
  for (const it of items.filter((x) => dayOf(x.publishAt) === d && x.pinned)) {
    const key = `pin:${it.id}`;
    todo.push({ key, title: `고정 댓글 · ${cleanT(it.title).slice(0, 24)}`, sub: "유튜브 앱에서 댓글 달고 고정", copy: it.pinned, done: Boolean(man[key]), check: true, url: it.done?.id ? `https://youtu.be/${it.done.id}` : "" });
  }
  // 네이버 클립: 하루 1개만 (노아 님 결정 2026-12-07 — 자동 업로드 불가라 직접 올림)
  // 오늘 이미 올렸으면 그걸 '완료'로, 아니면 최근 3일 공개된 쇼츠 중 아직 안 올린 가장 최신 1개
  const clipped = st.cross?.clip || {};
  const recent = items
    .filter((x) => x.kind !== "long" && x.video && x.publishAt && new Date(x.publishAt).getTime() <= now && now - new Date(x.publishAt).getTime() < 3 * 86400e3)
    .sort((a, b) => String(b.publishAt).localeCompare(String(a.publishAt)));
  const doneToday = items.find((x) => clipped[x.id]?.status === "posted" && dayOf(clipped[x.id].at) === d);
  const pick = doneToday || recent.find((x) => !clipped[x.id]);
  if (pick) {
    const c = clipped[pick.id];
    todo.push({ key: `clip:${pick.id}`, title: `네이버 클립 · ${cleanT(pick.title).slice(0, 28)}`, sub: c?.status === "posted" ? (c.url ? "오늘 올림 · 링크 확인됨" : "오늘 올림") : "영상 받기 → 캡션 복사 → 클립 앱에 올리고 체크 (하루 1개)", done: c?.status === "posted", check: true, clip: true, video: media(pick.video), copy: clipCaption(pick), url: c?.url || "" });
  }
  const tally = { done: rows.filter((r) => r.state === "done").length, wait: rows.filter((r) => r.state === "wait").length, fail: rows.filter((r) => r.state === "fail").length };
  // 유튜브: connected | expired(연결 키 만료 — 다시 연결 필요) | error(일시 오류) | none(키 없음)
  const ytState = yt?.connected ? "connected" : yt?.expired ? "expired" : ytErr ? "error" : "none";
  if (ytState === "expired") todo.unshift({ key: "yt-reconnect", title: "유튜브 다시 연결", sub: "연결 키가 만료돼서 예약 업로드가 멈췄어요", done: false, auto: true, link: "/upload.html#connectCard" });
  return { date: d, ytConnected: Boolean(yt?.connected), ytState, ytErr, rows, todo, tally, todoLeft: todo.filter((x) => !x.done).length };
}
// 내가 한 일 체크: key = reach-like | pin:<id> | clip:<id>. x-sns-url(선택)에 올린 링크, x-sns-undo=1 이면 체크 해제
async function todayCheck(key, headers) {
  const { data: st, sha } = await loadStore(AUTO);
  const d = kstDate(), undo = headers["x-sns-undo"] === "1";
  const url = decodeURIComponent(headers["x-sns-url"] || "").trim();
  if (url && !/^https:\/\/([\w-]+\.)*(naver\.com|naver\.me|youtube\.com|youtu\.be|instagram\.com|threads\.(net|com)|tiktok\.com)\//.test(url)) throw fail(400, "올린 곳의 링크(네이버 클립·유튜브 등)만 붙여 넣을 수 있어요.");
  if (key.startsWith("clip:")) {
    const id = key.slice(5);
    st.cross = st.cross || {};
    st.cross.clip = st.cross.clip || {};
    if (undo) delete st.cross.clip[id];
    else st.cross.clip[id] = { status: "posted", url, at: new Date().toISOString(), by: "me" };
  } else {
    st.manual = st.manual || {};
    st.manual[d] = st.manual[d] || {};
    if (undo) delete st.manual[d][key];
    else st.manual[d][key] = { at: new Date().toISOString(), ...(url ? { url } : {}) };
    // 14일 지난 체크 기록은 정리
    for (const k of Object.keys(st.manual)) if (k < kstDate(Date.now() - 14 * 86400e3)) delete st.manual[k];
  }
  await saveStore(st, sha, `오늘 체크 ${undo ? "해제" : ""} ${key}`, AUTO);
  return { ok: true };
}

async function handleSns(path, headers) {
  if (path === "sns/status") return status();
  if (path === "sns/today") return today();
  const tc = path.match(/^sns\/today\/check\/((?:reach-like|pin:[\w-]{1,40}|clip:[\w-]{1,40}))$/);
  if (tc) return todayCheck(tc[1], headers);
  if (path === "sns/threads/drafts") return drafts();
  if (path === "sns/reach") return reachGet(false);
  if (path === "sns/reach/refresh") return reachGet(true);
  const rs = path.match(/^sns\/reach\/send\/((?:threads|insta):[\w-]{1,60})$/);
  if (rs) return reachSend(rs[1], headers);
  if (path === "sns/insta/items") return { ...instaList(), auto: (await loadStore(AUTO).catch(() => ({ data: {} }))).data };
  const k = path.match(/^sns\/insta\/skip\/((?:cards|reels):[\w-]{1,40})$/);
  if (k) return instaSkip(k[1]);
  const g = path.match(/^sns\/insta\/(start|check|publish)\/([\w-]{1,40})$/);
  if (g) return { start: instaStart, check: igCheck, publish: igPublish }[g[1]](g[2], headers);
  if (path === "sns/threads/approve-day") return approveDay(headers);
  const d = path.match(/^sns\/threads\/(approve|skip)\/([\w-]{1,40})$/);
  if (d) return decide(d[2], d[1], headers);
  const m = path.match(/^sns\/(reels|threads)\/(start|check|publish)\/([\w-]{1,30})$/);
  if (!m) return null;
  const [, pl, step, arg] = m;
  const fns = pl === "reels" ? { start: igStart, check: igCheck, publish: igPublish } : { start: thStart, check: thCheck, publish: thPublish };
  return fns[step](arg, headers);
}

module.exports = { handleSns, handleCron, loadStore, saveStore };
