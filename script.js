/* ===============================================================
   LIAW KAI FAN — Cinematic interactions (vanilla JS)
   =============================================================== */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const stage = document.getElementById("stage");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ---------------------------------------------------------------
   Intro loader
   --------------------------------------------------------------- */
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loader-fill");
const loaderCount = document.getElementById("loader-count");

function runLoader() {
  if (!loader) return;
  const duration = reduceMotion ? 200 : 1500;
  const start = performance.now();

  function tick(now) {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * 100);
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
   Navigation + header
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
   Scroll progress + header state + pinned experience
   --------------------------------------------------------------- */
const progressBar = document.getElementById("scroll-progress");
const expPin = document.querySelector(".exp-pin");
const expTrack = document.getElementById("exp-track");
const expBar = document.getElementById("exp-bar");
const expTabs = [...document.querySelectorAll(".exp-tab")];

function setActiveExpTab(index) {
  expTabs.forEach((tab, i) => {
    tab.classList.toggle("is-active", i === index);
    tab.setAttribute("aria-selected", String(i === index));
  });
}

expTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const index = Number(tab.dataset.exp);
    if (window.innerWidth > 900 && !reduceMotion) {
      const travel = expPin.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: expPin.offsetTop + (index / Math.max(expTabs.length - 1, 1)) * travel,
        behavior: "smooth",
      });
    } else {
      document.querySelector(`[data-exp-card="${index}"]`)?.scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
      setActiveExpTab(index);
    }
  });
});

function updateScroll() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
  if (progressBar) progressBar.style.width = `${clamp(ratio * 100, 0, 100)}%`;
  header?.classList.toggle("is-scrolled", window.scrollY > 40);

  const hero = document.getElementById("hero");
  if (hero && !reduceMotion && window.scrollY < window.innerHeight * 1.2) {
    const y = window.scrollY;
    const p = clamp(y / window.innerHeight, 0, 1);
    const title = hero.querySelector(".hero-title");
    const backdrop = hero.querySelector(".hero-backdrop");
    if (title) {
      title.style.transform = `translateY(${y * 0.22}px) scale(${1 - p * 0.08})`;
      title.style.opacity = String(1 - p * 0.95);
    }
    if (stage) {
      stage.style.transform = `translateY(${y * 0.1}px) scale(${1 - p * 0.12})`;
      stage.style.opacity = String(1 - p * 0.75);
    }
    if (backdrop) {
      backdrop.style.transform = `translateX(-50%) translateY(${y * 0.16}px)`;
    }
  }

  if (expPin && expTrack && window.innerWidth > 900 && !reduceMotion) {
    const rect = expPin.getBoundingClientRect();
    const travel = expPin.offsetHeight - window.innerHeight;
    const progress = clamp(-rect.top / Math.max(travel, 1), 0, 1);
    const maxX = Math.max(0, expTrack.scrollWidth - window.innerWidth);
    expTrack.style.transform = `translate3d(${-maxX * progress}px, 0, 0)`;
    if (expBar) expBar.style.width = `${progress * 100}%`;
    setActiveExpTab(progress > 0.5 ? 1 : 0);
  }
}

window.addEventListener("scroll", updateScroll, { passive: true });
window.addEventListener("resize", updateScroll);
updateScroll();

/* ---------------------------------------------------------------
   Reveal on scroll + active nav
   --------------------------------------------------------------- */
const revealItems = document.querySelectorAll("[data-reveal]");
const navLinks = [...document.querySelectorAll(".nav-menu a[href^='#'], .section-rail a[href^='#']")];

document.querySelectorAll("[data-stagger]").forEach((group) => {
  group.querySelectorAll("[data-reveal]").forEach((item, index) => {
    item.style.transitionDelay = `${index * 0.12}s`;
  });
});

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
} else {
  revealItems.forEach((item) => item.classList.add("is-revealed"));
}

/* ---------------------------------------------------------------
   Count-up stats
   --------------------------------------------------------------- */
const stats = document.querySelectorAll("[data-count]");
if ("IntersectionObserver" in window && !reduceMotion) {
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const decimals = Number(el.dataset.decimals || 0);
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        const duration = 1400;

        function count(now) {
          const p = clamp((now - start) / duration, 0, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
        statObserver.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  stats.forEach((stat) => statObserver.observe(stat));
} else {
  stats.forEach((el) => {
    el.textContent = parseFloat(el.dataset.count).toFixed(Number(el.dataset.decimals || 0)) + (el.dataset.suffix || "");
  });
}

/* ---------------------------------------------------------------
   Ambient particle field
   --------------------------------------------------------------- */
const canvas = document.getElementById("particles");
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  let particles = [];
  let width = 0;
  let height = 0;
  let mouseX = 0;
  let mouseY = 0;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    const count = Math.min(110, Math.floor((width * height) / 16000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      alpha: Math.random() * 0.5 + 0.15,
    }));
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  window.addEventListener(
    "mousemove",
    (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    },
    { passive: true }
  );

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.hypot(dx, dy);
      let ox = 0;
      let oy = 0;
      if (dist < 140 && dist > 0) {
        ox = (dx / dist) * (140 - dist) * 0.035;
        oy = (dy / dist) * (140 - dist) * 0.035;
      }

      ctx.beginPath();
      ctx.arc(p.x + ox, p.y + oy, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(drawParticles);
  }
  requestAnimationFrame(drawParticles);
}

/* ---------------------------------------------------------------
   Rotating 3D carousel with drag
   --------------------------------------------------------------- */
const carousel = document.getElementById("carousel");
if (carousel && !reduceMotion) {
  let rotation = 0;
  let velocity = 0.11;
  let dragging = false;
  let lastX = 0;

  function spin() {
    if (!dragging) {
      rotation += velocity;
      velocity += (0.11 - velocity) * 0.02;
    }
    carousel.style.transform = `rotateY(${rotation}deg)`;
    requestAnimationFrame(spin);
  }
  requestAnimationFrame(spin);

  stage?.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    stage.setPointerCapture?.(event.pointerId);
  });
  stage?.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const delta = event.clientX - lastX;
    rotation += delta * 0.35;
    velocity = delta * 0.12;
    lastX = event.clientX;
  });
  const stopDrag = () => { dragging = false; };
  stage?.addEventListener("pointerup", stopDrag);
  stage?.addEventListener("pointercancel", stopDrag);
  stage?.addEventListener("pointerleave", stopDrag);
}

/* ---------------------------------------------------------------
   Custom cursor
   --------------------------------------------------------------- */
const dot = document.getElementById("cursor-dot");
const ring = document.getElementById("cursor-ring");
if (dot && ring && finePointer && !reduceMotion) {
  document.body.classList.add("has-custom-cursor");
  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;

  window.addEventListener(
    "mousemove",
    (event) => {
      mx = event.clientX;
      my = event.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    },
    { passive: true }
  );

  function followCursor() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(followCursor);
  }
  requestAnimationFrame(followCursor);

  document.querySelectorAll("a, button, .stage, .tilt").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("is-active"));
    el.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
  });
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
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-py * 9}deg) rotateY(${px * 9}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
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
    words.forEach((word, index) => {
      word.classList.toggle("is-lit", index / words.length < progress);
    });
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
