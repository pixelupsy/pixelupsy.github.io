import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const analyticsPath = join(root, "analytics.json");
const channelId = "UCPMHyBaFhoj0py6ysgd3tpQ";
const channelUrl = "https://www.youtube.com/@Pixelupsy";
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const previous = JSON.parse(await readFile(analyticsPath, "utf8"));
const now = istNow();
const sources = previous.sources || seedSources(now);
if (process.env.DASHBOARD_TOUCH === "1") {
  sources.instagram.readAt = now;
  sources.facebook.readAt = now;
  sources.youtubeStudio.readAt = now;
  if (process.env.DASHBOARD_VIEWS48) sources.youtubeStudio.views48 = process.env.DASHBOARD_VIEWS48;
  if (process.env.DASHBOARD_SUBSCRIBERS) sources.youtubeStudio.subscribers = Number(process.env.DASHBOARD_SUBSCRIBERS);
}
const live = await fetchYouTube();
sources.youtube = {
  updatedAt: now,
  method: live.method,
  subscribers: live.subscribers,
  subscribersShown: live.subscribersShown,
  listed: live.items.length,
  shorts: live.items.filter((item) => item.kind === "Short").length,
  fullVideos: live.items.filter((item) => item.kind === "Video").length,
  views: live.items.reduce((sum, item) => sum + item.views, 0),
};
const next = build(previous, sources, live.items, now);
await writeFile(analyticsPath, JSON.stringify(next, null, 2) + "\n");
console.log(
  "Updated " +
    live.items.length +
    " YouTube videos, " +
    sources.youtube.views +
    " public views, via " +
    live.method +
    "."
);

function seedSources(checkedAt) {
  return {
    instagram: {
      readAt: checkedAt,
      method: "signed-in dashboard",
      followers: 1,
      following: 0,
      posts: 16,
      views30: 974,
      viewers30: 846,
      interactions30: 45,
      accountsEngaged: 33,
      profileVisits: 4,
      reelShare: "100%",
      nonFollowerViews: "100%",
      topViews: [195, 147, 145, 126, 117],
    },
    facebook: {
      readAt: "2026-12-13T20:10:00+05:30",
      method: "signed-in dashboard",
      followers: 0,
      following: 0,
      publishing30: 25,
      views30: 761,
      views3s: 119,
      views1m: 0,
      watch: "30 min 1 sec",
      visits: 3,
      engagement: 16,
      reactions: 4,
      comments: 11,
      shares: 0,
      nonFollowerViews: "100%",
      nonFollowerEngagement: "100%",
      reels: "98.3%",
      other: "1.6%",
      feed: "0.1%",
      posts: previous.facebookPosts || [],
    },
    youtubeStudio: {
      readAt: checkedAt,
      method: "YouTube Studio overview",
      views28: "1.0K",
      views28Range: "15 Nov 2026 – 12 Dec 2026",
      views48: "450",
      watch: "1.2 hours",
      monthlyAudience: "172",
      comments: 10,
      newViewers: "99%",
      casual: "0%",
      regular: "0%",
      suggested: "90%",
      browse: "10%",
      direct: "0%",
      topDemo: "Male, 25–34",
    },
  };
}

async function fetchYouTube() {
  const fromApi = await fetchYouTubeApi();
  if (fromApi) return fromApi;
  return fetchYouTubePages();
}

