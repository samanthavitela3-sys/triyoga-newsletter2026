if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function openAtTop() {
  if (location.hash) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  window.scrollTo(0, 0);
}

openAtTop();
window.addEventListener("load", openAtTop);
window.addEventListener("pageshow", openAtTop);

const NAV_IDS = [
  "glance",
  "january-march",
  "apr-may",
  "europe",
  "golden-jubilee",
  "sep-oct",
  "nov-dec",
  "milestones",
];

const HIGHLIGHTS = {
  canada: "Dattaji tour: Niagara Falls, Ontario (Aug 13–15) and Erin, Ontario (Aug 19–23)",
  usa: "SoHum retreats in Kentucky (Mar 28–29, May 8–10, Sep 23–27)\nDattaji’s tour in Austin, Texas (Jul 6–8); Houston, Texas (Jul 9–12); Allen, Texas, Guru Purnima program (Jul 24–Aug 3); and Fremont, California (Aug 7–9)",
  ireland: "Dattaji tour: Dublin (Jun 14–16) and Music for Meditation (Jun 16)",
  uk: "Dattaji’s tour: London (Jun 17–18)\nSouthern England Crop Circle Yatra (Jun 17)",
  germany: "Bad Meinberg: TriYoga retreat (Jun 19–25)",
  switzerland: "Zurich: TriYoga retreat (Jun 26–28); Matterhorn (Jun 29)\nDattaji’s tour in Basel (Aug 28–30; Music for Meditation, Aug 30)",
  austria: "Vienna: TriYoga retreat (Jul 3–5)",
  greece: "Dattaji tour: Kaliji’s first visit to Greece (Apr 21–28)",
  india: "New Delhi Music for Meditation (Apr 19)\nKaliji’s 40th India yatra (May 24–31)\nNavaratri (Oct 11–19); 2027 Brand Ambassador for the Global Wellbeing Confluence / AYUSH TV interview and Yogini Siromani Citation of Honor (Oct 17)",
  taiwan: "Keynote at the 42nd OKIDO International Autumn Festival at Sun Moon Lake (Oct 9–11)",
  korea: "Inauguration of TriYoga Ashrama Seoul (Dec 5)",
  japan: "Nara: TriYoga retreat (Nov 27–29)",
};

const HIGHLIGHT_LINKS = {
  usa: [
    ["Mar 28–29", "jump-sohum-march"],
    ["May 8–10", "jump-sohum-may"],
    ["Sep 23–27", "jump-sohum-september"],
    ["Dattaji’s tour", "golden-jubilee"],
  ],
  uk: [
    ["Jun 17", "jump-crop-circle"],
  ],
  germany: [["Jun 19–25", "jump-meinberg"]],
  switzerland: [
    ["Jun 26–28", "jump-zurich"],
    ["Jun 29", "jump-matterhorn"],
  ],
  austria: [["Jul 3–5", "jump-vienna"]],
  greece: [["Apr 21–28", "jump-greece"]],
  india: [
    ["Apr 19", "jump-greece"],
    ["May 24–31", "jump-india-yatra"],
    ["Oct 11–19", "jump-navaratri"],
    ["Oct 17", "jump-ambassador"],
  ],
  taiwan: [["Oct 9–11", "jump-taiwan"]],
  korea: [["Dec 5", "jump-seoul"]],
  japan: [["Nov 27–29", "jump-japan"]],
};

const EUROPE_IDS = new Set(["ireland", "uk", "germany", "switzerland", "austria", "greece"]);

const CHIP_ORDER = [
  "usa",
  "india",
  "greece",
  "ireland",
  "uk",
  "germany",
  "switzerland",
  "austria",
  "canada",
  "taiwan",
  "japan",
  "korea",
];

const ISO_TO_ID = {
  CA: "canada",
  US: "usa",
  IE: "ireland",
  GB: "uk",
  DE: "germany",
  CH: "switzerland",
  AT: "austria",
  GR: "greece",
  IN: "india",
  TW: "taiwan",
  KR: "korea",
  JP: "japan",
};

const state = {
  meta: null,
  view: "world",
  activePin: null,
};

function $(selector, root = document) {
  return root.querySelector(selector);
}

function measureEyebrowTextWidth(eyebrow) {
  const range = document.createRange();
  range.selectNodeContents(eyebrow);
  return range.getBoundingClientRect().width;
}

