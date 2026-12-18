/* Shared navigation, accessible motion, and lightweight enhancements. */
"use strict";
document.documentElement.classList.add("js-enabled");
const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector(".primary-nav");
const mobile = window.matchMedia("(max-width: 850px)");
function closeMenu(restoreFocus = false) {
  if (!menu || !nav) return;
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (restoreFocus) menu.focus();
}
if (menu && nav) {
  menu.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true") return closeMenu();
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "Close navigation");
    nav.classList.add("is-open");
    document.body.classList.add("menu-open");
  });
  nav
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true")
      closeMenu(true);
  });
  document.addEventListener("click", (e) => {
    if (
      menu.getAttribute("aria-expanded") === "true" &&
      !nav.contains(e.target) &&
      !menu.contains(e.target)
    )
      closeMenu();
  });
  mobile.addEventListener("change", () => closeMenu());
}
document
  .querySelectorAll("[data-year]")
  .forEach((e) => (e.textContent = new Date().getFullYear()));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reduced.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("pre-reveal");
    observer.observe(el);
  });
  document.querySelectorAll("[data-word-reveal]").forEach((el) => {
    const original = el.textContent.trim();
    el.setAttribute("aria-label", original);
    el.classList.add("word-reveal");
    const fragment = document.createDocumentFragment();
    original.split(/\s+/).forEach((word, i) => {
      const span = document.createElement("span");
      span.textContent = word;
      span.setAttribute("aria-hidden", "true");
      span.style.transitionDelay = Math.min(i * 45, 500) + "ms";
      fragment.append(span, document.createTextNode(" "));
    });
    el.replaceChildren(fragment);
    const wordObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.querySelectorAll("span").forEach((span) =>
            span.classList.add("word-visible"),
          );
          wordObserver.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    wordObserver.observe(el);
  });
  if (matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const b = el.getBoundingClientRect();
        el.style.setProperty(
          "--rx",
          ((-(e.clientY - b.top - b.height / 2) / b.height) * 9).toFixed(2) +
            "deg",
        );
        el.style.setProperty(
          "--ry",
          (((e.clientX - b.left - b.width / 2) / b.width) * 11).toFixed(2) +
            "deg",
        );
      });
      el.addEventListener("pointerleave", () => {
        el.style.removeProperty("--rx");
        el.style.removeProperty("--ry");
      });
    });
  }
}