async function fetchYouTubeApi() {
  const key = process.env.YOUTUBE_API_KEY || "";
  if (!key) return null;
  try {
    const channel = await getJson(
      "https://www.googleapis.com/youtube/v3/channels?part=statistics,contentDetails&id=" +
        channelId +
        "&key=" +
        encodeURIComponent(key)
    );
    const row = channel.items && channel.items[0];
    if (!row) return null;
    const uploads = row.contentDetails.relatedPlaylists.uploads;
    const ids = [];
    let pageToken = "";
    do {
      const page = await getJson(
        "https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=" +
          encodeURIComponent(uploads) +
          "&key=" +
          encodeURIComponent(key) +
          (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "")
      );
      for (const item of page.items || []) ids.push(item.contentDetails.videoId);
      pageToken = page.nextPageToken || "";
    } while (pageToken);
    const items = [];
    for (let i = 0; i < ids.length; i += 50) {
      const chunk = ids.slice(i, i + 50);
      const videos = await getJson(
        "https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=" +
          chunk.join(",") +
          "&key=" +
          encodeURIComponent(key)
      );
      for (const video of videos.items || []) {
        const seconds = isoDurationSeconds(video.contentDetails.duration);
        items.push({
          videoId: video.id,
          title: video.snippet.title,
          kind: seconds > 0 && seconds <= 60 ? "Short" : "Video",
          views: Number(video.statistics.viewCount || 0),
          comments: video.statistics.commentCount != null ? Number(video.statistics.commentCount) : null,
        });
      }
    }
    items.sort(byViews);
    return {
      method: "YouTube Data API",
      subscribers: Number(row.statistics.subscriberCount || 0),
      subscribersShown: true,
      items,
    };
  } catch (error) {
    console.log("YouTube Data API was not used: " + error.message);
    return null;
  }
}

async function fetchYouTubePages() {
  const tabs = ["EgZzaG9ydHPyBgUKA5oBAA==", "EgZ2aWRlb3PyBgQKAjoA"];
  const byId = new Map();
  let subscribers = null;
  let subscribersShown = false;
  for (const params of tabs) {
    let data = await browse(params);
    for (let page = 0; page < 5 && data; page++) {
      const found = collect(data);
      if (found.subscribersShown) {
        subscribers = found.subscribers;
        subscribersShown = true;
      }
      for (const item of found.items) {
        const existing = byId.get(item.videoId);
        if (!existing || item.views > existing.views) byId.set(item.videoId, item);
      }
      if (!found.token) break;
      const more = await fetchContinuation(found.token);
      const before = byId.size;
      data = more;
      if (!data) break;
      const extra = collect(data);
      let added = 0;
      for (const item of extra.items) {
        if (!byId.has(item.videoId)) added++;
        const existing = byId.get(item.videoId);
        if (!existing || item.views > existing.views) byId.set(item.videoId, item);
      }
      if (added === 0 && byId.size === before) break;
    }
  }
  const items = [...byId.values()].sort(byViews);
  if (!items.length) throw new Error("The public YouTube channel returned no videos.");
  return {
    method: "public channel",
    subscribers: subscribersShown ? subscribers : Number(sources.youtubeStudio?.subscribers ?? 0),
    subscribersShown: subscribersShown || sources.youtubeStudio?.subscribers != null,
    items,
  };
}