function fitSepOctEyebrow() {
  const banner = document.querySelector("#sep-oct > .chapter-banner:first-child");
  const eyebrow = banner && banner.querySelector(".eyebrow");
  if (!banner || !eyebrow) return;

  if (!window.matchMedia("(max-width: 640px)").matches) {
    eyebrow.style.removeProperty("font-size");
    eyebrow.style.removeProperty("letter-spacing");
    return;
  }

  eyebrow.style.removeProperty("font-size");
  eyebrow.style.removeProperty("letter-spacing");

  const ruleWidth = banner.getBoundingClientRect().width;
  let textWidth = measureEyebrowTextWidth(eyebrow);
  if (!(ruleWidth > 0) || !(textWidth > 0)) return;

  const currentSize = parseFloat(window.getComputedStyle(eyebrow).fontSize);
  if (!(currentSize > 0)) return;

  eyebrow.style.fontSize = `${currentSize * (ruleWidth / textWidth)}px`;

  const gaps = Math.max(1, (eyebrow.textContent || "").length - 1);
  for (let i = 0; i < 12; i += 1) {
    textWidth = measureEyebrowTextWidth(eyebrow);
    const delta = ruleWidth - textWidth;
    if (textWidth <= ruleWidth && delta <= 1) break;
    const spacing = parseFloat(window.getComputedStyle(eyebrow).letterSpacing);
    const currentSpacing = Number.isFinite(spacing) ? spacing : 0;
    eyebrow.style.letterSpacing = `${currentSpacing + delta / gaps}px`;
  }

  let guard = 0;
  while (measureEyebrowTextWidth(eyebrow) > ruleWidth && guard < 24) {
    const size = parseFloat(window.getComputedStyle(eyebrow).fontSize);
    eyebrow.style.fontSize = `${size * 0.998}px`;
    guard += 1;
  }
}

function setupSepOctEyebrowFit() {
  const run = () => {
    fitSepOctEyebrow();
    requestAnimationFrame(fitSepOctEyebrow);
  };
  const start = () => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run);
    } else {
      run();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  window.addEventListener("load", run);
  window.addEventListener("resize", run);
  window.addEventListener("orientationchange", run);
  window.matchMedia("(max-width: 640px)").addEventListener("change", run);
}

function $all(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function navOffset() {
  const nav = $(".site-nav");
  return (nav ? nav.getBoundingClientRect().height : 64) + 12;
}

function revealNavLink(link) {
  const bar = link?.parentElement;
  if (!bar || !link) return;
  const left = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
  bar.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
}

function scrollToSection(id, updateHash = true) {
  const section = document.getElementById(id);
  if (!section) return;
  const top = section.getBoundingClientRect().top + window.scrollY - navOffset();
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  if (updateHash) history.pushState(null, "", `#${id}`);
}

function setupNav() {
  const links = $all(".nav-inner a");
  const sections = NAV_IDS.map((id) => document.getElementById(id)).filter(Boolean);

  let activeId = null;
  const setActive = (id) => {
    links.forEach((link) => {
      const on = link.getAttribute("href") === `#${id}`;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    if (id && id !== activeId) {
      activeId = id;
      const current = links.find((link) => link.getAttribute("href") === `#${id}`);
      revealNavLink(current);
    }
  };

  const updateActive = () => {
    const marker = navOffset() + 28;
    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section.id;
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (atBottom && sections.length) current = sections[sections.length - 1].id;
    if (current) setActive(current);
  };

  window.addEventListener("scroll", updateActive, { passive: true });
  window.addEventListener("resize", updateActive);
  updateActive();

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const id = link.getAttribute("href").slice(1);
      scrollToSection(id);
      setActive(id);
      revealNavLink(link);
    });
  });

  $all('a[href^="#"]').forEach((link) => {
    if (link.closest(".nav-inner")) return;
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href").slice(1);
      if (!document.getElementById(id)) return;
      event.preventDefault();
      scrollToSection(id);
    });
  });
}

