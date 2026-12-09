// Builds the portfolio page from window.SITE_DATA (or localStorage draft when ?preview=1)
(function () {
  let D = window.SITE_DATA || {};
  if (location.search.includes("preview")) {
    try {
      const draft = JSON.parse(localStorage.getItem("siteDraft"));
      if (draft && typeof draft === "object") D = draft;
    } catch (e) {}
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));

  const safeUrl = (url) => {
    const raw = String(url ?? "").trim();
    if (!raw) return "";
    if (/^(https?:|mailto:|\/|\.\/|\.\.\/|data:image\/)/i.test(raw)) return raw;
    if (/^[\w.-]+\.[a-z]{2,}/i.test(raw)) return "https://" + raw;
    return raw;
  };

  const P = (D.profile = D.profile || {});
  P.roles = Array.isArray(P.roles) ? P.roles : [];
  D.stats = Array.isArray(D.stats) ? D.stats : [];
  D.skills = Array.isArray(D.skills) ? D.skills : [];
  D.education = Array.isArray(D.education) ? D.education : [];
  D.certifications = Array.isArray(D.certifications) ? D.certifications : [];
  D.projects = Array.isArray(D.projects) ? D.projects : [];

  window.__PORTFOLIO_DATA = D;

  const ICONS = {
    github:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    linkedin:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>',
    mail:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    external:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    code:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    globe:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    folder:
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="14" x="3" y="5" rx="2"/><path d="m7 10 3 2.5L7 15"/><line x1="12" x2="16" y1="15" y2="15"/></svg>',
  };

  // ===== Profile & Hero =====
  const fullName = (P.name || "Portfolio").trim();
  const words = fullName.split(/\s+/);
  const firstWord = words[0] || "dev";
  const lastWord = words.length > 1 ? words[words.length - 1] : "portfolio";
  const initials = words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  document.title = `${fullName} | Portfolio`;
  $("logo").innerHTML = `${esc(firstWord.toLowerCase())}<span>${esc(lastWord.toLowerCase())}</span>`;
  $("name").textContent = fullName;
  $("fname").textContent = fullName;
  $("lead").textContent = P.lead || "";
  $("aboutText").textContent = P.about || "";
  $("contactText").textContent = P.contactText || "";
  $("loc").textContent = P.location || "";

  const availPill = $("availabilityPill");
  const availText = $("availabilityText");
  if (P.availability && P.availability.trim()) {
    availText.textContent = P.availability.trim();
    availPill.hidden = false;
  } else {
    availPill.hidden = true;
  }

  const resumeBtn = $("resume");
  if (P.resume && P.resume.trim() && P.resume.trim() !== "#") {
    resumeBtn.href = P.resume.trim();
    resumeBtn.dataset.missing = "0";
  } else {
    resumeBtn.href = "#contact";
    resumeBtn.removeAttribute("download");
    resumeBtn.dataset.missing = "1";
  }

  const email = (P.email || "").trim();
  if (email) {
    $("mail").href = "mailto:" + email;
    $("emailLink").href = "mailto:" + email;
    $("emailLink").textContent = email;
  } else {
    $("mail").hidden = true;
    $("emailLink").textContent = "Not provided";
    $("copyEmail").hidden = true;
  }

  const photoEl = $("photo");
  const fallbackAvatar =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient></defs><rect width="200" height="200" fill="#111827"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="68" fill="url(#g)">${initials || "KP"}</text></svg>`
    );
  photoEl.alt = fullName;
  photoEl.src = P.photo ? safeUrl(P.photo) : fallbackAvatar;
  photoEl.addEventListener("error", () => {
    if (photoEl.src !== fallbackAvatar) photoEl.src = fallbackAvatar;
  });

  // Social links (hero + contact)
  const extraSocials = [];
  if (P.github) extraSocials.push({ label: "GitHub", url: safeUrl(P.github), icon: ICONS.github });
  if (P.linkedin) extraSocials.push({ label: "LinkedIn", url: safeUrl(P.linkedin), icon: ICONS.linkedin });
  if (P.website) extraSocials.push({ label: "Website", url: safeUrl(P.website), icon: ICONS.globe });
  if (P.leetcode) extraSocials.push({ label: "LeetCode", url: safeUrl(P.leetcode), icon: ICONS.code });

  [["github", P.github], ["linkedin", P.linkedin]].forEach(([id, url]) => {
    const el = $(id);
    if (url && url.trim()) {
      el.href = safeUrl(url);
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  const heroSocial = $("heroSocial");
  if (P.website && P.website.trim()) {
    heroSocial.insertAdjacentHTML(
      "beforeend",
      `<a href="${esc(safeUrl(P.website))}" target="_blank" rel="noopener" class="social-pill">${ICONS.globe}<span>Website</span></a>`
    );
  }
  if (P.leetcode && P.leetcode.trim()) {
    heroSocial.insertAdjacentHTML(
      "beforeend",
      `<a href="${esc(safeUrl(P.leetcode))}" target="_blank" rel="noopener" class="social-pill">${ICONS.code}<span>LeetCode</span></a>`
    );
  }

  $("contactSocial").innerHTML = [
    ...extraSocials.map(
      (s) =>
        `<a href="${esc(s.url)}" target="_blank" rel="noopener" class="social-pill">${s.icon}<span>${esc(s.label)}</span></a>`
    ),
    email ? `<a href="mailto:${esc(email)}" class="social-pill">${ICONS.mail}<span>Email Me</span></a>` : "",
  ].join("");

  // ===== Stats =====
  $("stats").innerHTML = D.stats
    .map(
      (s, i) => `
      <div class="stat reveal" style="--d:${(i + 1) * 0.08}s">
        <div class="stat-num">
          <b data-count="${Math.max(0, +s.value || 0)}">0</b>
          ${s.suffix ? `<span class="stat-suf">${esc(s.suffix)}</span>` : ""}
        </div>
        <small>${esc(s.label)}</small>
      </div>`
    )
    .join("");

  // ===== Skills (grouped by category) =====
  const groupedSkills = new Map();
  D.skills.forEach((s) => {
    const cat = (s.category || "Core Skills").trim();
    if (!groupedSkills.has(cat)) groupedSkills.set(cat, []);
    groupedSkills.get(cat).push(s);
  });

  $("skillsList").innerHTML = Array.from(groupedSkills.entries())
    .map(([category, items], gIdx) => {
      const rows = items
        .map((s) => {
          const lvl = Math.min(100, Math.max(0, Number(s.level) || 0));
          return `
            <div class="skill reveal">
              <div class="row"><span>${esc(s.name)}</span><span>${lvl}%</span></div>
              <div class="bar"><i style="--w:${lvl}%"></i></div>
            </div>`;
        })
        .join("");
      return `
        <div class="skill-group reveal" style="--d:${gIdx * 0.08}s">
          <div class="skill-group-head">
            <h3>${esc(category)}</h3>
            <span class="skill-count">${items.length}</span>
          </div>
          <div class="skill-items">${rows}</div>
        </div>`;
    })
    .join("");

  // ===== Education & Certifications =====
  $("eduList").innerHTML = D.education.length
    ? D.education
        .map(
          (e, i) => `
        <article class="edu-card reveal" style="--d:${i * 0.08}s">
          <div class="edu-top">
            <h4>${esc(e.degree)}</h4>
            ${e.period ? `<span class="badge-period">${esc(e.period)}</span>` : ""}
          </div>
          ${e.institution ? `<div class="edu-inst">${esc(e.institution)}</div>` : ""}
          ${e.details ? `<p class="edu-details">${esc(e.details)}</p>` : ""}
        </article>`
        )
        .join("")
    : '<p class="edu-details">Education details will be added soon.</p>';

  const certCol = $("certCol");
  const eduLayout = $("eduLayout");
  if (D.certifications.length) {
    certCol.hidden = false;
    eduLayout.classList.remove("single");
    $("certList").innerHTML = D.certifications
      .map(
        (c, i) => `
        <article class="cert-card reveal" style="--d:${i * 0.08}s">
          <div>
            <h4>${esc(c.title)}</h4>
            <div class="cert-meta">${esc([c.issuer, c.year].filter(Boolean).join(" • "))}</div>
          </div>
          ${
            c.link && c.link.trim()
              ? `<a href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener" class="cert-link">View ${ICONS.external}</a>`
              : ""
          }
        </article>`
      )
      .join("");
  } else {
    certCol.hidden = true;
    eduLayout.classList.add("single");
  }

  // ===== Projects & Category Filters =====
  const categories = [
    "All",
    ...Array.from(new Set(D.projects.map((p) => (p.category || "Project").trim()).filter(Boolean))),
  ];

  const filterBar = $("projectFilters");
  if (categories.length > 2) {
    filterBar.hidden = false;
    filterBar.innerHTML = categories
      .map(
        (cat, idx) =>
          `<button type="button" class="filter-btn${idx === 0 ? " active" : ""}" data-cat="${esc(cat)}" role="tab" aria-selected="${idx === 0 ? "true" : "false"}">${esc(cat)}</button>`
      )
      .join("");
  } else {
    filterBar.hidden = true;
  }

  function renderProjects(activeCat = "All", immediateShow = false) {
    const filtered = D.projects
      .map((p, idx) => ({ p, idx }))
      .filter(({ p }) => activeCat === "All" || (p.category || "Project").trim() === activeCat);

    $("cards").innerHTML = filtered
      .map(({ p, idx }, i) => {
        const cat = (p.category || "").trim();
        const imgSrc = p.image ? safeUrl(p.image) : "";
        const liveUrl = p.live ? safeUrl(p.live) : "";
        const sourceUrl = p.source ? safeUrl(p.source) : "";
        return `
          <article class="card reveal${immediateShow ? " show" : ""}" style="--d:${i * 0.08}s" data-project-card="${idx}">
            <div class="thumb" data-open-project="${idx}" style="cursor:pointer">
              ${
                imgSrc
                  ? `<img src="${esc(imgSrc)}" alt="${esc(p.title)}" loading="lazy">`
                  : `<div class="thumb-placeholder">${ICONS.folder}</div>`
              }
              ${cat ? `<span class="card-cat">${esc(cat)}</span>` : ""}
            </div>
            <div class="card-body">
              <h3 data-open-project="${idx}" style="cursor:pointer">${esc(p.title)}</h3>
              <p>${esc(p.desc)}</p>
              <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
              <div class="links">
                <div class="links-left">
                  ${liveUrl ? `<a href="${esc(liveUrl)}" target="_blank" rel="noopener">${ICONS.external}<span>Live Demo</span></a>` : ""}
                  ${sourceUrl ? `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener">${ICONS.code}<span>Source</span></a>` : ""}
                </div>
                <button type="button" class="detail-btn" data-open-project="${idx}">Details &rarr;</button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  window.__renderProjects = renderProjects;
  renderProjects("All", false);
})();
