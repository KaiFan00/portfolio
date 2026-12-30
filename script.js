/* ===============================================================
   LIAW KAI FAN — Interactions (single animation loop)
   =============================================================== */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const stage = document.getElementById("stage");
const hero = document.getElementById("hero");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

let heroVisible = true;
let scrollQueued = false;

/* ---------------------------------------------------------------
   Intro loader
   --------------------------------------------------------------- */
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loader-fill");
const loaderCount = document.getElementById("loader-count");

function runLoader() {
  if (!loader) return;
  const duration = reduceMotion ? 200 : 1250;
  const start = performance.now();

  function tick(now) {
    const progress = clamp((now - start) / duration, 0, 1);
    const value = Math.round((1 - Math.pow(1 - progress, 3)) * 100);
    if (loaderFill) loaderFill.style.width = `${value}%`;
    if (loaderCount) loaderCount.textContent = value;
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      loader.classList.add("is-done");
      document.body.classList.add("is-loaded");
    }
  }
  requestAnimationFrame(tick);
}
runLoader();

/* ---------------------------------------------------------------
   Navigation
   --------------------------------------------------------------- */
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
const header = document.querySelector(".site-header");

function closeMenu() {
  navMenu?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Open menu");
}

navToggle?.addEventListener("click", () => {
  const open = navMenu?.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(Boolean(open)));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
navMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

/* ---------------------------------------------------------------
   Scroll progress, header state, hero parallax (rAF-throttled)
   --------------------------------------------------------------- */
const progressBar = document.getElementById("scroll-progress");
const heroTitle = hero?.querySelector(".hero-title");
const heroBackdrop = hero?.querySelector(".hero-backdrop");

function updateScroll() {
  scrollQueued = false;
  const y = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) {
    progressBar.style.width = `${clamp(scrollable > 0 ? (y / scrollable) * 100 : 0, 0, 100)}%`;
  }
  header?.classList.toggle("is-scrolled", y > 40);

  if (hero && !reduceMotion && y < window.innerHeight * 1.2) {
    const p = clamp(y / window.innerHeight, 0, 1);
    if (heroTitle) {
      heroTitle.style.transform = `translate3d(0, ${y * 0.22}px, 0) scale(${1 - p * 0.08})`;
      heroTitle.style.opacity = String(1 - p * 0.95);
    }
    if (stage) {
      stage.style.transform = `translate3d(0, ${y * 0.1}px, 0) scale(${1 - p * 0.12})`;
      stage.style.opacity = String(1 - p * 0.75);
    }
    if (heroBackdrop) {
      heroBackdrop.style.transform = `translate3d(-50%, ${y * 0.16}px, 0)`;
    }
  }
}

function queueScroll() {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  }
}
window.addEventListener("scroll", queueScroll, { passive: true });
window.addEventListener("resize", queueScroll);
updateScroll();

/* ---------------------------------------------------------------
   Reveal on scroll + active nav
   --------------------------------------------------------------- */
const revealItems = document.querySelectorAll("[data-reveal]");
const navLinks = [...document.querySelectorAll(".nav-menu a[href^='#'], .section-rail a[href^='#']")];

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  revealItems.forEach((item) => revealObserver.observe(item));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));

  if (hero) {
    new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting;
        window.dispatchEvent(new CustomEvent("hero-visibility", { detail: heroVisible }));
      },
      { threshold: 0 }
    ).observe(hero);
  }
} else {
  revealItems.forEach((item) => item.classList.add("is-revealed"));
}

/* ---------------------------------------------------------------
   Single animation loop: particles + carousel + cursor
   --------------------------------------------------------------- */
const canvas = document.getElementById("particles");
const carousel = document.getElementById("carousel");
const dot = document.getElementById("cursor-dot");
const ring = document.getElementById("cursor-ring");
const useCursor = dot && ring && finePointer && !reduceMotion;
if (useCursor) document.body.classList.add("has-custom-cursor");

let ctx = null;
let particles = [];
let width = 0;
let height = 0;
let mouseX = -999;
let mouseY = -999;
let rx = -100;
let ry = -100;
let rotation = 0;
let spinVelocity = 0.11;
let dragging = false;
let lastDragX = 0;

if (canvas && !reduceMotion) {
  ctx = canvas.getContext("2d");
  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    const count = Math.min(70, Math.floor((width * height) / 24000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      alpha: Math.random() * 0.45 + 0.15,
    }));
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
}