function setupBackToTop() {
  const button = $(".to-top");
  const onScroll = () => {
    button.classList.toggle("is-visible", window.scrollY > 560);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  onScroll();
}

function setupLightbox() {
  const box = $("#lightbox");
  const image = $("#lightbox-image");
  const caption = $("#lightbox-caption");
  const closeBtn = $(".lightbox-close");
  const zoomBtn = $(".lightbox-zoom");
  const controls = $(".lightbox-controls");
  const prevBtn = $(".lightbox-prev");
  const nextBtn = $(".lightbox-next");
  const counter = $("#lightbox-counter");
  let lastFocus = null;
  let zoomed = false;
  let gallery = [];
  let galleryIndex = 0;
  let swipe = null;

  const compact = () => window.innerWidth <= 700;
  const canNavigate = () => gallery.length > 1;

  const applyZoom = () => {
    box.classList.toggle("is-zoomed", zoomed);
    zoomBtn.hidden = !compact();
    zoomBtn.textContent = zoomed ? "Fit photo" : "Enlarge";
    zoomBtn.setAttribute("aria-pressed", zoomed ? "true" : "false");
    image.style.width = "";
    if (!zoomed || !compact() || !image.naturalWidth) return;
    const portrait = image.naturalHeight >= image.naturalWidth;
    const width = portrait
      ? Math.min(image.naturalWidth, Math.round(window.innerWidth * 1.7))
      : Math.min(image.naturalWidth, Math.round(window.innerWidth * 2.4));
    image.style.width = `${Math.max(width, window.innerWidth - 16)}px`;
    box.scrollTo({ left: 0, top: 0 });
  };

  const syncNav = () => {
    const multi = canNavigate();
    controls.hidden = !multi;
    box.classList.toggle("has-nav", multi);
    if (!multi) {
      counter.textContent = "";
      return;
    }
    counter.textContent = `${galleryIndex + 1} / ${gallery.length}`;
  };

  const setCaption = (captionText) => {
    caption.replaceChildren();
    if (!captionText) {
      caption.hidden = true;
      return;
    }
    const pattern = /<\/?em>/gi;
    let last = 0;
    let emphasis = null;
    let match;
    while ((match = pattern.exec(captionText))) {
      const text = captionText.slice(last, match.index);
      if (text) (emphasis || caption).appendChild(document.createTextNode(text));
      if (match[0].toLowerCase() === "<em>") {
        emphasis = document.createElement("em");
        caption.appendChild(emphasis);
      } else {
        emphasis = null;
      }
      last = match.index + match[0].length;
    }
    const tail = captionText.slice(last);
    if (tail) (emphasis || caption).appendChild(document.createTextNode(tail));
    caption.hidden = false;
  };

  const showPhoto = (button) => {
    zoomed = false;
    image.src = button.dataset.full;
    image.alt = button.dataset.alt || "";
    const captionText = button.hasAttribute("data-caption")
      ? button.dataset.caption
      : (button.dataset.alt || "");
    setCaption(captionText);
    syncNav();
    applyZoom();
  };

  const close = () => {
    box.hidden = true;
    zoomed = false;
    gallery = [];
    galleryIndex = 0;
    swipe = null;
    box.classList.remove("is-zoomed", "has-nav");
    controls.hidden = true;
    counter.textContent = "";
    image.removeAttribute("src");
    image.alt = "";
    caption.replaceChildren();
    caption.hidden = true;
    image.style.width = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  const open = (button) => {
    lastFocus = button;
    const group = button.closest(".collage") || button.closest(".photo-pair");
    gallery = group ? $all(".photo-open", group) : [button];
    galleryIndex = Math.max(0, gallery.indexOf(button));
    box.hidden = false;
    document.body.style.overflow = "hidden";
    showPhoto(button);
    closeBtn.focus();
  };

  const step = (delta) => {
    if (!canNavigate()) return;
    galleryIndex = (galleryIndex + delta + gallery.length) % gallery.length;
    showPhoto(gallery[galleryIndex]);
  };

  const toggleZoom = () => {
    if (!compact()) return;
    zoomed = !zoomed;
    applyZoom();
  };

  image.addEventListener("load", applyZoom);
  window.addEventListener("resize", applyZoom);
  image.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleZoom();
  });
  zoomBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleZoom();
  });

  $all(".photo-open").forEach((button) => {
    button.addEventListener("click", () => open(button));
  });

  prevBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    step(-1);
  });
  nextBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    step(1);
  });

  closeBtn.addEventListener("click", close);
  box.addEventListener("click", (event) => {
    if (event.target === box) close();
  });

  box.addEventListener("touchstart", (event) => {
    if (box.hidden || zoomed || !canNavigate() || event.touches.length !== 1) {
      swipe = null;
      return;
    }
    if (event.target.closest("button")) {
      swipe = null;
      return;
    }
    const touch = event.touches[0];
    swipe = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  box.addEventListener("touchend", (event) => {
    if (!swipe || zoomed || !canNavigate()) {
      swipe = null;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipe.x;
    const dy = touch.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
    step(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (box.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
    if (event.key === "Tab") {
      const stops = [prevBtn, nextBtn, zoomBtn, closeBtn].filter((el) => !el.hidden && !el.closest("[hidden]"));
      const index = stops.indexOf(document.activeElement);
      event.preventDefault();
      const next = event.shiftKey
        ? stops[(index - 1 + stops.length) % stops.length]
        : stops[(index + 1) % stops.length];
      next.focus();
    }
  });
}

function currentViewBox() {
  const { width, height, europe } = state.meta;
  if (state.view === "europe") {
    return { x: europe.x, y: europe.y, w: europe.w, h: europe.h };
  }
  return { x: 0, y: 0, w: width, h: height };
}

function placePins() {
  const stage = $(".map-stage");
  const view = currentViewBox();
  stage.classList.toggle("is-europe", state.view === "europe");

  $all(".map-pin").forEach((pin) => {
    const data = state.meta.pins.find((item) => item.id === pin.dataset.id);
    const left = ((data.x - view.x) / view.w) * 100;
    const top = ((data.y - view.y) / view.h) * 100;
    const europeOnly = EUROPE_IDS.has(data.id);
    const visible = state.view === "europe" ? europeOnly : true;
    pin.hidden = !visible;
    pin.style.left = `${left}%`;
    pin.style.top = `${top}%`;
  });

  if (state.activePin) showTip(state.activePin);
  else hideTip();
}

function syncCountryHighlight(id) {
  $all(".map-stage .country.is-visited").forEach((path) => {
    path.classList.toggle("is-active", ISO_TO_ID[path.dataset.iso] === id);
  });
  $all(".country-chips button").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.id === id ? "true" : "false");
  });
  $all(".map-pin").forEach((pin) => {
    pin.classList.toggle("is-active", pin.dataset.id === id);
  });
}

function hideTip() {
  const tip = $(".map-tip");
  tip.hidden = true;
  $all(".map-pin").forEach((pin) => {
    pin.setAttribute("aria-expanded", "false");
    pin.dataset.locked = "false";
  });
  state.activePin = null;
  syncCountryHighlight(null);
}

function highlightPlain(text) {
  return String(text || "").split("\n").join("; ");
}

function appendOrdinalText(parent, text) {
  const pattern = /(\d+)(th)\b/g;
  let cursor = 0;
  let match = pattern.exec(text);
  while (match) {
    if (match.index > cursor) {
      parent.appendChild(document.createTextNode(text.slice(cursor, match.index)));
    }
    parent.appendChild(document.createTextNode(match[1]));
    const sup = document.createElement("sup");
    sup.textContent = "th";
    parent.appendChild(sup);
    cursor = match.index + match[0].length;
    match = pattern.exec(text);
  }
  if (cursor < text.length) {
    parent.appendChild(document.createTextNode(text.slice(cursor)));
  }
}

function appendLinkedDates(parent, text, links) {
  const matches = [];
  links.forEach(([dateText, targetId]) => {
    let from = 0;
    while (from < text.length) {
      const start = text.indexOf(dateText, from);
      if (start === -1) break;
      const before = text[start - 1];
      const after = text[start + dateText.length];
      const embedded = (before && /[0-9–-]/.test(before)) || (after && /[0-9–-]/.test(after));
      if (!embedded) matches.push({ start, end: start + dateText.length, dateText, targetId });
      from = start + dateText.length;
    }
  });
  matches.sort((a, b) => a.start - b.start || b.end - a.end);
  let cursor = 0;
  matches.forEach((match) => {
    if (match.start < cursor) return;
    if (match.start > cursor) {
      appendOrdinalText(parent, text.slice(cursor, match.start));
    }
    const link = document.createElement("a");
    link.className = "map-tip-date";
    link.href = `#${match.targetId}`;
    link.textContent = match.dateText;
    parent.appendChild(link);
    cursor = match.end;
  });
  if (cursor < text.length) {
    appendOrdinalText(parent, text.slice(cursor));
  }
}

function setTipDescription(span, text, countryId) {
  const lines = String(text || "").split("\n");
  const links = HIGHLIGHT_LINKS[countryId] || [];
  span.replaceChildren();
  if (lines.length === 1) {
    appendLinkedDates(span, lines[0], links);
    return;
  }
  lines.forEach((line) => {
    const lineEl = document.createElement("span");
    lineEl.className = "map-tip-line";
    appendLinkedDates(lineEl, line, links);
    span.appendChild(lineEl);
  });
}

function flashJumpTarget(target) {
  const mark = target.classList.contains("section")
    ? target.querySelector(".section-head") || target
    : target;
  mark.classList.remove("jump-highlight");
  void mark.offsetWidth;
  mark.classList.add("jump-highlight");
  const clear = () => mark.classList.remove("jump-highlight");
  mark.addEventListener("animationend", clear, { once: true });
  window.setTimeout(clear, 1600);
}

function jumpToHighlight(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navOffset());
  window.scrollTo({ top, behavior: "smooth" });
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    flashJumpTarget(target);
  };
  if (Math.abs(window.scrollY - top) < 2) {
    finish();
    return;
  }
  window.addEventListener("scrollend", finish, { once: true });
  const started = performance.now();
  const poll = () => {
    if (finished) return;
    if (Math.abs(window.scrollY - top) < 2 || performance.now() - started > 4000) {
      finish();
      return;
    }
    window.setTimeout(poll, 80);
  };
  window.setTimeout(poll, 120);
}

