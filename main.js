(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealTargets = document.querySelectorAll(
    ".about .section__lede, .panel, .pipeline .section__lede, .pipe__stage, .pipe__clock, .work .section__lede, .work-item, .repos__inner, .contact__inner"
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

    revealTargets.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 0.04, 0.28)}s`;
      observer.observe(el);
    });

    // Safety: never leave mid-page content half-hidden after first paint window.
    window.setTimeout(() => {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    }, 4000);
  }

  const stages = Array.from(document.querySelectorAll(".pipe__stage"));
  const fill = document.getElementById("pipe-fill");
  const val = document.getElementById("pipe-val");
  const pipe = document.getElementById("pipe");

  if (!stages.length || !fill || !val || !pipe) return;

  const pad = (n) => String(n).padStart(2, "0");

  const setStage = (activeIndex) => {
    stages.forEach((stage, i) => {
      stage.classList.toggle("is-active", i === activeIndex);
      stage.classList.toggle("is-done", i < activeIndex);
    });
    const pct = ((activeIndex + 1) / stages.length) * 100;
    fill.style.width = `${pct}%`;
    val.textContent = `${pad(activeIndex + 1)} / ${pad(stages.length)}`;
  };

  setStage(0);

  if (reduceMotion) {
    stages.forEach((stage, i) => {
      stage.addEventListener("click", () => setStage(i));
      stage.style.cursor = "pointer";
    });
    return;
  }

  const syncFromScroll = () => {
    const rect = pipe.getBoundingClientRect();
    const viewH = window.innerHeight || 1;
    const start = viewH * 0.65;
    const end = viewH * 0.25;
    const progress = (start - rect.top) / (start - end + rect.height * 0.55);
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

  stages.forEach((stage, i) => {
    stage.addEventListener("click", () => setStage(i));
    stage.style.cursor = "pointer";
  });

  syncFromScroll();
})();
