(function () {
  "use strict";

  var ACCENTS = ["#A3E635", "#FF4FA3", "#14B8B0", "#8B5CF6"];
  var SOURCE_MAP = { ig: "instagram", yt: "youtube", fb: "facebook" };
  var CANONICAL = "https://pixelupsy.github.io/";

  var DEFAULT_LINKS = {
    brand: "Pixelupsy",
    badge: "100% AI-Made Content",
    summary: "Hindi and English shorts for a worldwide audience.",
    description: "Pixelupsy makes 100% AI-made Hindi and English shorts: mind-blowing facts, Indian mythology kathas, kids bedtime stories, AI music videos, weekly horoscopes, and relatable quotes.",
    email: "pixelupsy@gmail.com",
    shareText: "Pixelupsy. 100% AI-made shorts in Hindi and English.",
    channels: [
      {
        id: "youtube",
        label: "YouTube",
        handle: "@Pixelupsy",
        url: "https://www.youtube.com/@Pixelupsy",
        campaign: "youtube"
      },
      {
        id: "instagram",
        label: "Instagram",
        handle: "@pixel.upsy",
        url: "https://www.instagram.com/pixel.upsy/",
        campaign: "instagram"
      },
      {
        id: "facebook",
        label: "Facebook",
        handle: "Pixelupsy",
        url: "https://www.facebook.com/Pixelupsy",
        campaign: "facebook"
      }
    ],
    videos: [
      {
        title: "Jab Zid Pe Aa Gayi Parvati",
        url: "https://youtu.be/oY39DBtKsg8",
        youtubeId: "oY39DBtKsg8",
        campaign: "jab-zid-pe-aa-gayi-parvati"
      },
      {
        title: "Bewajah",
        url: "https://youtu.be/ACECgq07yJI",
        youtubeId: "ACECgq07yJI",
        campaign: "bewajah"
      }
    ],
    pillars: [
      {
        title: "Mind-Blowing Facts",
        hindi: "चौंकाने वाले तथ्य",
        text: "Science, history, and odd truths told in under a minute."
      },
      {
        title: "Indian Mythology Kathas",
        hindi: "भारतीय पौराणिक कथाएँ",
        text: "Gods, vows, and battles from the epics, told as short kathas."
      },
      {
        title: "Kids Bedtime Stories",
        hindi: "बच्चों की कहानियाँ",
        text: "Gentle stories for the last few minutes before sleep."
      },
      {
        title: "AI Music Videos",
        hindi: "एआई संगीत वीडियो",
        text: "Original songs and visuals made entirely with AI."
      },
      {
        title: "Weekly Horoscopes",
        hindi: "साप्ताहिक राशिफल",
        text: "A fresh week-ahead reading in Hindi and English."
      },
      {
        title: "Relatable Quotes",
        hindi: "जानी-पहचानी बातें",
        text: "Short lines for a feeling you almost posted."
      }
    ]
  };

  var ICONS = {
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 8.2a2.7 2.7 0 0 0-1.9-1.9C18.2 6 12 6 12 6s-6.2 0-7.7.3a2.7 2.7 0 0 0-1.9 1.9C2.1 9.7 2.1 12 2.1 12s0 2.3.3 3.8a2.7 2.7 0 0 0 1.9 1.9C5.8 18 12 18 12 18s6.2 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9c.3-1.5.3-3.8.3-3.8s0-2.3-.3-3.8zM10.2 14.8V9.2L15.6 12l-5.4 2.8z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7.4A4.6 4.6 0 1 0 12 16.6 4.6 4.6 0 0 0 12 7.4zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/><path fill="currentColor" d="M17.2 3.2H6.8A3.6 3.6 0 0 0 3.2 6.8v10.4a3.6 3.6 0 0 0 3.6 3.6h10.4a3.6 3.6 0 0 0 3.6-3.6V6.8a3.6 3.6 0 0 0-3.6-3.6zm2.1 14a2.1 2.1 0 0 1-2.1 2.1H6.8a2.1 2.1 0 0 1-2.1-2.1V6.8a2.1 2.1 0 0 1 2.1-2.1h10.4a2.1 2.1 0 0 1 2.1 2.1v10.4z"/><circle cx="17.35" cy="6.7" r="1.05" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.2 8.4V6.7c0-.6.4-.8 1-.8h1.6V3.2h-2.3c-2.5 0-4.1 1.5-4.1 4.2v1H8.2V11h2.2v9.2h3.1V11h2.3l.4-2.6h-2.7z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a1 1 0 0 1 1.4 1.4l-2.8 2.8a1 1 0 0 1-1.4 0zm-2.1 2.1a4 4 0 0 1 0-5.6l2.2-2.2a4 4 0 0 1 5.6 5.6l-.8.8-1.4-1.4.8-.8a2 2 0 0 0-2.8-2.8l-2.2 2.2a2 2 0 0 0 2.8 2.8l.4-.4 1.4 1.4-.4.4a4 4 0 0 1-5.6 0zm6.9-6.9.8-.8a4 4 0 0 1 0 5.6l-2.1 2.1a4 4 0 0 1-5.6-5.6l.7-.7 1.4 1.4-.7.7a2 2 0 1 0 2.8 2.8l2.1-2.1a2 2 0 0 0 0-2.8l-.3.3-1.4-1.4.3-.3z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.1 7.1v9.8l8.2-4.9-8.2-4.9z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18 8.2a2.4 2.4 0 1 1-2.3-2.9 2.4 2.4 0 0 1 2.3 2.9zM8.4 14.2a2.4 2.4 0 1 1-2.3-2.4 2.4 2.4 0 0 1 2.3 2.4zM18 20.2a2.4 2.4 0 1 1-2.3-2.9 2.4 2.4 0 0 1 2.3 2.9z"/><path fill="currentColor" d="M8.7 13.2 15 17.1l-.8 1.4-6.3-3.9.8-1.4zm-.8-2.4 6.3-3.9.8 1.4-6.3 3.9-.8-1.4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.2 6.2A2.2 2.2 0 0 1 5.4 4h13.2a2.2 2.2 0 0 1 2.2 2.2v11.6a2.2 2.2 0 0 1-2.2 2.2H5.4a2.2 2.2 0 0 1-2.2-2.2V6.2zm2.2-.2 6.6 5.1L18.6 6H5.4zm13.2 12V8.1l-6.1 4.7a.9.9 0 0 1-1.1 0L5.4 8.1V18h13.2z"/></svg>'
  };

  var toastTimer = 0;

  function clean(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  function slug(value) {
    var text = clean(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return text || "hub";
  }

  function safeHttp(value) {
    try {
      var url = new URL(String(value));
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      return url.toString();
    } catch (error) {
      return "";
    }
  }

  function validEmail(value) {
    var email = clean(value);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
  }

  function normalizeChannel(item) {
    if (!item || typeof item !== "object") return null;
    var url = safeHttp(item.url);
    if (!url) return null;
    var id = clean(item.id).toLowerCase();
    var known = { youtube: true, instagram: true, facebook: true };
    var icon = known[id] ? id : "link";
    return {
      id: icon,
      label: clean(item.label) || "Channel",
      handle: clean(item.handle),
      url: url,
      campaign: slug(item.campaign || item.label || icon)
    };
  }

  function normalizeVideo(item) {
    if (!item || typeof item !== "object") return null;
    var url = safeHttp(item.url);
    var youtubeId = clean(item.youtubeId);
    if (!url || !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) return null;
    return {
      title: clean(item.title) || "Watch",
      url: url,
      youtubeId: youtubeId,
      campaign: slug(item.campaign || item.title || youtubeId)
    };
  }

  function normalizePillar(item) {
    if (!item || typeof item !== "object") return null;
    var title = clean(item.title);
    if (!title) return null;
    return {
      title: title,
      hindi: clean(item.hindi),
      text: clean(item.text)
    };
  }

  function builtin(key) {
    return DEFAULT_LINKS[key].map(function (item) {
      return Object.assign({}, item);
    });
  }

  function normalize(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    var channels = Array.isArray(src.channels) ? src.channels.map(normalizeChannel).filter(Boolean) : [];
    var videos = Array.isArray(src.videos) ? src.videos.map(normalizeVideo).filter(Boolean) : [];
    var pillars = Array.isArray(src.pillars) ? src.pillars.map(normalizePillar).filter(Boolean) : [];
    return {
      brand: clean(src.brand) || DEFAULT_LINKS.brand,
      badge: clean(src.badge) || DEFAULT_LINKS.badge,
      summary: clean(src.summary) || DEFAULT_LINKS.summary,
      description: clean(src.description) || DEFAULT_LINKS.description,
      email: validEmail(src.email) || DEFAULT_LINKS.email,
      shareText: clean(src.shareText) || DEFAULT_LINKS.shareText,
      channels: channels.length ? channels : builtin("channels"),
      videos: videos.length ? videos : builtin("videos"),
      pillars: pillars.length ? pillars : builtin("pillars")
    };
  }

  function utmSource() {
    var params = new URLSearchParams(window.location.search);
    var src = clean(params.get("src")).toLowerCase();
    return SOURCE_MAP[src] || "direct";
  }

  function track(url, campaign) {
    var tracked = new URL(url);
    tracked.searchParams.set("utm_source", utmSource());
    tracked.searchParams.set("utm_medium", "linkhub");
    tracked.searchParams.set("utm_campaign", slug(campaign));
    return tracked.toString();
  }

  function mailHref(email) {
    return "mailto:" + email + "?subject=" + encodeURIComponent("Collaborations & Inquiries");
  }

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function icon(name) {
    var span = el("span", "icon");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = ICONS[name] || ICONS.link;
    return span;
  }

  function external(node) {
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }

  function setMeta(selector, attr, value) {
    var node = document.head.querySelector(selector);
    if (node) node.setAttribute(attr, value);
  }

  function applyMeta(data) {
    var title = data.brand + " — " + data.badge;
    document.title = title;
    setMeta('meta[name="description"]', "content", data.description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", data.description);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", data.description);
    var ld = document.getElementById("ld");
    if (!ld) return;
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: data.brand,
      description: data.description,
      url: CANONICAL,
      email: data.email,
      logo: CANONICAL + "favicon.svg",
      sameAs: data.channels.map(function (channel) { return channel.url; })
    });
  }

  function hubUrl() {
    var url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    return url.toString();
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.textContent = "";
    }, 2600);
  }

  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url).then(function () {
        showToast("Link copied");
      }).catch(function () {
        return legacyCopy(url);
      });
    }
    return legacyCopy(url);
  }

  function legacyCopy(url) {
    var field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-999px";
    document.body.append(field);
    field.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    field.remove();
    if (copied) {
      showToast("Link copied");
      return Promise.resolve();
    }
    showToast("Copy this page’s address from the browser bar.");
    return Promise.resolve();
  }

  function bindShare(button, data) {
    button.addEventListener("click", function () {
      var url = hubUrl();
      var payload = {
        title: data.brand,
        text: data.shareText,
        url: url
      };
      var canShare = typeof navigator.share === "function" &&
        (typeof navigator.canShare !== "function" || navigator.canShare(payload));
      if (!canShare) {
        copyLink(url);
        return;
      }
      navigator.share(payload).catch(function (error) {
        if (error && error.name === "AbortError") return;
        copyLink(url);
      });
    });
  }

  function renderChannels(data) {
    var nav = el("nav");
    nav.setAttribute("aria-label", "Official channels");
    var list = el("ul", "channels");
    data.channels.forEach(function (channel) {
      var item = el("li");
      var link = el("a", "channel " + channel.id);
      link.href = track(channel.url, channel.campaign);
      var accessible = "Follow " + channel.label;
      if (channel.handle) accessible += ", " + channel.handle;
      link.setAttribute("aria-label", accessible + " (opens in a new tab)");
      link.append(icon(channel.id));
      var copy = el("span", "channel-copy");
      var label = el("span", "channel-label");
      label.textContent = channel.label;
      copy.append(label);
      if (channel.handle) {
        var handle = el("span", "channel-handle");
        handle.textContent = channel.handle;
        copy.append(handle);
      }
      link.append(copy);
      external(link);
      item.append(link);
      list.append(item);
    });
    nav.append(list);
    return nav;
  }

  function renderVideos(data) {
    var section = el("section");
    var heading = el("h2");
    heading.id = "featured-title";
    heading.textContent = "Featured AI Music Videos";
    section.setAttribute("aria-labelledby", "featured-title");
    var list = el("ul", "videos");
    data.videos.forEach(function (video) {
      var item = el("li");
      var link = el("a", "video");
      link.href = track(video.url, video.campaign);
      link.setAttribute("aria-label", video.title + " on YouTube (opens in a new tab)");
      var thumb = el("span", "thumb");
      var image = el("img");
      image.src = "https://i.ytimg.com/vi/" + video.youtubeId + "/hqdefault.jpg";
      image.alt = "";
      image.width = 480;
      image.height = 360;
      image.decoding = "async";
      image.setAttribute("fetchpriority", "high");
      image.addEventListener("error", function () {
        image.remove();
      });
      var play = el("span", "play");
      play.setAttribute("aria-hidden", "true");
      play.innerHTML = ICONS.play;
      thumb.append(image, play);
      var title = el("span", "video-title");
      title.textContent = video.title;
      link.append(thumb, title);
      external(link);
      item.append(link);
      list.append(item);
    });
    section.append(heading, list);
    return section;
  }

  function renderPillars(data) {
    var section = el("section");
    var heading = el("h2");
    heading.id = "pillars-title";
    heading.textContent = "What We Create";
    section.setAttribute("aria-labelledby", "pillars-title");
    var list = el("ul", "pillars");
    data.pillars.forEach(function (pillar, index) {
      var item = el("li", "pillar");
      item.style.setProperty("--accent", ACCENTS[index % ACCENTS.length]);
      var pip = el("span", "pip");
      pip.setAttribute("aria-hidden", "true");
      var title = el("h3");
      title.textContent = pillar.title;
      item.append(pip, title);
      if (pillar.hindi) {
        var hindi = el("p", "hi");
        hindi.lang = "hi";
        hindi.textContent = pillar.hindi;
        item.append(hindi);
      }
      if (pillar.text) {
        var text = el("p", "pillar-text");
        text.textContent = pillar.text;
        item.append(text);
      }
      list.append(item);
    });
    section.append(heading, list);
    return section;
  }

  function render(data) {
    var main = document.getElementById("hub");
    if (!main) return;
    applyMeta(data);

    var hero = el("header", "hero");
    var avatar = el("img", "avatar");
    avatar.src = "favicon.svg";
    avatar.alt = "";
    avatar.width = 92;
    avatar.height = 92;
    var title = el("h1");
    title.id = "content";
    title.tabIndex = -1;
    title.textContent = data.brand;
    var badge = el("p", "badge");
    badge.textContent = data.badge;
    var summary = el("p", "summary");
    summary.textContent = data.summary;
    hero.append(avatar, title, badge, summary);

    var spectrum = el("div", "spectrum");
    spectrum.setAttribute("aria-hidden", "true");

    var actions = el("div", "action-row");
    var share = el("button", "share");
    share.type = "button";
    share.append(icon("share"));
    share.append(document.createTextNode("Share Hub"));
    bindShare(share, data);
    var inquire = el("a", "inquire");
    inquire.href = mailHref(data.email);
    inquire.append(icon("mail"));
    inquire.append(document.createTextNode("Collaborations & Inquiries"));
    var stats = el("a", "inquire");
    stats.href = "analytics.html";
    stats.append(icon("link"));
    stats.append(document.createTextNode("Public analytics"));
    actions.append(share, stats, inquire);

    var footer = el("footer", "site-footer");
    var mail = el("a", "footer-mail");
    mail.href = mailHref(data.email);
    mail.textContent = data.email;
    var year = el("p");
    year.textContent = "© " + new Date().getFullYear() + " " + data.brand;
    footer.append(mail, year);

    main.replaceChildren(hero, spectrum, renderChannels(data), renderVideos(data), renderPillars(data), actions, footer);
  }

  function sameData(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  var current = normalize(DEFAULT_LINKS);
  render(current);

  fetch(new URL("links.json", window.location.href), {
    cache: "no-store",
    headers: { Accept: "application/json" }
  }).then(function (response) {
    if (!response.ok) throw new Error("links");
    return response.text();
  }).then(function (text) {
    var next = normalize(JSON.parse(text.replace(/^\uFEFF/, "")));
    if (!sameData(next, current)) {
      current = next;
      render(current);
    }
  }).catch(function () {
    if (!sameData(current, normalize(DEFAULT_LINKS))) {
      current = normalize(DEFAULT_LINKS);
      render(current);
    }
  });
})();
