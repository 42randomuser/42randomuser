(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Ensure live background exists on every page */
  if (!document.querySelector(".bg-live")) {
    const bg = document.createElement("div");
    bg.className = "bg-live";
    bg.setAttribute("aria-hidden", "true");
    bg.innerHTML =
      '<div class="bg-live__orb bg-live__orb--a"></div><div class="bg-live__orb bg-live__orb--b"></div><div class="bg-live__orb bg-live__orb--c"></div><div class="bg-live__grid"></div><div class="bg-live__haze"></div>';
    document.body.prepend(bg);
  }
  if (reduceMotion) document.documentElement.classList.add("reduce-motion");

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
      "a, button, .pipe__stage, .work-row, .btn, .topnav__toggle, .skill-node, summary";
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* Reveal */
  const revealTargets = document.querySelectorAll(
    ".reveal-ready, .prose p, .meta-block, .pipe__stage, .work-row, .home-strip__link, .project__body p, .project__tags, .pipe__detail, .skill-tree, .skill-panel, .section__title, .section__lede, .eyebrow, .contact-block__lede, .project__summary, .project__actions"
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
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    revealTargets.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 0.05, 0.4)}s`;
      observer.observe(el);
    });
    window.setTimeout(() => {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    }, 5000);
  }

  /* Soft parallax on hero focus */
  const focus = document.querySelector(".hero__focus");
  if (focus && finePointer && !reduceMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 12;
        const ny = (e.clientY / window.innerHeight - 0.5) * 8;
        focus.style.translate = `${nx}px ${ny}px`;
      },
      { passive: true }
    );
  }

  /* Skill tree */
  const tree = document.getElementById("skill-tree");
  if (tree) {
    const nodes = Array.from(tree.querySelectorAll(".skill-node"));
    const edges = Array.from(tree.querySelectorAll(".skill-edge"));
    const panelTitle = document.getElementById("skill-panel-title");
    const panelBody = document.getElementById("skill-panel-body");
    const unlockBtn = document.getElementById("skill-unlock-next");
    const unlocked = new Set(["root"]);

    const byId = Object.fromEntries(nodes.map((n) => [n.dataset.id, n]));

    const requirementsMet = (node) => {
      const req = (node.dataset.requires || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      return req.every((id) => unlocked.has(id));
    };

    const syncEdges = () => {
      edges.forEach((edge) => {
        const from = edge.dataset.from;
        const to = edge.dataset.to;
        edge.classList.toggle("is-lit", unlocked.has(from) && unlocked.has(to));
      });
    };

    const setActive = (id) => {
      nodes.forEach((n) => n.classList.toggle("is-active", n.dataset.id === id));
      const node = byId[id];
      if (!node) return;
      if (panelTitle) panelTitle.textContent = node.dataset.title || "";
      if (panelBody) panelBody.textContent = node.dataset.desc || "";
      tree.dataset.active = id;
    };

    const unlockNode = (id) => {
      const node = byId[id];
      if (!node || unlocked.has(id) || !requirementsMet(node)) return false;
      unlocked.add(id);
      node.classList.add("is-unlocked");
      syncEdges();
      setActive(id);
      return true;
    };

    const unlockWave = () => {
      const locked = nodes.filter((n) => !unlocked.has(n.dataset.id) && requirementsMet(n));
      if (!locked.length) {
        if (unlockBtn) unlockBtn.textContent = "Arbre complet";
        return;
      }
      locked.forEach((n, i) => {
        window.setTimeout(() => unlockNode(n.dataset.id), reduceMotion ? 0 : i * 160);
      });
    };

    nodes.forEach((node) => {
      if (unlocked.has(node.dataset.id)) node.classList.add("is-unlocked");
      node.addEventListener("click", () => {
        const id = node.dataset.id;
        if (!unlocked.has(id)) {
          if (!requirementsMet(node)) return;
          unlockNode(id);
          return;
        }
        setActive(id);
      });
    });

    if (unlockBtn) unlockBtn.addEventListener("click", unlockWave);

    syncEdges();
    setActive("root");

    if (!reduceMotion) {
      const auto = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            window.setTimeout(() => unlockWave(), 450);
            window.setTimeout(() => unlockWave(), 1100);
            window.setTimeout(() => unlockWave(), 1800);
            auto.disconnect();
          });
        },
        { threshold: 0.25 }
      );
      auto.observe(tree);
    } else {
      nodes.forEach((n) => {
        unlocked.add(n.dataset.id);
        n.classList.add("is-unlocked");
      });
      syncEdges();
      if (unlockBtn) unlockBtn.textContent = "Arbre complet";
    }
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