async function browse(params) {
  const response = await fetch("https://www.youtube.com/youtubei/v1/browse?prettyPrint=false", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": userAgent },
    body: JSON.stringify({
      context: { client: { clientName: "WEB", clientVersion: "2.20261210.10.00", hl: "en", gl: "IN" } },
      browseId: channelId,
      params,
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error("YouTube browse " + response.status);
  return response.json();
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: { "user-agent": userAgent, "accept-language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error("YouTube page " + response.status);
  return response.text();
}

async function fetchContinuation(token) {
  const response = await fetch("https://www.youtube.com/youtubei/v1/browse?prettyPrint=false", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": userAgent },
    body: JSON.stringify({
      context: { client: { clientName: "WEB", clientVersion: "2.20261210.10.00", hl: "en", gl: "IN" } },
      continuation: token,
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) return null;
  return response.json();
}

function parseInitialData(html) {
  const tagged = html.match(/<script[^>]*id="yt-initial-data"[^>]*>([\s\S]*?)<\/script>/);
  if (tagged) return JSON.parse(tagged[1]);
  const at = html.indexOf("var ytInitialData = ");
  if (at < 0) throw new Error("YouTube did not include channel data.");
  const start = html.indexOf("{", at);
  return JSON.parse(sliceJson(html, start));
}

function sliceJson(text, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  throw new Error("YouTube channel data was cut off.");
}

function collect(data) {
  const items = [];
  const seen = new Set();
  let subscribers = null;
  let subscribersShown = false;
  let token = "";
  function add(item) {
    if (!item || !item.videoId || seen.has(item.videoId) || item.views == null) return;
    seen.add(item.videoId);
    items.push(item);
  }
  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (node.shortsLockupViewModel) add(fromShort(node.shortsLockupViewModel));
    if (node.lockupViewModel) add(fromLockup(node.lockupViewModel));
    if (typeof node.accessibilityLabel === "string") {
      const match = node.accessibilityLabel.match(/^([\d,]+) subscribers?$/i);
      if (match) {
        subscribers = Number(match[1].replace(/,/g, ""));
        subscribersShown = true;
      } else if (/no subscribers/i.test(node.accessibilityLabel)) {
        subscribers = 0;
        subscribersShown = true;
      }
    }
    if (!token && node.continuationItemRenderer) {
      token = node.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token || "";
    }
    for (const value of Object.values(node)) walk(value);
  }
  walk(data);
  return { items, subscribers, subscribersShown, token };
}

function fromShort(model) {
  const text = model.accessibilityText || "";
  const match = text.match(/^(.*),\s+(No views|[\d,]+\s+views)\s+[–-]\s+play Short$/i);
  if (!match) return null;
  const videoId = model.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || String(model.entityId || "").replace(/^shorts-shelf-item-/, "");
  return { videoId, title: match[1], kind: "Short", views: parseViews(match[2]) };
}

function fromLockup(model) {
  const title = model.metadata?.lockupMetadataViewModel?.title?.content;
  const url = model.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || model.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || "";
  const rows = model.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
  let views = null;
  for (const row of rows) {
    for (const part of row.metadataParts || []) {
      const label = part.text?.accessibilityLabel || part.text?.content || "";
      if (/view/i.test(label)) views = parseViews(label);
    }
  }
  if (!model.contentId || !title || views == null) return null;
  return {
    videoId: model.contentId,
    title,
    kind: url.includes("/shorts/") ? "Short" : "Video",
    views,
  };
}

function parseViews(text) {
  if (/no views/i.test(text)) return 0;
  const match = String(text).match(/([\d,]+)\s+views?/i);
  return match ? Number(match[1].replace(/,/g, "")) : null;
}

function build(previousDoc, sources, items, asOf) {
  const youtube = sources.youtube;
  const studio = sources.youtubeStudio;
  const instagram = sources.instagram;
  const facebook = sources.facebook;
  const followers = youtube.subscribers + instagram.followers + facebook.followers;
  const views = youtube.views + instagram.views30 + facebook.views30;
  const interactions = studio.comments + instagram.interactions30 + facebook.engagement;
  const listings = youtube.listed + instagram.posts + facebook.publishing30;
  const subscriberLine = youtube.subscribersShown
    ? formatCount(youtube.subscribers)
    : "0";
  return {
    asOf,
    note:
      "YouTube’s public video list is fetched every 6 hours (" +
      youtube.method +
      ", " +
      stamp(asOf) +
      "). This run found " +
      formatCount(youtube.listed) +
      " videos and " +
      formatCount(youtube.views) +
      " views on them. Instagram’s 30-day dashboard was checked at " +
      stamp(instagram.readAt) +
      ". Facebook’s view totals were read at " +
      stamp(facebook.readAt) +
      ". YouTube Studio’s 28-day views, 48-hour views (" +
      studio.views48 +
      "), watch time, and audience were read at " +
      stamp(studio.readAt) +
      ". Watch time and the Instagram and Facebook 30-day views are not on a public page, so a signed-in token would be required to refresh those on the schedule. None is stored in this public site. A view is not the same thing on each app, and the same film can be listed more than once. Earnings are not shown.",
    instagramNote:
      "Instagram’s top reels by views, last 30 days, read " +
      stamp(instagram.readAt) +
      " from the signed-in dashboard. The dashboard did not show titles: " +
      instagram.topViews.join(", ") +
      ".",
    totals: [
      {
        label: "Followers",
        value: formatCount(followers),
        detail: "YouTube " + subscriberLine + " + Instagram " + formatCount(instagram.followers) + " + Facebook " + formatCount(facebook.followers),
      },
      {
        label: "Views",
        value: formatCount(views),
        detail:
          "YouTube " +
          formatCount(youtube.views) +
          " on " +
          formatCount(youtube.listed) +
          " public videos + Instagram " +
          formatCount(instagram.views30) +
          " (30 days, " +
          stamp(instagram.readAt) +
          ") + Facebook " +
          formatCount(facebook.views30) +
          " (30 days, " +
          stamp(facebook.readAt) +
          ")",
      },
      {
        label: "Interactions",
        value: formatCount(interactions),
        detail:
          "YouTube " +
          formatCount(studio.comments) +
          " comments (Studio " +
          stamp(studio.readAt) +
          ") + Instagram " +
          formatCount(instagram.interactions30) +
          " + Facebook " +
          formatCount(facebook.engagement) +
          " (" +
          formatCount(facebook.reactions) +
          " reactions, " +
          formatCount(facebook.comments) +
          " comments, " +
          formatCount(facebook.shares) +
          " shares)",
      },
      {
        label: "Listings",
        value: formatCount(listings),
        detail:
          "YouTube " +
          formatCount(youtube.listed) +
          " + Instagram " +
          formatCount(instagram.posts) +
          " posts + Facebook publishing activity " +
          formatCount(facebook.publishing30),
      },
      {
        label: "Watch time",
        value: "1 hour 42 min",
        detail: "YouTube " + studio.watch + " (Studio " + stamp(studio.readAt) + ") + Facebook " + facebook.watch + ". Instagram did not show watch time.",
      },
    ],
    angles: [
      {
        title: "Audience",
        rows: [
          { label: "Followers, all three", value: formatCount(followers) },
          { label: "YouTube subscribers", value: subscriberLine },
          { label: "YouTube monthly audience", value: String(studio.monthlyAudience) },
          { label: "YouTube new viewers", value: studio.newViewers },
          { label: "YouTube casual viewers", value: studio.casual },
          { label: "YouTube regular viewers", value: studio.regular },
          { label: "Instagram followers", value: formatCount(instagram.followers) },
          { label: "Instagram viewers, 30 days", value: formatCount(instagram.viewers30) },
          { label: "Facebook followers", value: formatCount(facebook.followers) },
          { label: "Facebook page visits, 30 days", value: formatCount(facebook.visits) },
          { label: "YouTube top age and gender", value: studio.topDemo },
        ],
      },
      {
        title: "Who is watching",
        rows: [
          { label: "Instagram views from non-followers", value: instagram.nonFollowerViews },
          { label: "Instagram views from followers", value: "0%" },
          { label: "Facebook views from non-followers", value: facebook.nonFollowerViews },
          { label: "Facebook views from followers", value: "0%" },
          { label: "Facebook engagement from non-followers", value: facebook.nonFollowerEngagement },
        ],
      },
      {
        title: "How people arrive",
        rows: [
          { label: "YouTube suggested videos", value: studio.suggested },
          { label: "YouTube browse features", value: studio.browse },
          { label: "YouTube direct or unknown", value: studio.direct },
          { label: "Facebook views from Reels", value: facebook.reels },
          { label: "Facebook views from Other", value: facebook.other },
          { label: "Facebook views from Feed", value: facebook.feed },
        ],
      },
      {
        title: "Engagement mix",
        rows: [
          { label: "YouTube comments", value: formatCount(studio.comments) },
          { label: "Instagram interactions", value: formatCount(instagram.interactions30) },
          { label: "Instagram accounts engaged", value: formatCount(instagram.accountsEngaged) },
          { label: "Instagram profile visits", value: formatCount(instagram.profileVisits) },
          { label: "Facebook reactions", value: formatCount(facebook.reactions) },
          { label: "Facebook comments", value: formatCount(facebook.comments) },
          { label: "Facebook shares", value: formatCount(facebook.shares) },
          { label: "Facebook reactions share of engagement", value: "26.7%" },
          { label: "Facebook comments share of engagement", value: "73.3%" },
        ],
      },
    ],
    platforms: [
      {
        id: "youtube",
        name: "YouTube",
        handle: "@Pixelupsy",
        url: "https://www.youtube.com/@Pixelupsy",
        stats: [
          { label: "Subscribers", value: subscriberLine },
          { label: "Views on published videos", value: formatCount(youtube.views) },
          { label: "Videos listed", value: formatCount(youtube.listed) },
          { label: "Shorts", value: formatCount(youtube.shorts) },
          { label: "Full videos", value: formatCount(youtube.fullVideos) },
          { label: "Views, last 28 days", value: studio.views28 },
          { label: "Views, last 48 hours", value: String(studio.views48) },
          { label: "Watch time, last 28 days", value: studio.watch },
          { label: "Monthly audience", value: String(studio.monthlyAudience) },
          { label: "Comments", value: formatCount(studio.comments) },
        ],
      },
      {
        id: "instagram",
        name: "Instagram",
        handle: "@pixel.upsy",
        url: "https://www.instagram.com/pixel.upsy/",
        stats: [
          { label: "Followers", value: formatCount(instagram.followers) },
          { label: "Following", value: formatCount(instagram.following) },
          { label: "Posts", value: formatCount(instagram.posts) },
          { label: "Views, last 30 days", value: formatCount(instagram.views30) },
          { label: "Viewers, last 30 days", value: formatCount(instagram.viewers30) },
          { label: "Interactions, last 30 days", value: formatCount(instagram.interactions30) },
          { label: "Accounts engaged", value: formatCount(instagram.accountsEngaged) },
          { label: "Profile visits", value: formatCount(instagram.profileVisits) },
          { label: "Views from Reels", value: instagram.reelShare },
        ],
      },
      {
        id: "facebook",
        name: "Facebook",
        handle: "Pixelupsy",
        url: "https://www.facebook.com/profile.php?id=61597327864786",
        stats: [
          { label: "Followers", value: formatCount(facebook.followers) },
          { label: "Following", value: formatCount(facebook.following) },
          { label: "Publishing activity, 30 days", value: formatCount(facebook.publishing30) },
          { label: "Views, last 30 days", value: formatCount(facebook.views30) },
          { label: "3-second views", value: formatCount(facebook.views3s) },
          { label: "1-minute views", value: formatCount(facebook.views1m) },
          { label: "Watch time", value: facebook.watch },
          { label: "Page visits", value: formatCount(facebook.visits) },
          { label: "Engagement", value: formatCount(facebook.engagement) },
          { label: "Reactions", value: formatCount(facebook.reactions) },
          { label: "Comments", value: formatCount(facebook.comments) },
          { label: "Shares", value: formatCount(facebook.shares) },
        ],
      },
    ],
    youtube: items.map((item) => ({
      title: item.title,
      kind: item.kind,
      views: item.views,
      ...(item.comments != null ? { comments: item.comments } : {}),
    })),
    facebookPosts: facebook.posts || previousDoc.facebookPosts || [],
    instagramTopViews: instagram.topViews,
    sources,
  };
}

function byViews(a, b) {
  return b.views - a.views || a.title.localeCompare(b.title);
}

function formatCount(value) {
  return Number(value).toLocaleString("en-IN");
}

function stamp(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function istNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return get("year") + "-" + get("month") + "-" + get("day") + "T" + get("hour") + ":" + get("minute") + ":" + get("second") + "+05:30";
}

function isoDurationSeconds(value) {
  const match = String(value || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