function showTip(pin) {
  const tip = $(".map-tip");
  const id = pin.dataset.id;
  const data = state.meta.pins.find((item) => item.id === id);
  tip.hidden = false;
  tip.querySelector("strong").textContent = data.label;
  setTipDescription(tip.querySelector("span"), HIGHLIGHTS[id], id);
  $all(".map-pin").forEach((item) => {
    item.setAttribute("aria-expanded", item === pin ? "true" : "false");
  });
  state.activePin = pin;
  syncCountryHighlight(id);
}

async function setupMap() {
  const stage = $(".map-stage");
  const pinsLayer = $(".map-pins");
  const chips = $(".country-chips");

  const [svgText, meta] = await Promise.all([
    fetch("map.svg").then((res) => res.text()),
    fetch("map-meta.json").then((res) => res.json()),
  ]);

  state.meta = meta;
  stage.insertAdjacentHTML("afterbegin", svgText);

  meta.pins.forEach((pin) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `map-pin${EUROPE_IDS.has(pin.id) ? " is-europe" : ""}`;
    button.dataset.id = pin.id;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", `${pin.label}. ${highlightPlain(HIGHLIGHTS[pin.id])}`);
    button.innerHTML = `<svg class="tri" viewBox="0 0 18 16" aria-hidden="true"><polygon points="9,1.2 16.6,14.6 1.4,14.6"></polygon></svg><span class="pin-label"></span>`;
    button.querySelector(".pin-label").textContent = pin.label;
    pinsLayer.appendChild(button);
  });

  const pinsById = new Map(meta.pins.map((pin) => [pin.id, pin]));
  CHIP_ORDER.forEach((id) => {
    const pin = pinsById.get(id);
    if (!pin) return;
    const chip = document.createElement("li");
    chip.innerHTML = `<button type="button" data-id="${pin.id}" aria-pressed="false">▲ ${pin.label}</button>`;
    chips.appendChild(chip);
  });

  const svg = $("svg", stage);
  const applyView = () => {
    const view = currentViewBox();
    svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
    placePins();
  };

  $all(".map-toggle button").forEach((button) => {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      $all(".map-toggle button").forEach((item) => {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      hideTip();
      applyView();
    });
  });

  let lockedScroll = null;
  const rememberScroll = () => {
    lockedScroll = { left: window.scrollX, top: window.scrollY };
  };
  const holdScroll = () => {
    if (!lockedScroll) return;
    const { left, top } = lockedScroll;
    const restore = () => {
      if (window.scrollX !== left || window.scrollY !== top) {
        window.scrollTo({ left, top, behavior: "instant" });
      }
    };
    restore();
    requestAnimationFrame(restore);
  };

  const activate = (id) => {
    const pin = $(`.map-pin[data-id="${id}"]`);
    if (!pin) return;
    if (state.activePin === pin) hideTip();
    else showTip(pin);
    holdScroll();
  };

  const visiblePins = () => $all(".map-pin", pinsLayer).filter((pin) => !pin.hidden);

  const nearestPin = (event, maxDistance = Infinity) => {
    let best = null;
    let bestDist = Infinity;
    visiblePins().forEach((pin) => {
      const tri = pin.querySelector(".tri").getBoundingClientRect();
      const cx = tri.left + tri.width / 2;
      const cy = tri.top + tri.height / 2;
      const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
      if (dist < bestDist) {
        bestDist = dist;
        best = pin;
      }
    });
    return bestDist <= maxDistance ? best : null;
  };

  const trianglePin = (event) => {
    let best = null;
    let bestDist = Infinity;
    visiblePins().forEach((pin) => {
      const tri = pin.querySelector(".tri").getBoundingClientRect();
      if (
        event.clientX < tri.left - 2 ||
        event.clientX > tri.right + 2 ||
        event.clientY < tri.top - 2 ||
        event.clientY > tri.bottom + 2
      ) {
        return;
      }
      const dist = Math.hypot(
        event.clientX - (tri.left + tri.width / 2),
        event.clientY - (tri.top + tri.height / 2),
      );
      if (dist < bestDist) {
        bestDist = dist;
        best = pin;
      }
    });
    return best;
  };

  const labelPin = (event) => {
    let best = null;
    let bestDist = Infinity;
    visiblePins().forEach((pin) => {
      const label = pin.querySelector(".pin-label");
      if (!label || getComputedStyle(label).display === "none") return;
      const box = label.getBoundingClientRect();
      if (
        event.clientX < box.left - 3 ||
        event.clientX > box.right + 3 ||
        event.clientY < box.top - 3 ||
        event.clientY > box.bottom + 3
      ) {
        return;
      }
      const dist = Math.hypot(
        event.clientX - (box.left + box.width / 2),
        event.clientY - (box.top + box.height / 2),
      );
      if (dist < bestDist) {
        bestDist = dist;
        best = pin;
      }
    });
    return best;
  };

  const countryPin = (event) => {
    const map = stage.querySelector(":scope > svg");
    if (!map || typeof map.createSVGPoint !== "function") return null;
    const point = map.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const matrix = map.getScreenCTM();
    if (!matrix) return null;
    const local = point.matrixTransform(matrix.inverse());
    const hits = $all(".country.is-visited", map).filter((path) => path.isPointInFill(local));
    if (!hits.length) return null;
    const id = ISO_TO_ID[hits[hits.length - 1].dataset.iso];
    const pin = id ? $(`.map-pin[data-id="${id}"]`) : null;
    return pin && !pin.hidden ? pin : null;
  };

  const pinFromMapClick = (event) => {
    const fromTriangle = trianglePin(event);
    if (fromTriangle) return fromTriangle;
    const fromLabel = labelPin(event);
    if (fromLabel) return fromLabel;
    const fromCountry = countryPin(event);
    if (fromCountry) return fromCountry;
    return nearestPin(event, 18);
  };

  stage.addEventListener("pointerdown", rememberScroll);
  chips.addEventListener("pointerdown", rememberScroll);

  stage.addEventListener("click", (event) => {
    const keyedPin = event.detail === 0 ? event.target.closest(".map-pin") : null;
    const pin = keyedPin && !keyedPin.hidden ? keyedPin : pinFromMapClick(event);
    if (!pin) return;
    event.stopPropagation();
    if (state.activePin === pin && pin.dataset.locked === "true") {
      pin.dataset.locked = "false";
      hideTip();
    } else {
      showTip(pin);
      pin.dataset.locked = "true";
    }
    if (event.detail !== 0 && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    holdScroll();
  });

  $(".map-tip-close").addEventListener("click", (event) => {
    event.stopPropagation();
    hideTip();
  });

  $(".map-tip").addEventListener("click", (event) => {
    const link = event.target.closest("a.map-tip-date");
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    let id = (link.getAttribute("href") || "").slice(1);
    if (link.textContent.trim() === "Apr 19" && window.matchMedia("(max-width: 1024px)").matches) {
      id = "jump-april-highlight";
    }
    hideTip();
    jumpToHighlight(id);
  });

  chips.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-id]");
    if (button) activate(button.dataset.id);
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".map-card")) hideTip();
  });

  const syncPinLabels = () => {
    const compact = window.matchMedia("(max-width: 768px)").matches;
    $all(".map-pin").forEach((pin) => {
      const data = meta.pins.find((item) => item.id === pin.dataset.id);
      const label = pin.querySelector(".pin-label");
      label.textContent = compact && data.id === "uk" ? "UK" : data.label;
    });
  };

  window.addEventListener("resize", () => {
    if (state.meta) {
      syncPinLabels();
      placePins();
    }
  });

  syncPinLabels();

  applyView();
}

