/* VelorienVibe: individual, two-axis magnetic letter tracking.
 * Original heading markup stays unchanged. Range geometry follows the browser's
 * real text shaping, wrapping, font sizes and breakpoints. The temporary
 * visual-only glyph layer is removed when the motion settles. */
(() => {
  "use strict";
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const headings = [...document.querySelectorAll("[data-letter-motion]")];
  if (!headings.length || !window.Range) return;

  const states = headings.map(el => ({
    el, overlay: null, glyphs: [], rows: [], origin: null, frame: 0, last: 0,
    active: false, touchId: null, px: 0, py: 0, pointerType: "mouse"
  }));

  function clear(state) {
    cancelAnimationFrame(state.frame);
    state.frame = state.last = 0;
    state.active = false;
    state.el.classList.remove("letter-active");
    state.overlay?.remove();
    state.overlay = null;
    state.glyphs = [];
    state.rows = [];
  }

  function build(state) {
    if (state.overlay) return true;
    const {el} = state;
    const origin = el.getBoundingClientRect();
    if (origin.width < 1 || origin.height < 1) return false;
    const overlay = document.createElement("span");
    overlay.className = "letter-overlay";
    overlay.setAttribute("aria-hidden", "true");
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const glyphs = [];
    let wordIndex = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const value = node.nodeValue || "";
      const css = getComputedStyle(node.parentElement);
      const fontSize = parseFloat(css.fontSize);
      let offset = 0;
      // Segment grapheme clusters when supported; no splitting combining marks.
      const segments = typeof Intl.Segmenter === "function"
        ? [...new Intl.Segmenter(undefined, {granularity:"grapheme"}).segment(value)].map(s => s.segment)
        : Array.from(value);
      for (const char of segments) {
        const start = offset;
        offset += char.length;
        if (/^\s+$/u.test(char)) { wordIndex = 0; continue; }
        range.setStart(node, start);
        range.setEnd(node, offset);
        const box = range.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const glyph = document.createElement("span");
        glyph.className = "letter-glyph";
        glyph.textContent = char;
        Object.assign(glyph.style, {
          left: (box.left-origin.left)+"px",
          top: (box.top-origin.top)+"px",
          fontFamily: css.fontFamily,
          fontSize: css.fontSize,
          fontStyle: css.fontStyle,
          fontWeight: css.fontWeight,
          fontStretch: css.fontStretch,
          fontVariant: css.fontVariant,
          letterSpacing: css.letterSpacing,
          lineHeight: box.height+"px",
          color: css.color
        });
        overlay.append(glyph);
        glyphs.push({
          glyph, left: box.left-origin.left, right: box.right-origin.left,
          top: box.top-origin.top, bottom: box.bottom-origin.top,
          fontSize, index: wordIndex++, x:0,y:0,tx:0,ty:0
        });
      }
    }
    if (!glyphs.length) return false;
    // Group original visual lines to preserve the original spacing/kerning,
    // even when the heading wraps differently at another breakpoint.
    const rows = [];
    for (const glyph of glyphs) {
      let row = rows.find(r => Math.abs(r[0].top-glyph.top) < glyph.fontSize*.35);
      if (!row) { row=[]; rows.push(row); }
      row.push(glyph);
    }
    rows.forEach(r => r.sort((a,b) => a.left-b.left));
    state.overlay=overlay; state.glyphs=glyphs; state.rows=rows; state.origin=origin;
    el.append(overlay);
    el.classList.add("letter-active");
    return true;
  }

  function keepSpacing(state, key) {
    // Preserve native tight tracking but avoid excessive compression.
    for (const row of state.rows) {
      for (let pass=0; pass<6; pass++) {
        for (let i=1; i<row.length; i++) {
          const a=row[i-1], b=row[i], gap=b.left-a.right;
          const minGap=Math.min(gap, Math.max(-1.5, gap*.18))-a.fontSize*.025;
          const overlap=minGap-(gap+b[key]-a[key]);
          if (overlap>0) { a[key]-=overlap*.5; b[key]+=overlap*.5; }
        }
      }
      // No translated glyph can create document-level horizontal overflow.
      const bounds = state.origin;
      const left = row[0], right=row.at(-1);
      let shift=Math.max(0, 6-bounds.left-left.left-left[key]);
      shift-=Math.max(0, bounds.left+right.right+right[key]+shift-(document.documentElement.clientWidth-6));
      for (const item of row) item[key]+=shift;
    }
  }

  function setTargets(state) {
    if (!state.overlay) return;
    const b = state.el.getBoundingClientRect();
    state.origin = b;
    const list = state.glyphs;
    const minX = Math.min(...list.map(g=>g.left)), maxX = Math.max(...list.map(g=>g.right));
    const minY = Math.min(...list.map(g=>g.top)), maxY = Math.max(...list.map(g=>g.bottom));
    const cx = b.left+(minX+maxX)/2, cy = b.top+(minY+maxY)/2;
    const globalX = clamp((state.px-cx)/Math.max(35,(maxX-minX)*.44),-1,1);
    const globalY = clamp((state.py-cy)/Math.max(20,(maxY-minY)*.48),-1,1);
    const power = state.pointerType==="touch" || state.pointerType==="pen" ? .75 : 1.1;
    for (const g of list) {
      const f = g.fontSize;
      const dx=state.px-(b.left+(g.left+g.right)/2);
      const dy=state.py-(b.top+(g.top+g.bottom)/2);
      const reach=Math.max(48,f*1.9);
      const near=Math.exp(-(dx*dx+dy*dy)/(reach*reach*1.28));
      const ampX=clamp(f*.29,7,24)*power;
      const ampY=clamp(f*.37,9,29)*power;
      g.tx=globalX*ampX*.67+clamp(dx/(reach*.65),-1,1)*near*ampX*.82;
      g.ty=globalY*ampY*.52+clamp(dy/(reach*.54),-1,1)*near*ampY*.85;
    }
    keepSpacing(state,"tx");
  }

  function tick(state, now) {
    state.frame=0;
    if (preference.matches || document.hidden) { clear(state); return; }
    if (state.active) setTargets(state);
    const dt=state.last ? Math.min(40,now-state.last):16.7;
    state.last=now;
    let changing=false;
    for (const g of state.glyphs) {
      const response=state.active ? 10.4+(g.index%7)*.69 : 10;
      const alpha=1-Math.exp(-dt*response/1000);
      g.x+=(g.tx-g.x)*alpha;
      g.y+=(g.ty-g.y)*alpha;
    }
    keepSpacing(state,"x");
    for (const g of state.glyphs) {
      if(Math.abs(g.tx-g.x)<.08)g.x=g.tx; else changing=true;
      if(Math.abs(g.ty-g.y)<.08)g.y=g.ty; else changing=true;
      g.glyph.style.transform="translate3d("+g.x.toFixed(2)+"px,"+g.y.toFixed(2)+"px,0)";
    }
    if(changing)state.frame=requestAnimationFrame(t=>tick(state,t));
    else if(!state.active)clear(state);
    else state.last=0;
  }
  function animate(state) {
    if(!state.frame){state.last=0;state.frame=requestAnimationFrame(t=>tick(state,t));}
  }
  function follow(state,x,y,type) {
    if(preference.matches || document.hidden) return;
    // Don't alter the source while selecting text with a mouse.
    if(type==="mouse" && window.getSelection()?.type==="Range") return;
    if(!build(state)) return;
    state.px=x;state.py=y;state.pointerType=type;state.active=true;
    animate(state);
  }
  function release(state) {
    if(!state.overlay)return;
    state.active=false;
    for(const g of state.glyphs)g.tx=g.ty=0;
    animate(state);
  }
  function touchById(list,id) { return Array.from(list).find(t=>t.identifier===id); }
  for(const state of states) {
    const {el}=state;
    el.addEventListener("pointermove",e=>{
      if(e.pointerType==="mouse" && e.buttons===0)follow(state,e.clientX,e.clientY,"mouse");
    },{passive:true});
    el.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse" && state.touchId===null)release(state);});
    el.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")clear(state);},{passive:true});
    // Native passive touch events allow BOTH axes without cancelling the user's
    // ordinary page scrolling or pinch-to-zoom. Only a touch that begins on
    // this marked heading can activate it. No touch-action:none on the page.
    el.addEventListener("touchstart",e=>{
      if(e.touches.length!==1){state.touchId=null;release(state);return;}
      const t=e.changedTouches[0];state.touchId=t.identifier;
      follow(state,t.clientX,t.clientY,"touch");
    },{passive:true});
    el.addEventListener("touchmove",e=>{
      if(e.touches.length!==1){state.touchId=null;release(state);return;}
      const t=touchById(e.touches,state.touchId);
      if(!t)return;
      const b=el.getBoundingClientRect();
      if(t.clientX<b.left-24||t.clientX>b.right+24||t.clientY<b.top-24||t.clientY>b.bottom+24){
        release(state);return;
      }
      follow(state,t.clientX,t.clientY,"touch");
    },{passive:true});
    for(const event of ["touchend","touchcancel"])el.addEventListener(event,e=>{
      if(touchById(e.changedTouches,state.touchId)){state.touchId=null;release(state);}
    },{passive:true});
  }
  // Scrolling does not lock navigation. Mouse movement is reactivated by the
  // next pointer event; a touch animation follows the heading while it is visible.
  window.addEventListener("scroll",()=>{
    for(const state of states)if(state.overlay){
      if(state.touchId===null){clear(state);continue;}
      const b=state.el.getBoundingClientRect();
      if(b.bottom<0||b.top>innerHeight||state.py<b.top-24||state.py>b.bottom+24)clear(state);
      else animate(state);
    }
  },{passive:true});
  window.addEventListener("resize",()=>states.forEach(clear),{passive:true});
  window.addEventListener("blur",()=>states.forEach(clear));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)states.forEach(clear);});
  preference.addEventListener("change",()=>states.forEach(clear));
  document.fonts?.ready.then(()=>states.forEach(clear));
})();
