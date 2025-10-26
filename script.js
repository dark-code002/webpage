/**
 * ThriftVally - Enhanced JavaScript
 * Midnight Blue & Gold Theme
 */
"use strict";

// Helpers
const qs = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));
const on = (el, evt, cb, opts) => el && el.addEventListener(evt, cb, opts);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Smooth anchors (with nav offset)
const navbar = qs(".navbar");
const NAV_HEIGHT = () => (navbar ? navbar.offsetHeight : 80);

qsa('a[href^="#"]').forEach((anchor) => {
  on(anchor, "click", (e) => {
    const hash = anchor.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = qs(hash);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT() - 8;
    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });

    // a11y focus
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
});

// Navbar scroll effects (shadow; hide disabled to avoid confusion)
let lastScrollY = 0;
function handleScroll() {
  const y = window.pageYOffset || document.documentElement.scrollTop;
  if (navbar) {
    navbar.classList.toggle("is-scrolled", y > 8);
    // If you want hide-on-scroll later, uncomment:
    // if (y > 120 && y > lastScrollY + 4) navbar.classList.add("nav-hide");
    // else if (y < lastScrollY - 4) navbar.classList.remove("nav-hide");
  }
  updateActiveNav();
  lastScrollY = y;
}
on(window, "scroll", handleScroll, { passive: true });
handleScroll();

// Video logo performance
const heroVideo = qs(".logo-video");
if (heroVideo) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => (e.isIntersecting ? heroVideo.play().catch(() => {}) : heroVideo.pause())),
    { threshold: 0.5 }
  );
  io.observe(heroVideo);
  document.addEventListener("visibilitychange", () => (document.hidden ? heroVideo.pause() : heroVideo.play().catch(() => {})));
}

// Search + suggestions (recents)
const searchContainer = qs(".search-container");
const searchInput = qs(".search-input");
const searchButton = qs(".search-button");
const citySelect = qs(".city-select");

const RECENT_KEY = "tv_recent_searches";
const CITY_KEY = "tv_city";
const TRENDING = ["Oversized tees", "Sarees", "Denim jackets", "Kurta sets", "Y2K", "Plus-size"];

function getRecents() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; } }
function saveRecent(q) {
  const query = q.trim();
  if (!query) return;
  let items = getRecents().filter((x) => x.toLowerCase() !== query.toLowerCase());
  items.unshift(query);
  localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 5)));
}

// City persistence
if (citySelect) {
  const saved = localStorage.getItem(CITY_KEY);
  if (saved) citySelect.value = saved;
  on(citySelect, "change", () => localStorage.setItem(CITY_KEY, citySelect.value));
}

let suggBox;
function ensureSuggBox() {
  if (!searchContainer) return null;
  if (!suggBox) {
    suggBox = document.createElement("ul");
    suggBox.className = "search-suggestions";
    suggBox.setAttribute("role", "listbox");
    suggBox.hidden = true;
    searchContainer.appendChild(suggBox);
  }
  return suggBox;
}
let activeIndex = -1;

function renderSuggestions(list) {
  const box = ensureSuggBox();
  if (!box) return;
  box.innerHTML = "";
  activeIndex = -1;

  if (!list || !list.length) { box.hidden = true; return; }

  list.forEach((text) => {
    const li = document.createElement("li");
    li.className = "suggestion-item";
    li.textContent = text;
    li.setAttribute("role", "option");
    li.tabIndex = 0;
    li.addEventListener("mousedown", (e) => {
      e.preventDefault();
      searchInput.value = text;
      handleSearch();
    });
    box.appendChild(li);
  });
  box.hidden = false;
}
function showDefaultSuggestions() {
  const recents = getRecents();
  const combined = [...recents, ...TRENDING.filter((t) => !recents.includes(t))].slice(0, 6);
  renderSuggestions(combined);
}
function filterSuggestions(query) {
  const q = query.trim().toLowerCase();
  const pool = [...new Set([...getRecents(), ...TRENDING])];
  renderSuggestions(pool.filter((i) => i.toLowerCase().includes(q)).slice(0, 6));
}

function handleSearch() {
  const query = searchInput?.value.trim();
  if (!query) return;
  saveRecent(query);
  renderSuggestions([]);

  // Demo: scroll to shops and show alert (replace with actual search)
  const shops = qs("#shops");
  if (shops) {
    const top = shops.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT() - 8;
    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
  alert(`Searching for: ${query}${citySelect ? ` in ${citySelect.value}` : ""}`);
}

if (searchInput && searchButton) {
  on(searchInput, "focus", showDefaultSuggestions);
  on(searchInput, "input", () => (searchInput.value ? filterSuggestions(searchInput.value) : showDefaultSuggestions()));
  on(searchInput, "keydown", (e) => {
    const items = qsa(".suggestion-item", ensureSuggBox());
    if (!items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); activeIndex = (activeIndex + 1) % items.length; }
    else if (e.key === "ArrowUp") { e.preventDefault(); activeIndex = (activeIndex - 1 + items.length) % items.length; }
    else if (e.key === "Enter") {
      if (activeIndex >= 0) { e.preventDefault(); searchInput.value = items[activeIndex].textContent || ""; }
      handleSearch(); return;
    } else return;
    items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
  });
  on(searchInput, "blur", () => setTimeout(() => { if (suggBox) suggBox.hidden = true; }, 120));
  on(searchButton, "click", handleSearch);
}