function loadVimeoApi() {
  return new Promise((resolve, reject) => {
    if (window.Vimeo && window.Vimeo.Player) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src="https://player.vimeo.com/api/player.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Vimeo player failed to load")));
      if (window.Vimeo && window.Vimeo.Player) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://player.vimeo.com/api/player.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Vimeo player failed to load"));
    document.head.appendChild(script);
  });
}

function setupVimeoPreview(frame, preview, embedSrc, title, width, height) {
  if (!frame || !preview) return;

  let player = null;
  let loading = null;
  let userPaused = false;
  let autoPaused = false;
  let visibleEnough = false;

  const showPreview = () => {
    preview.hidden = false;
    frame.classList.remove("is-playing");
  };

  const hidePreview = () => {
    preview.hidden = true;
    frame.classList.add("is-playing");
  };

  const ensurePlayer = () => {
    if (player) return Promise.resolve(player);
    if (loading) return loading;
    loading = loadVimeoApi().then(() => {
      const iframe = document.createElement("iframe");
      iframe.src = embedSrc;
      iframe.width = width;
      iframe.height = height;
      iframe.title = title;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.setAttribute("allowfullscreen", "");
      frame.insertBefore(iframe, preview);
      player = new Vimeo.Player(iframe);
      player.on("pause", () => {
        if (autoPaused || !visibleEnough) return;
        player.getEnded().then((ended) => {
          if (!ended) userPaused = true;
        }).catch(() => {
          userPaused = true;
        });
      });
      player.on("play", () => {
        userPaused = false;
        autoPaused = false;
      });
      return player.ready().then(() => player);
    }).catch((error) => {
      loading = null;
      player = null;
      throw error;
    });
    return loading;
  };

  const playMuted = () => ensurePlayer().then((readyPlayer) => {
    hidePreview();
    autoPaused = false;
    return readyPlayer.setMuted(true)
      .then(() => readyPlayer.setLoop(false))
      .then(() => readyPlayer.play());
  }).catch(() => {
    showPreview();
  });

  const pauseForScroll = () => {
    if (!player) return;
    autoPaused = true;
    player.pause().catch(() => {});
  };

  preview.addEventListener("click", () => {
    userPaused = false;
    ensurePlayer().then((readyPlayer) => {
      hidePreview();
      return readyPlayer.play();
    }).catch(() => {
      showPreview();
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      const nowVisible = entry.intersectionRatio >= 0.5;
      if (nowVisible && !visibleEnough) {
        visibleEnough = true;
        if (!userPaused) playMuted();
      } else if (!nowVisible && visibleEnough) {
        visibleEnough = false;
        pauseForScroll();
      }
    }, { threshold: [0, 0.5, 1] });
    observer.observe(frame);
  }
}

function setupAsiaVideoPreview() {
  setupVimeoPreview(
    $(".asia-video"),
    $(".asia-video-preview"),
    "https://player.vimeo.com/video/49321691?h=b561979a75&dnt=1&muted=1&autoplay=0&loop=1&playsinline=1&controls=1",
    "Devi Dance",
    560,
    318
  );
}

function setupTriyoga46Video() {
  setupVimeoPreview(
    $(".triyoga46-player"),
    $(".triyoga46-preview"),
    "https://player.vimeo.com/video/1258701067?h=29a1bd86d2&dnt=1&muted=1&autoplay=0&loop=1&playsinline=1&controls=1",
    "TriYoga 46",
    560,
    317
  );
}

setupNav();
setupBackToTop();
setupLightbox();
setupSepOctEyebrowFit();
setupAsiaVideoPreview();
setupTriyoga46Video();
setupMap().catch((error) => {
  const stage = $(".map-stage");
  if (stage) stage.textContent = "The travel map could not be loaded.";
  console.error(error);
});