window.addEventListener(
  "mousemove",
  (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (useCursor) {
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    }
  },
  { passive: true }
);

if (carousel && stage && !reduceMotion) {
  stage.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastDragX = event.clientX;
    stage.setPointerCapture?.(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const delta = event.clientX - lastDragX;
    rotation += delta * 0.35;
    spinVelocity = delta * 0.12;
    lastDragX = event.clientX;
  });
  const stopDrag = () => { dragging = false; };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
  stage.addEventListener("pointerleave", stopDrag);
}

if (useCursor) {
  document.querySelectorAll("a, button, .stage").forEach((element) => {
    element.addEventListener("mouseenter", () => ring.classList.add("is-active"));
    element.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
  });
}

if (!reduceMotion) {
  function frame() {
    const active = !document.hidden && heroVisible;

    if (active && ctx && particles.length) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.hypot(dx, dy);
        let ox = 0;
        let oy = 0;
        if (dist < 130 && dist > 0) {
          ox = (dx / dist) * (130 - dist) * 0.03;
          oy = (dy / dist) * (130 - dist) * 0.03;
        }
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
      }
    }

    if (active && carousel) {
      if (!dragging) {
        rotation += spinVelocity;
        spinVelocity += (0.11 - spinVelocity) * 0.02;
      }
      carousel.style.transform = `rotateY(${rotation}deg)`;
    }

    if (useCursor) {
      rx += (mouseX - rx) * 0.18;
      ry += (mouseY - ry) * 0.18;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------------------------------------------------------------
   Magnetic buttons + tilt cards
   --------------------------------------------------------------- */
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-py * 9}deg) rotateY(${px * 9}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
}

/* ---------------------------------------------------------------
   Scroll-lit About statement
   --------------------------------------------------------------- */
const statement = document.getElementById("about-statement");
if (statement) {
  function wrapWords(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (/^\s+$/.test(part)) {
            fragment.appendChild(document.createTextNode(part));
          } else if (part) {
            const span = document.createElement("span");
            span.className = "word";
            span.textContent = part;
            fragment.appendChild(span);
          }
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        wrapWords(child);
      }
    });
  }
  wrapWords(statement);
  const words = [...statement.querySelectorAll(".word")];

  function lightWords() {
    const rect = statement.getBoundingClientRect();
    const progress = clamp(
      (window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.35),
      0,
      1
    );
    words.forEach((word, index) => word.classList.toggle("is-lit", index / words.length < progress));
  }
  window.addEventListener("scroll", lightWords, { passive: true });
  window.addEventListener("resize", lightWords);
  lightWords();
}

/* ---------------------------------------------------------------
   Skills spotlight
   --------------------------------------------------------------- */
const skillRows = [...document.querySelectorAll(".skill-row")];
const skillPanels = [...document.querySelectorAll(".spotlight-panel")];

function setActiveSkill(index) {
  skillRows.forEach((row, i) => {
    row.classList.toggle("is-active", i === index);
    row.setAttribute("aria-selected", String(i === index));
  });
  skillPanels.forEach((panel, i) => panel.classList.toggle("is-active", i === index));
}

skillRows.forEach((row, index) => {
  row.addEventListener("click", () => setActiveSkill(index));
  row.addEventListener("focus", () => setActiveSkill(index));
  if (finePointer) row.addEventListener("mouseenter", () => setActiveSkill(index));
});

/* ---------------------------------------------------------------
   Copy email + live Kuching time + contact glow
   --------------------------------------------------------------- */
const copyButton = document.getElementById("copy-email");
const copyLabel = document.getElementById("copy-label");
let copyTimer;

copyButton?.addEventListener("click", async () => {
  const email = copyButton.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const helper = document.createElement("textarea");
    helper.value = email;
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }
  copyButton.classList.add("is-copied");
  if (copyLabel) copyLabel.textContent = "COPIED ✓";
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyButton.classList.remove("is-copied");
    if (copyLabel) copyLabel.textContent = "EMAIL";
  }, 2200);
});

const timeEl = document.getElementById("kuching-time");
function updateKuchingTime() {
  if (!timeEl) return;
  timeEl.textContent = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuching",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}
updateKuchingTime();
setInterval(updateKuchingTime, 30000);

document.querySelectorAll(".glow-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

/* ---------------------------------------------------------------
   Footer year
   --------------------------------------------------------------- */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
