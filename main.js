(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Mobile nav */
  const nav = document.querySelector(".topnav");
  const toggle = document.querySelector(".topnav__toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".topnav__links a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Custom cursor */
  if (finePointer && !reduceMotion) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML =
      '<span class="cursor__ring"></span><span class="cursor__core"></span><span class="cursor__mark">∅</span>';
    document.body.appendChild(cursor);
    document.body.classList.add("has-cursor");

    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let visible = false;

    const render = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx - 20}px, ${cy - 20}px, 0)`;
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);

    window.addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        if (!visible) {
          visible = true;
          cursor.classList.add("is-on");
          cx = x;
          cy = y;
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-on");
      visible = false;
    });

    const hoverSel =
      "a, button, .pipe__stage, .work-row, .btn, .topnav__toggle, summary";
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* Reveal */
  const revealTargets = document.querySelectorAll(
    ".reveal-ready, .prose p, .meta-block, .pipe__stage, .work-row, .home-strip__link, .project__body p, .project__tags, .pipe__detail"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));

  if (reduceMotion) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    revealTargets.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 0.035, 0.25)}s`;
      observer.observe(el);
    });
    window.setTimeout(() => {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    }, 4500);
  }

  /* Pipeline */
  const stages = Array.from(document.querySelectorAll(".pipe__stage"));
  const fill = document.getElementById("pipe-fill");
  const val = document.getElementById("pipe-val");
  const detailTitle = document.getElementById("pipe-detail-title");
  const detailBody = document.getElementById("pipe-detail-body");
  const pipe = document.getElementById("pipe");

  if (!stages.length) return;

  const pad = (n) => String(n).padStart(2, "0");

  const setStage = (activeIndex) => {
    stages.forEach((stage, i) => {
      stage.classList.toggle("is-active", i === activeIndex);
      stage.classList.toggle("is-done", i < activeIndex);
      stage.setAttribute("aria-current", i === activeIndex ? "step" : "false");
    });
    if (fill) fill.style.width = `${((activeIndex + 1) / stages.length) * 100}%`;
    if (val) val.textContent = `${pad(activeIndex + 1)} / ${pad(stages.length)}`;
    const active = stages[activeIndex];
    if (active && detailTitle && detailBody) {
      detailTitle.textContent = active.dataset.title || active.querySelector("h3")?.textContent || "";
      detailBody.textContent = active.dataset.detail || active.querySelector("p")?.textContent || "";
    }
  };

  setStage(0);

  stages.forEach((stage, i) => {
    stage.addEventListener("click", () => setStage(i));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setStage(i);
      }
    });
    stage.tabIndex = 0;
    stage.setAttribute("role", "button");
  });

  if (reduceMotion || !pipe) return;

  const syncFromScroll = () => {
    const rect = pipe.getBoundingClientRect();
    const viewH = window.innerHeight || 1;
    const start = viewH * 0.62;
    const end = viewH * 0.22;
    const progress = (start - rect.top) / (start - end + rect.height * 0.5);
    const clamped = Math.min(1, Math.max(0, progress));
    const index = Math.min(stages.length - 1, Math.floor(clamped * stages.length));
    setStage(index);
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        syncFromScroll();
        ticking = false;
      });
    },
    { passive: true }
  );
  syncFromScroll();
})();
