(function () {
  const D = window.__PORTFOLIO_DATA || window.SITE_DATA || {};
  const P = D.profile || {};

  // ===== Footer year =====
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== Toast helper =====
  const toastEl = document.getElementById("siteToast");
  let toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // ===== Typing effect =====
  const roles = Array.isArray(P.roles) && P.roles.length ? P.roles : ["Software Developer"];
  const typed = document.getElementById("typed");
  let r = 0,
    c = 0,
    deleting = false;
  function type() {
    if (!typed) return;
    const word = roles[r] || "";
    typed.textContent = word.slice(0, c);
    if (!deleting && c === word.length) {
      deleting = true;
      return setTimeout(type, 1500);
    }
    if (deleting && c === 0) {
      deleting = false;
      r = (r + 1) % roles.length;
    }
    c += deleting ? -1 : 1;
    setTimeout(type, deleting ? 45 : 95);
  }
  type();

  // ===== Scroll reveal + counters + skill bars =====
  function countUp(el) {
    const target = +el.dataset.count || 0;
    if (target === 0) {
      el.textContent = "0";
      return;
    }
    let n = 0;
    const step = Math.max(1, Math.ceil(target / 35));
    const timer = setInterval(() => {
      n = Math.min(n + step, target);
      el.textContent = n;
      if (n >= target) clearInterval(timer);
    }, 32);
  }

  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("show");
        e.target.querySelectorAll("[data-count]").forEach(countUp);
        if (e.target.classList.contains("skill-group")) {
          e.target.querySelectorAll(".skill").forEach((sk) => sk.classList.add("show"));
        }
        revealer.unobserve(e.target);
      });
    },
    { threshold: 0.12 }
  );

  function observeReveals() {
    document.querySelectorAll(".reveal:not(.show)").forEach((el) => revealer.observe(el));
  }
  observeReveals();

  // ===== Navbar scroll, progress bar, back-to-top =====
  const nav = document.getElementById("nav");
  const bar = document.getElementById("progress");
  const toTop = document.getElementById("toTop");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (nav) nav.classList.toggle("scrolled", y > 30);
      if (toTop) toTop.classList.toggle("show", y > 500);
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    },
    { passive: true }
  );

  // ===== Active menu link =====
  const links = document.querySelectorAll("#menu a");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );
  document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));

  // ===== Mobile menu =====
  const burger = document.getElementById("burger");
  const menu = document.getElementById("menu");
  function closeMenu() {
    if (!burger || !menu) return;
    burger.classList.remove("open");
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const isOpen = burger.classList.toggle("open");
      menu.classList.toggle("open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
    });
    links.forEach((a) => a.addEventListener("click", closeMenu));
  }

  // ===== Dark / light theme =====
  const themeBtn = document.getElementById("theme");
  const THEME_ICONS = {
    dark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    light: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  };

  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.innerHTML = t === "dark" ? THEME_ICONS.dark : THEME_ICONS.light;
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  }

  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("theme") || "dark";
  } catch (e) {}
  setTheme(savedTheme);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  // ===== Cursor glow (desktop hover only) =====
  const glow = document.getElementById("glow");
  if (glow && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener(
      "mousemove",
      (e) => {
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
      },
      { passive: true }
    );
  }

  // ===== Subtle 3D tilt on project cards (delegated) =====
  const cardsContainer = document.getElementById("cards");
  if (cardsContainer && window.matchMedia("(hover: hover)").matches) {
    cardsContainer.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      card.style.transition = "transform 0.12s ease";
      card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
    cardsContainer.addEventListener(
      "mouseleave",
      (e) => {
        const card = e.target.closest(".card");
        if (!card) return;
        card.style.transition = "transform 0.45s ease";
        card.style.transform = "";
      },
      true
    );
  }

  // ===== Project category filters =====
  const filterBar = document.getElementById("projectFilters");
  if (filterBar && window.__renderProjects) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      filterBar.querySelectorAll(".filter-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      window.__renderProjects(btn.dataset.cat || "All", true);
    });
  }

  // ===== Project detail modal =====
  const modal = document.getElementById("projectModal");
  const modalThumb = document.getElementById("modalThumb");
  const modalCat = document.getElementById("modalCat");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlightsWrap = document.getElementById("modalHighlightsWrap");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalTags = document.getElementById("modalTags");
  const modalActions = document.getElementById("modalActions");

  function openProjectModal(idx) {
    const project = (D.projects || [])[idx];
    if (!project || !modal) return;

    if (project.image) {
      modalThumb.hidden = false;
      modalThumb.innerHTML = `<img src="${project.image.replace(/"/g, "&quot;")}" alt="${(project.title || "").replace(/"/g, "&quot;")}">`;
    } else {
      modalThumb.hidden = true;
      modalThumb.innerHTML = "";
    }

    modalCat.textContent = project.category || "Project";
    modalTitle.textContent = project.title || "";
    modalDesc.textContent = project.desc || "";

    const highlights = Array.isArray(project.highlights)
      ? project.highlights.filter((h) => String(h).trim())
      : [];
    if (highlights.length) {
      modalHighlightsWrap.hidden = false;
      modalHighlights.innerHTML = "";
      highlights.forEach((h) => {
        const li = document.createElement("li");
        li.textContent = h;
        modalHighlights.appendChild(li);
      });
    } else {
      modalHighlightsWrap.hidden = true;
      modalHighlights.innerHTML = "";
    }

    modalTags.innerHTML = "";
    (project.tags || []).forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modalActions.innerHTML = "";
    if (project.live) {
      const a = document.createElement("a");
      a.href = project.live;
      a.target = "_blank";
      a.rel = "noopener";
      a.className = "btn btn-primary";
      a.textContent = "Live Demo";
      modalActions.appendChild(a);
    }
    if (project.source) {
      const a = document.createElement("a");
      a.href = project.source;
      a.target = "_blank";
      a.rel = "noopener";
      a.className = "btn btn-outline";
      a.textContent = "Source Code";
      modalActions.appendChild(a);
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  if (cardsContainer) {
    cardsContainer.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const trigger = e.target.closest("[data-open-project]");
      if (!trigger) return;
      openProjectModal(+trigger.dataset.openProject);
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-modal]")) closeProjectModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      closeMenu();
    }
  });

  // ===== Resume missing fallback =====
  const resumeBtn = document.getElementById("resume");
  if (resumeBtn) {
    resumeBtn.addEventListener("click", (e) => {
      if (resumeBtn.dataset.missing === "1") {
        e.preventDefault();
        showToast("Resume file is not linked yet.");
      }
    });
  }

  // ===== Copy email button =====
  const copyEmailBtn = document.getElementById("copyEmail");
  if (copyEmailBtn && P.email) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(P.email);
      } catch (e) {
        const tmp = document.createElement("textarea");
        tmp.value = P.email;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
      }
      const prev = copyEmailBtn.textContent;
      copyEmailBtn.textContent = "Copied!";
      showToast("Email address copied to clipboard");
      setTimeout(() => {
        copyEmailBtn.textContent = prev;
      }, 2000);
    });
  }

  // ===== Contact form (supports Formspree/Web3Forms endpoint or mailto fallback) =====
  const form = document.getElementById("form");
  const submitBtn = document.getElementById("submitBtn");
  const formHint = document.getElementById("formHint");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const subject = String(fd.get("subject") || "").trim();
      const message = String(fd.get("message") || "").trim();
      const endpoint = (P.formEndpoint || "").trim();

      if (endpoint) {
        submitBtn.disabled = true;
        const btnLabel = submitBtn.querySelector("span");
        const origLabel = btnLabel ? btnLabel.textContent : "Send Message";
        if (btnLabel) btnLabel.textContent = "Sending...";
        if (formHint) formHint.textContent = "";

        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, email, subject, message }),
          });
          if (!res.ok) throw new Error("Request failed");
          form.reset();
          if (formHint) formHint.textContent = "Message sent successfully!";
          showToast("Message sent! Thanks for reaching out.");
        } catch (err) {
          if (formHint) formHint.textContent = "Could not send online. Please email directly.";
          showToast("Form submission failed — please use email.");
        } finally {
          submitBtn.disabled = false;
          if (btnLabel) btnLabel.textContent = origLabel;
        }
        return;
      }

      // Fallback: open user's default mail client
      const mailSubject = encodeURIComponent(subject || `Portfolio inquiry from ${name}`);
      const mailBody = encodeURIComponent(`${message}\n\n---\nFrom: ${name} (${email})`);
      window.location.href = `mailto:${P.email || ""}?subject=${mailSubject}&body=${mailBody}`;
      if (formHint) formHint.textContent = "Opening your email app...";
      showToast("Opening your email client to send message");
    });
  }
})();
