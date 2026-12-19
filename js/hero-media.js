/* A single pre-rendered 3-D sculpture, with a first-frame poster.
   Native video on browsers with established WebM alpha support; animated
   WebP elsewhere. Neither route needs WebGL, a CDN, or a second model. */
(() => {
  "use strict";
  const art = document.querySelector(".hero-ribbon-media");
  const image = document.querySelector("#hero-ribbon-image");
  const video = document.querySelector("#hero-ribbon-video");
  if (!art || !image || !video) return;

  const base = "assets/images/ribbon/";
  const still = base + "hero-ribbon-still-v14.webp";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 600px)");
  const chromium = /(?:Chrome|Chromium|Edg|SamsungBrowser|OPR)\//.test(navigator.userAgent)
    && !/iPhone|iPad|iPod/.test(navigator.userAgent);
  const videoSupported = chromium && !!video.canPlayType('video/webm; codecs="vp9"');

  let inView = !("IntersectionObserver" in window);
  let mode = "still";
  let generation = 0;
  let pending = false;

  const active = () => !reduced.matches && inView && !document.hidden;
  const animatedFile = ext => base + (compact.matches
    ? "hero-ribbon-mobile-v14." + ext : "hero-ribbon-v14." + ext);

  function stopVideo() {
    pending = false;
    video.pause();
    art.classList.remove("is-playing");
  }

  function showStill() {
    generation++;
    stopVideo();
    mode = "still";
    image.src = still;
  }

  function showAnimatedImage() {
    if (reduced.matches) return showStill();
    generation++;
    stopVideo();
    mode = "image";
    // The WebP's frame zero is rendered from the exact same scene.
    // The browser retains the loaded poster while this file decodes.
    image.src = animatedFile("webp");
  }

  function tryPlay() {
    if (pending || !active() || mode !== "video") return;
    pending = true;
    const request = generation;
    const ready = () => {
      if (request !== generation || mode !== "video") return;
      pending = false;
      if (!active()) { video.pause(); return; }
      // Show the video only once it is able to play. No opacity crossfade,
      // no simultaneous ribbons, and no image/canvas geometry mismatch.
      art.classList.add("is-playing");
    };
    video.play().then(ready).catch(() => {
      if (request !== generation || mode !== "video") return;
      pending = false;
      if (active()) showAnimatedImage();
    });
  }

  function sync() {
    if (reduced.matches) {
      if (mode !== "still") showStill();
      return;
    }
    if (!active()) {
      if (mode === "video") video.pause();
      return;
    }
    if (mode === "still") {
      if (!videoSupported) { showAnimatedImage(); return; }
      mode = "video";
      generation++;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.src = animatedFile("webm");
      video.preload = "auto";
      video.load();
    }
    if (mode === "video") tryPlay();
  }

  video.addEventListener("error", () => {
    if (mode === "video" && !reduced.matches) showAnimatedImage();
  });
  image.addEventListener("error", () => {
    if (mode === "image") showStill();
  });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting);
      sync();
    }, { rootMargin: "100px", threshold: 0.01 });
    observer.observe(art);
  }
  sync();
})();
