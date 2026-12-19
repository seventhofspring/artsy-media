/* ==========================================================================
   ARTSY MEDIA — Interactive Choreography & Site Behavior
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Preloader & Entrance Reveal
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");

  const finishPreloader = () => {
    document.body.classList.add("is-ready");
    if (preloader) {
      preloader.classList.add("is-done");
    }
  };

  if (prefersReducedMotion) {
    finishPreloader();
  } else {
    window.addEventListener("load", () => {
      window.setTimeout(finishPreloader, 520);
    });
    window.setTimeout(finishPreloader, 1400);
  }

  /* ------------------------------------------------------------------------
     2. Header State, Scroll Progress & Scroll-Spy
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }

    let currentId = "";
    const offset = scrollY + 180;
    for (const section of sections) {
      if (section.offsetTop <= offset) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === currentId);
    });

    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  const setDrawerOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.classList.toggle("is-open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const next = !mobileDrawer.classList.contains("is-open");
      setDrawerOpen(next);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     4. Subtle Hero Orb Parallax (Desktop fine pointer only)
     ------------------------------------------------------------------------ */
  const parallaxEls = document.querySelectorAll("[data-parallax]");
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches && parallaxEls.length) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateParallax = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      parallaxEls.forEach((el) => {
        const factor = parseFloat(el.dataset.parallax || "0.02");
        const x = currentX * factor * 100;
        const y = currentY * factor * 100;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(animateParallax);
      } else {
        rafId = null;
      }
    };

    window.addEventListener(
      "mousemove",
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        if (!rafId) {
          rafId = window.requestAnimationFrame(animateParallax);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveals (Standard + Dramatic Outburst)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(".reveal, .reveal-outburst");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     6. Campaign Blueprint Filter Tabs & Dossier Modal
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const filterPillBg = document.getElementById("filterPillBg");
  const workCards = Array.from(document.querySelectorAll(".work-card"));

  const positionFilterPill = (btn) => {
    if (!filterPillBg || !btn) return;
    filterPillBg.style.width = `${btn.offsetWidth}px`;
    filterPillBg.style.transform = `translateX(${btn.offsetLeft}px)`;
  };

  const activeFilterBtn = document.querySelector(".filter-btn.active");
  if (activeFilterBtn) {
    window.addEventListener("load", () => positionFilterPill(activeFilterBtn));
    window.addEventListener("resize", () => {
      const current = document.querySelector(".filter-btn.active");
      positionFilterPill(current);
    });
    positionFilterPill(activeFilterBtn);
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      positionFilterPill(btn);

      workCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  const BLUEPRINT_DOSSIERS = {
    "launch-editorial": {
      category: "Blueprint 01 • Brand Launch",
      title: "The Signature Product Introduction",
      subtitle: "Built for brands introducing a flagship offering with editorial restraint.",
      idea:
        "Rather than relying on repetitive unboxing scripts, this format centers on personal creative rituals—pairing the product with a creator’s natural environment, studio habits, and point of view.",
      execution:
        "Coordinated across short-form visual essays, still photography, and long-form captions, with structured usage rights so top storytelling cuts can extend into owned brand channels."
    },
    "ambassador-cohort": {
      category: "Blueprint 02 • Always-On",
      title: "Architectural Ambassador Residency",
      subtitle: "Designed for brands seeking continuity over one-off sponsored posts.",
      idea:
        "Sustained credibility comes from repetition with depth. A curated group of voices lives with your product across multiple seasons, showing how it integrates naturally over time.",
      execution:
        "Multi-month creator collaborations structured around quarterly creative prompts, studio visits, and behind-the-scenes process notes."
    },
    "cultural-salon": {
      category: "Blueprint 03 • Cultural Collab",
      title: "Intimate Cultural Salon & Capsule",
      subtitle: "Turning physical moments into thoughtful documentary media.",
      idea:
        "Private dinners, gallery previews, and tactile gatherings create genuine conversation—giving creators real experiences worth documenting rather than staged talking points.",
      execution:
        "End-to-end guest curation, atmospheric art direction, and staggered post-event dispatches across social and newsletter formats."
    },
    "specialist-education": {
      category: "Blueprint 04 • Brand Launch",
      title: "Credible Craft & Efficacy Series",
      subtitle: "Translating technical or formulation craft into clear, honest storytelling.",
      idea:
        "Discerning audiences want to understand why something works. Pairing domain specialists with minimalist visual editors brings clarity without sacrificing aesthetic tone.",
      execution:
        "Structured educational briefs, ingredient or material breakdowns, and transparent Q&A series tailored to curious buyers."
    }
  };

  const caseModal = document.getElementById("caseModal");
  const modalClose = document.getElementById("modalClose");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalIdea = document.getElementById("modalIdea");
  const modalExecution = document.getElementById("modalExecution");
  let lastTriggerBtn = null;

  const openCaseModal = (caseId, trigger) => {
    const data = BLUEPRINT_DOSSIERS[caseId];
    if (!data || !caseModal) return;
    lastTriggerBtn = trigger || null;

    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalIdea.textContent = data.idea;
    modalExecution.textContent = data.execution;

    caseModal.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => {
      caseModal.classList.add("is-open");
      modalClose?.focus();
    });
  };

  const closeCaseModal = () => {
    if (!caseModal || caseModal.hidden) return;
    caseModal.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      caseModal.hidden = true;
      lastTriggerBtn?.focus();
    }, 260);
  };

  document.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => openCaseModal(btn.dataset.openCase, btn));
  });

  modalClose?.addEventListener("click", closeCaseModal);
  caseModal?.addEventListener("click", (e) => {
    if (e.target === caseModal) closeCaseModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCaseModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     7. Creator Tiers Switcher
     ------------------------------------------------------------------------ */
  const TIER_DATA = {
    architects: {
      badge: "Archetype • Cultural Stature",
      role: "Flagship Brand Positioning",
      title: "Cultural Architects",
      desc: "Directors, stylists, founders, and multi-disciplinary talent whose perspective anchors hero seasonal narratives and sets an unmistakable creative tone.",
      attrs: [
        { label: "Primary Formats", value: "Hero Film, Print/Editorial, Capsule Co-Creation" },
        { label: "Strategic Role", value: "Category positioning & cultural relevance" },
        { label: "Casting Criteria", value: "Creative originality & genuine brand affinity" }
      ]
    },
    editorial: {
      badge: "Archetype • Taste Authority",
      role: "Aesthetic & Narrative Trust",
      title: "Editorial Voices",
      desc: "Visual storytellers, newsletter writers, and design chroniclers trusted by thoughtful communities for considered perspectives and refined curation.",
      attrs: [
        { label: "Primary Formats", value: "Visual Essays, Newsletter Features, Reels Series" },
        { label: "Strategic Role", value: "Brand consideration & narrative depth" },
        { label: "Casting Criteria", value: "Editorial consistency & community dialogue" }
      ]
    },
    specialists: {
      badge: "Archetype • Domain Craft",
      role: "Subject-Matter Credibility",
      title: "Category Specialists",
      desc: "Practitioners and domain experts—chemists, acoustic designers, chefs, and craftspeople—who explain product substance with quiet authority.",
      attrs: [
        { label: "Primary Formats", value: "Craft Breakdowns, Walkthroughs, Whitelisted Assets" },
        { label: "Strategic Role", value: "Product education & authentic conviction" },
        { label: "Casting Criteria", value: "Demonstrated expertise & clarity of voice" }
      ]
    }
  };

  const tierBtns = document.querySelectorAll(".tier-btn");
  const tierPanel = document.getElementById("tierPanel");
  const tierBadge = document.getElementById("tierBadge");
  const tierRole = document.getElementById("tierRole");
  const tierTitle = document.getElementById("tierTitle");
  const tierDesc = document.getElementById("tierDesc");
  const tierAttributes = document.getElementById("tierAttributes");

  tierBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.tier;
      const data = TIER_DATA[key];
      if (!data || !tierPanel || btn.classList.contains("active")) return;

      tierBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      tierPanel.classList.add("is-switching");
      window.setTimeout(() => {
        tierBadge.textContent = data.badge;
        tierRole.textContent = data.role;
        tierTitle.textContent = data.title;
        tierDesc.textContent = data.desc;
        tierAttributes.innerHTML = data.attrs
          .map(
            (a) => `
            <div class="attr-item">
              <span>${a.label}</span>
              <strong>${a.value}</strong>
            </div>`
          )
          .join("");
        tierPanel.classList.remove("is-switching");
      }, 200);
    });
  });

  /* ------------------------------------------------------------------------
     8. Agency Process Cadence Switcher
     ------------------------------------------------------------------------ */
  const PROCESS_PHASES = [
    {
      title: "Understanding Your Brand",
      body: "We learn about your product, budget, and target audience first so every creator we suggest makes sense for your goals."
    },
    {
      title: "Planning the Content",
      body: "We decide on the campaign idea, platforms, and content style, then share clear briefs with the selected creators."
    },
    {
      title: "Going Live & Wrapping Up",
      body: "We handle contracts, review drafts, coordinate launch days, and send you a straightforward wrap-up once the campaign finishes."
    }
  ];

  const processSteps = document.querySelectorAll(".process-step");
  const processTrackFill = document.getElementById("processTrackFill");
  const processDetail = document.getElementById("processDetail");
  const processTitle = document.getElementById("processTitle");
  const processBody = document.getElementById("processBody");

  processSteps.forEach((stepBtn) => {
    stepBtn.addEventListener("click", () => {
      const idx = parseInt(stepBtn.dataset.step || "0", 10);
      const data = PROCESS_PHASES[idx];
      if (!data || stepBtn.classList.contains("active")) return;

      processSteps.forEach((b) => {
        const active = b === stepBtn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      if (processTrackFill) {
        processTrackFill.style.width = `${((idx + 1) / PROCESS_PHASES.length) * 100}%`;
      }

      processDetail?.classList.add("is-switching");
      window.setTimeout(() => {
        if (processTitle) processTitle.textContent = data.title;
        if (processBody) processBody.textContent = data.body;
        processDetail?.classList.remove("is-switching");
      }, 190);
    });
  });

  /* ------------------------------------------------------------------------
     9. Partnership Inquiry Form Validation & Confirmation
     ------------------------------------------------------------------------ */
  const inquiryForm = document.getElementById("inquiryForm");
  const formSuccess = document.getElementById("formSuccess");
  const formSuccessNote = document.getElementById("formSuccessNote");
  const resetFormBtn = document.getElementById("resetFormBtn");

  const setFieldError = (input, message) => {
    const field = input.closest(".field");
    const errEl = field?.querySelector(".field-error");
    field?.classList.toggle("has-error", Boolean(message));
    if (errEl) errEl.textContent = message;
  };

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = inquiryForm.elements.fullName;
      const workEmail = inquiryForm.elements.workEmail;
      const company = inquiryForm.elements.company;
      const brief = inquiryForm.elements.brief;

      let valid = true;

      if (!fullName.value.trim()) {
        setFieldError(fullName, "Please enter your name.");
        valid = false;
      } else {
        setFieldError(fullName, "");
      }

      const emailVal = workEmail.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError(workEmail, "Please enter a valid work email address.");
        valid = false;
      } else {
        setFieldError(workEmail, "");
      }

      if (!company.value.trim()) {
        setFieldError(company, "Please provide your brand or organization.");
        valid = false;
      } else {
        setFieldError(company, "");
      }

      if (brief.value.trim().length < 12) {
        setFieldError(brief, "Please include a brief summary of your campaign goals.");
        valid = false;
      } else {
        setFieldError(brief, "");
      }

      if (!valid) return;

      if (formSuccessNote) {
        formSuccessNote.textContent = `Thank you, ${fullName.value.trim()}. Your partnership brief for ${company.value.trim()} is ready for review by Artsy media'.`;
      }

      inquiryForm.hidden = true;
      if (formSuccess) formSuccess.hidden = false;
    });

    inquiryForm.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("input", () => setFieldError(input, ""));
    });
  }

  resetFormBtn?.addEventListener("click", () => {
    inquiryForm?.reset();
    if (formSuccess) formSuccess.hidden = true;
    if (inquiryForm) inquiryForm.hidden = false;
  });

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     10. Ambient Background Music & Toggle
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const TARGET_VOLUME = 0.36;
  let fadeTimer = null;
  let userPaused = false;

  try {
    userPaused = sessionStorage.getItem("artsy_music_muted") === "1";
  } catch (_) {}

  const updateMusicUI = (isPlaying) => {
    if (!musicToggle || !musicLabel) return;
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicLabel.textContent = isPlaying ? "Sound On" : "Play Music";
  };

  const fadeToVolume = (audio, target) => {
    if (fadeTimer) window.clearInterval(fadeTimer);
    audio.volume = 0.02;
    fadeTimer = window.setInterval(() => {
      if (audio.paused) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
        return;
      }
      const next = Math.min(target, audio.volume + 0.03);
      audio.volume = next;
      if (next >= target) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 65);
  };

  const tryStartMusic = async () => {
    if (!bgMusic || userPaused || !bgMusic.paused) return;
    try {
      bgMusic.volume = 0.02;
      await bgMusic.play();
      fadeToVolume(bgMusic, TARGET_VOLUME);
      updateMusicUI(true);
    } catch (_) {
      updateMusicUI(false);
    }
  };

  if (bgMusic) {
    bgMusic.addEventListener("play", () => updateMusicUI(true));
    bgMusic.addEventListener("pause", () => updateMusicUI(false));

    if (!userPaused) {
      tryStartMusic();
      const unlockOnFirstGesture = (e) => {
        if (musicToggle && musicToggle.contains(e.target)) return;
        if (!userPaused && bgMusic.paused) {
          tryStartMusic();
        }
        document.removeEventListener("pointerdown", unlockOnFirstGesture);
        document.removeEventListener("keydown", unlockOnFirstGesture);
      };
      document.addEventListener("pointerdown", unlockOnFirstGesture, { passive: true });
      document.addEventListener("keydown", unlockOnFirstGesture, { passive: true });
    }
  }

  musicToggle?.addEventListener("click", async () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      userPaused = false;
      try {
        sessionStorage.removeItem("artsy_music_muted");
      } catch (_) {}
      try {
        await bgMusic.play();
        fadeToVolume(bgMusic, TARGET_VOLUME);
        updateMusicUI(true);
      } catch (_) {
        updateMusicUI(false);
      }
    } else {
      userPaused = true;
      try {
        sessionStorage.setItem("artsy_music_muted", "1");
      } catch (_) {}
      bgMusic.pause();
      updateMusicUI(false);
    }
  });

  /* ------------------------------------------------------------------------
     11. Silent Background Visitor & Engagement Tracking (Owner Dashboard)
     ------------------------------------------------------------------------ */
  const COUNTER_BASE = "https://countapi.mileshilliard.com/api/v1/hit";
  const trackHit = (key, { onceKey = null, keepalive = false } = {}) => {
    try {
      if (onceKey && sessionStorage.getItem(onceKey)) return;
      fetch(`${COUNTER_BASE}/${key}`, {
        method: "GET",
        cache: "no-store",
        keepalive
      })
        .then((res) => {
          if (res.ok && onceKey) {
            try {
              sessionStorage.setItem(onceKey, "1");
            } catch (_) {}
          }
        })
        .catch(() => {});
    } catch (_) {}
  };

  trackHit("artsymedia-seventhofspring-2026", { onceKey: "artsy_visit_logged" });

  const isMobileDevice =
    window.matchMedia("(max-width: 860px)").matches ||
    /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  trackHit(
    isMobileDevice
      ? "artsymedia-seventhofspring-mobile-2026"
      : "artsymedia-seventhofspring-desktop-2026",
    { onceKey: "artsy_device_logged" }
  );

  if (bgMusic) {
    bgMusic.addEventListener("play", () => {
      trackHit("artsymedia-seventhofspring-music-2026", { onceKey: "artsy_music_logged" });
    });
  }

  document.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";
      if (href.includes("wa.me/")) {
        trackHit("artsymedia-seventhofspring-wa-2026", { keepalive: true });
      } else if (href.includes("forms.gle/")) {
        trackHit("artsymedia-seventhofspring-form-2026", { keepalive: true });
      } else if (href.includes("whatsapp.com/channel/")) {
        trackHit("artsymedia-seventhofspring-channel-2026", { keepalive: true });
      } else if (href.includes("instagram.com/artsymedia.in")) {
        trackHit("artsymedia-seventhofspring-ig-2026", { keepalive: true });
      }
    });
  });
})();
