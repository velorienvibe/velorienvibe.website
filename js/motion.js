/* Original lightweight 3D ribbon study. A real parametric surface is projected
   into the 2D canvas; no WebGL, CDN or external textures are needed. */
const canvas = document.querySelector("#motion-canvas");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (
  canvas &&
  canvas.getContext &&
  !reduced.matches &&
  "IntersectionObserver" in window
) {
  const ctx = canvas.getContext("2d");
  if (ctx) {
    let visible = false,
      raf = 0,
      angle = 0.35,
      yaw = 0,
      pitch = 0,
      tx = 0,
      ty = 0;
    let width = 0,
      height = 0,
      last = 0;
    const N = 92,
      M = 5;
    const points = [];
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * Math.PI * 2;
      const radius = 1.1 + 0.13 * Math.cos(u * 3);
      for (let j = 0; j <= M; j++) {
        const v = (j / M - 0.5) * 0.78;
        const d = radius + v * Math.cos(u * 0.5);
        points.push([
          d * Math.cos(u),
          0.62 * d * Math.sin(u),
          v * Math.sin(u * 0.5) + 0.22 * Math.sin(2 * u),
        ]);
      }
    }
    const faces = [];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j;
        faces.push([a, a + M + 1, a + M + 2, a + 1]);
      }
    function resize() {
      const b = canvas.getBoundingClientRect(),
        dpr = Math.min(devicePixelRatio || 1, 1.8);
      width = b.width;
      height = b.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    }
    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    function draw(dt) {
      if (!width || !height) return;
      angle += Math.min(dt, 0.05) * 0.19;
      yaw += (tx - yaw) * 0.075;
      pitch += (ty - pitch) * 0.075;
      const sy = Math.sin(angle + yaw),
        cy = Math.cos(angle + yaw),
        sx = Math.sin(0.25 + pitch),
        cx = Math.cos(0.25 + pitch);
      const scale = Math.min(width * 0.29, height * 0.57);
      const vs = points.map(([x, y, z]) => {
        const x1 = x * cy + z * sy,
          z1 = -x * sy + z * cy;
        const y1 = y * cx - z1 * sx,
          z2 = y * sx + z1 * cx;
        const p = 3.8 / (3.8 - z2);
        return {
          x: x1,
          y: y1,
          z: z2,
          px: width * 0.5 + x1 * scale * p,
          py: height * 0.5 - y1 * scale * p,
        };
      });
      ctx.fillStyle = "#0d2025";
      ctx.fillRect(0, 0, width, height);
      const order = faces
        .map((f) => ({ f, z: f.reduce((s, k) => s + vs[k].z, 0) / 4 }))
        .sort((a, b) => a.z - b.z);
      for (const { f } of order) {
        const [a, b, c, d] = f.map((k) => vs[k]);
        const n = cross(
          [b.x - a.x, b.y - a.y, b.z - a.z],
          [d.x - a.x, d.y - a.y, d.z - a.z],
        );
        const len = Math.hypot(...n) || 1;
        const dot = Math.abs((n[0] * -0.4 + n[1] * 0.64 + n[2] * 0.68) / len);
        const shine = Math.pow(dot, 10);
        const t = 0.16 + 0.74 * dot;
        const rgb = [
          Math.min(255, 44 + 184 * t + 35 * shine),
          Math.min(255, 32 + 151 * t + 47 * shine),
          Math.min(255, 15 + 91 * t + 80 * shine),
        ];
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.lineTo(c.px, c.py);
        ctx.lineTo(d.px, d.py);
        ctx.closePath();
        ctx.fillStyle = "rgb(" + rgb.map((v) => Math.round(v)).join(",") + ")";
        ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }
    function tick(time) {
      raf = 0;
      if (!visible || document.hidden || reduced.matches) return;
      draw(last ? (time - last) / 1000 : 0);
      last = time;
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      if (visible && !document.hidden && !reduced.matches && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if ((!visible || document.hidden || reduced.matches) && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      canvas.classList.toggle("is-ready", !reduced.matches && width > 0);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(canvas);
    if ("ResizeObserver" in window)
      new ResizeObserver(() => {
        resize();
        sync();
      }).observe(canvas);
    else window.addEventListener("resize", resize);
    const container = canvas.parentElement;
    container.addEventListener("pointermove", (e) => {
      const b = container.getBoundingClientRect();
      tx = ((e.clientX - b.left) / b.width) * 1.6 - 0.8;
      ty = ((e.clientY - b.top) / b.height) * 0.9 - 0.45;
    });
    container.addEventListener("pointerleave", () => {
      tx = 0;
      ty = 0;
    });
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    resize();
    sync();
  }
}