// Chips quick search
qsa(".chip").forEach((chip) =>
  on(chip, "click", () => {
    const q = chip.getAttribute("data-query") || chip.textContent || "";
    if (searchInput) searchInput.value = q;
    handleSearch();
  })
);

// Animated counters
function animateCounter(element, target) {
  if (prefersReducedMotion) { element.textContent = target.toLocaleString("en-IN"); return; }
  const duration = 1600, increment = target / (duration / 16);
  let current = 0;
  const step = () => {
    current += increment;
    if (current >= target) { element.textContent = target.toLocaleString("en-IN"); return; }
    element.textContent = Math.floor(current).toLocaleString("en-IN");
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
(function observeCounters() {
  const counters = qsa("[data-count]");
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const target = parseInt(e.target.getAttribute("data-count"), 10);
        animateCounter(e.target, target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach((el) => io.observe(el));
})();

// Card entrance animations
function animateCards(selector) {
  if (prefersReducedMotion) return;
  const cards = qsa(selector);
  if (!cards.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        el.style.transition = "all 0.6s ease-out " + idx * 0.06 + "s";
        io.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
  cards.forEach((el) => { el.style.opacity = "0"; el.style.transform = "translateY(30px)"; io.observe(el); });
}
[".shop-card", ".spotlight-card", ".testimonial-card", ".category-card", ".step-card"].forEach(animateCards);

// Active nav highlight
const sections = qsa("section[id]");
const navLinks = qsa(".nav-link");
function updateActiveNav() {
  const y = window.scrollY + NAV_HEIGHT() + 16;
  let currentId = "";
  sections.forEach((sec) => {
    const top = sec.offsetTop, bottom = top + sec.offsetHeight;
    if (y >= top && y < bottom) currentId = sec.id;
  });
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentId}`;
    link.classList.toggle("active", isActive);
    link.setAttribute("aria-current", isActive ? "page" : "false");
  });
}
updateActiveNav();

// Category visual feedback
qsa(".category-card").forEach((card) => {
  on(card, "click", () => {
    qsa(".category-card").forEach((c) => c.classList.remove("is-active"));
    card.classList.add("is-active");
    const name = card.querySelector(".category-name")?.textContent?.trim();
    console.log("Selected category:", name || "");
    setTimeout(() => card.classList.remove("is-active"), 1000);
  });
});

// Buttons
qsa(".btn-register, .btn-register-big").forEach((btn) =>
  on(btn, "click", () => alert("🚀 Register Your Shop feature coming soon!\n\nJoin 320+ verified thrift stores."))
);
on(qs(".btn-login"), "click", () => alert("🔐 Login feature coming soon!"));

// Console branding
console.log("%c🎨 ThriftVally", "color:#3b82f6;font-size:28px;font-weight:bold;");
console.log("%c✨ Midnight Blue & Gold Theme", "color:#fbbf24;font-size:14px;font-weight:600;");
console.log("%c💙 India's Premier Verified Thrift Marketplace", "color:#60a5fa;font-size:12px;");

// Footer social icons ripple
(function () {
  const icons = document.querySelectorAll(".social-icon");
  if (!icons.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function spawnRipple(e, center = false) {
    if (prefersReduced) return;

    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height); // fill the circle

    // Click coordinates relative to the icon
    let x = rect.width / 2, y = rect.height / 2;
    if (!center && e.clientX && e.clientY) {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    // Create ripple node
    const r = document.createElement("span");
    r.className = "ripple";
    // Pass coordinates and diameter via CSS vars
    r.style.setProperty("--rx", x + "px");
    r.style.setProperty("--ry", y + "px");
    r.style.setProperty("--rd", size + "px");

    // Clean up previous ripples if any
    el.querySelectorAll(".ripple").forEach(n => n.remove());
    el.appendChild(r);

    // Remove after animation
    r.addEventListener("animationend", () => r.remove());
  }

  icons.forEach((el) => {
    // Mouse click
    el.addEventListener("click", (e) => {
      // show ripple
      spawnRipple(e, false);
      // prevent jump to top for placeholder links
      const href = el.getAttribute("href") || "";
      if (href === "#" || href.trim() === "") e.preventDefault();
    });

    // Keyboard (Enter/Space) — ripple from center
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        spawnRipple({ currentTarget: el }, true);
      }
    });
  });
})();


