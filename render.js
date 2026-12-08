// Builds the page from data.js (or from the admin draft when the URL has ?preview=1)
let D = window.SITE_DATA;
if (location.search.includes("preview")) {
  try { D = JSON.parse(localStorage.getItem("siteDraft")) || D; } catch (e) {}
}
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const P = D.profile;
P.roles = P.roles || [];

const words = P.name.trim().split(/\s+/);
document.title = P.name + " | Portfolio";
$("logo").innerHTML = esc(words[0].toLowerCase()) + "<span>" + esc(words[words.length - 1].toLowerCase()) + "</span>";
$("name").textContent = P.name;
$("lead").textContent = P.lead;
$("resume").href = P.resume || "#";
$("mail").href = "mailto:" + P.email;
$("emailLink").href = "mailto:" + P.email;
$("emailLink").textContent = P.email;
$("loc").textContent = P.location;
$("contactText").textContent = P.contactText;
$("aboutText").textContent = P.about;
$("fname").textContent = P.name;
const photo = $("photo");
if (P.photo) { photo.src = P.photo; photo.alt = P.name; } else { photo.remove(); }
[["github", P.github], ["linkedin", P.linkedin]].forEach(([id, url]) => {
  if (url) $(id).href = url; else $(id).hidden = true;
});

$("stats").innerHTML = D.stats.map((s, i) =>
  `<div class="stat reveal" style="--d:${(i + 1) * 0.1}s"><b data-count="${+s.value}">0</b><small>${esc(s.label)}</small></div>`).join("");

$("skillsList").innerHTML = D.skills.map((s, i) =>
  `<div class="skill reveal" style="--d:${i * 0.1}s"><div class="row"><span>${esc(s.name)}</span><span>${+s.level}%</span></div><div class="bar"><i style="--w:${+s.level}%"></i></div></div>`).join("");

$("cards").innerHTML = D.projects.map((p, i) =>
  `<article class="card reveal" style="--d:${i * 0.15}s">
    <div class="thumb">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : ""}</div>
    <div class="card-body">
      <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
      <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="links">${p.live ? `<a href="${esc(p.live)}" target="_blank" rel="noopener">Live Demo ↗</a>` : ""}${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener">Source Code ↗</a>` : ""}</div>
    </div></article>`).join("");