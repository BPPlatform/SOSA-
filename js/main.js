const MAIL = { user: "mishavdk", domain: "gmail.com", subject: "Enquiry via sosabv.com" };

/* SOSA BV. Plain JavaScript, no libraries, no tracking. The page works fully without it. */
(() => {
  "use strict";

  const root = document.documentElement;
  const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  const canObserve = "IntersectionObserver" in window;

  /* Email links: the address is only assembled here, so it never sits in the HTML as text */
  const mailto = `mailto:${MAIL.user}@${MAIL.domain}?subject=${encodeURIComponent(MAIL.subject)}`;
  document.querySelectorAll(".js-mail").forEach((link) => {
    link.href = mailto;
  });

  /* Footer year */
  const year = String(new Date().getFullYear());
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = year;
  });

  /* Header: transparent at the top, solid after 40px of scroll */
  const header = document.querySelector(".site-header");
  if (header) {
    let queued = false;
    const sync = () => {
      queued = false;
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(sync);
      }
    }, { passive: true });
    sync();
  }

  /* Intro overlay: first visit per browser session. CSS runs the animation; a click or any key skips it */
  const intro = document.querySelector(".intro");
  if (intro) {
    let seen = false;
    try {
      seen = sessionStorage.getItem("sosa-intro") === "1";
      sessionStorage.setItem("sosa-intro", "1");
    } catch (error) {
      /* Storage blocked: just play it */
    }
    if (seen || !motionOK || getComputedStyle(intro).display === "none") {
      intro.remove();
    } else {
      const skipOn = ["pointerdown", "keydown", "wheel", "touchstart"];
      const close = () => {
        intro.remove();
        skipOn.forEach((type) => window.removeEventListener(type, close, true));
      };
      skipOn.forEach((type) => window.addEventListener(type, close, { capture: true, passive: true }));
      intro.addEventListener("animationend", (event) => {
        if (event.animationName === "intro-out") close();
      });
    }
  }

  /* Reveal on scroll. Only content that starts below the fold is hidden, so nothing visible ever blinks */
  if (motionOK && canObserve) {
    const below = [...document.querySelectorAll(".reveal")].filter(
      (el) => el.getBoundingClientRect().top >= window.innerHeight
    );
    const revealer = new IntersectionObserver((entries) => {
      const stagger = new Map();
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const step = stagger.get(el.parentElement) || 0;
        stagger.set(el.parentElement, step + 1);
        el.style.setProperty("--d", `${step * 80}ms`);
        el.classList.replace("is-pending", "is-in");
        revealer.unobserve(el);
      });
    }, { threshold: 0.15 });
    below.forEach((el) => {
      el.classList.add("is-pending");
      revealer.observe(el);
    });

    /* A fast jump can carry content past the viewport between two checks. Show anything already above it */
    let sweepQueued = false;
    const sweep = () => {
      sweepQueued = false;
      document.querySelectorAll(".reveal.is-pending").forEach((el) => {
        if (el.getBoundingClientRect().bottom < 0) {
          el.classList.replace("is-pending", "is-in");
          revealer.unobserve(el);
        }
      });
    };
    window.addEventListener("scroll", () => {
      if (!sweepQueued) {
        sweepQueued = true;
        setTimeout(sweep, 150);
      }
    }, { passive: true });
  }

  /* Text scramble on pillar titles and section labels, once each. Screen readers get the clean text */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const DURATION = 600;

  const scramble = (el) => {
    const text = el.textContent;
    const clean = document.createElement("span");
    const shown = document.createElement("span");
    clean.className = "sr-only";
    clean.textContent = text;
    shown.setAttribute("aria-hidden", "true");
    el.replaceChildren(clean, shown);

    const draw = (t) => {
      let out = "";
      for (let i = 0; i < text.length; i += 1) {
        const settleAt = DURATION * (0.3 + (0.7 * (i + 1)) / text.length);
        out += text[i] === " " || t >= settleAt
          ? text[i]
          : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      shown.textContent = out;
    };

    const start = performance.now();
    let lastSwap = 0;
    const frame = (now) => {
      const t = now - start;
      if (t >= DURATION) {
        el.textContent = text;
        return;
      }
      if (t - lastSwap >= 50) {
        lastSwap = t;
        draw(t);
      }
      requestAnimationFrame(frame);
    };
    draw(0);
    requestAnimationFrame(frame);
  };

  if (motionOK && canObserve) {
    const scrambler = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        scrambler.unobserve(entry.target);
        scramble(entry.target);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll("[data-scramble]").forEach((el) => scrambler.observe(el));
  }

  root.classList.add("js-ready");
})();
