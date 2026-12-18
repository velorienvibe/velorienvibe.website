/* Services catalog: filters, search and deep-link expansion. */
"use strict";
const filters = [...document.querySelectorAll(".filter-button")];
const cards = [...document.querySelectorAll(".industry-card")];
const search = document.querySelector("#industry-search");
const count = document.querySelector("#filter-count");
const empty = document.querySelector("#filter-empty");
let active = "All";
function applyFilters() {
  const q = search.value.trim().toLowerCase();
  let n = 0;
  cards.forEach((card) => {
    const show =
      (active === "All" || card.dataset.category === active) &&
      (!q || card.dataset.search.toLowerCase().includes(q));
    card.hidden = !show;
    if (show) n++;
  });
  count.textContent = n + (n === 1 ? " industry" : " industries");
  empty.hidden = n !== 0;
  filters.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.category === active)),
  );
}
filters.forEach((b) =>
  b.addEventListener("click", () => {
    active = b.dataset.category;
    applyFilters();
  }),
);
search.addEventListener("input", applyFilters);
document.querySelector("#reset-filters").addEventListener("click", () => {
  active = "All";
  search.value = "";
  applyFilters();
  search.focus();
});
function expandDeepLink() {
  let slug;
  try {
    slug = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const card = cards.find((c) => c.id === slug);
  if (!card) return;
  active = "All";
  search.value = "";
  applyFilters();
  card.querySelector("details").open = true;
  requestAnimationFrame(() =>
    card.scrollIntoView({ block: "start", behavior: "instant" }),
  );
}
window.addEventListener("hashchange", expandDeepLink);
expandDeepLink();
