/* Original continuous 3-D sculpture, inspired by the supplied hero artwork.
   A closed twisted ribbon, smooth two-sided mesh, and local studio reflections.
   No remote model, texture, API or CDN. The original image remains the fallback. */
const hero = document.querySelector("#hero-art");
const canvas = document.querySelector("#hero-ribbon");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let started = false;
async function start() {
  if (started || !hero || !canvas || preference.matches) return;
  started = true;
  let renderer;
  try {
    const T = await import("../assets/vendor/three/three.module.js");
    if (preference.matches) { started = false; return; }
    const context = canvas.getContext("webgl2", {alpha:true, antialias:true, powerPreference:"low-power"});
    if (!context) { started = false; return; }
    renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
    renderer.setClearColor(0x000000,0);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.55));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .95;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-2.35,2.35,2.35,-2.35,0.1,50);
    camera.position.set(0,0,9);
    camera.lookAt(0,0,0);
    // Virtual softboxes provide actual metal reflections, entirely locally.
    const studio = new T.Scene();
    studio.background = new T.Color(0.035,0.035,0.04);
    const pmrem = new T.PMREMGenerator(renderer);
    const panels = [];
    function panel(x,y,z,w,h,r,g,b) {
      const gmt = new T.PlaneGeometry(w,h);
      const mat = new T.MeshBasicMaterial({
        color:new T.Color(r,g,b), toneMapped:false, side:T.DoubleSide
      });
      const mesh = new T.Mesh(gmt,mat);
      mesh.position.set(x,y,z); mesh.lookAt(0,0,0);
      studio.add(mesh); panels.push(mesh);
    }
    panel(-3,3,4,3.3,6.0,5.4,4.7,3.5);
    panel(4,1,3,1.25,6.8,4.5,4.8,5.5);
    panel(0,5,-1,5.8,2.5,5.2,5.0,4.5);
    panel(-4,-1,-3,2.4,5.3,2.1,1.45,.85);
    panel(1,-4,2,5.5,1.4,2.0,1.7,1.3);
    panel(3,1,-5,2.3,5.6,4.2,3.5,2.3);
    const env = pmrem.fromScene(studio, 0.035, 0.1, 30);
    scene.environment = env.texture;
    pmrem.dispose();
    for (const mesh of panels) { mesh.geometry.dispose(); mesh.material.dispose(); }
    const gold = new T.MeshPhysicalMaterial({
      color:0xd9b476, metalness:1, roughness:.33, envMapIntensity:1.08, anisotropy:.17,
      clearcoat:.12, clearcoatRoughness:.27, side:T.DoubleSide
    });
    const charcoal = new T.MeshPhysicalMaterial({
      color:0xffffff, vertexColors:true, metalness:1, roughness:.26, envMapIntensity:1.30,
      clearcoat:.24, side:T.DoubleSide
    });
    const edge = new T.MeshStandardMaterial({
      color:0xf2d19b, metalness:1, roughness:.25, envMapIntensity:1.4,
      side:T.DoubleSide
    });
    const ribbon = new T.Group();
    scene.add(ribbon);
    // A smooth sculptural closed loop with two high shoulders, a shallower
    // forward crossover and deep rounded return. It is modelled in three
    // dimensions from the original reference silhouette.
    const N=320, M=24, thick=.026, TAU=Math.PI*2;
    // The centerline is traced from the prior artwork's front silhouette.
    // A continuous radial frame, rather than independent twisted sections,
    // keeps the return loop rounded and its metal thickness coherent.
    // [reference x, reference y, depth, radial angle from positive X]
    const samples=[
      [176,120,.40, 2.80], [250,151,.65, 2.30],
      [327,207,.90, 1.93], [401,262,1.05, 1.58],
      [474,296,1.07, 1.25], [532,300,.94, .98],
      [590,275,.72,.69], [641,230,.42,.37],
      [670,171,.04,0], [653,128,-.36,-.29],
      [609,109,-.65,-.55], [559,138,-.87,-.82],
      [502,185,-.98,-1.02], [449,241,-.94,-1.22],
      [425,302,-.77,-1.40], [428,345,-.58,-1.55],
      [420,382,-.39,-1.70], [402,414,-.23,-1.85],
      [378,435,-.14,-1.97], [350,434,-.14,-2.09],
      [321,410,-.23,-2.24], [281,360,-.42,-2.39],
      [232,287,-.52,-2.55], [178,244,-.48,-2.74],
      [132,207,-.34,-2.92], [114,169,-.13,-3.14],
      [135,132,.13,-3.38]
    ];
    const spine=new T.CatmullRomCurve3(samples.map(([x,y,z])=>new T.Vector3((x-398)/165,(265-y)/165,z)),true,"catmullrom",.48);
    const radialCurve=new T.CatmullRomCurve3(samples.map(([, , , a])=>new T.Vector3(Math.cos(a),0,Math.sin(a))),true,"catmullrom",.5);
    const frames=[];
    for(let i=0;i<N;i++){
      const t=i/N;
      const origin=spine.getPoint(t);
      const tangent=spine.getTangent(t).normalize();
      const radial=radialCurve.getPoint(t).normalize();
      const a=Math.atan2(radial.z,radial.x);
      radial.addScaledVector(tangent,-radial.dot(tangent)).normalize();
      const span=new T.Vector3().crossVectors(radial,tangent).normalize();
      const forward=Math.max(0,Math.sin(a)),rear=Math.max(0,-Math.sin(a));
      const lower=Math.exp(-Math.pow(Math.atan2(Math.sin(a+1.90),Math.cos(a+1.90))/.62,2));
      const shoulder=Math.cos(a)*Math.cos(a);
      const roll=.22+.38*shoulder+.79*forward*forward+.73*lower-.13*Math.sin(2*a);
      span.applyAxisAngle(tangent,-roll);
      const normal=new T.Vector3().crossVectors(tangent,span).normalize();
      const half=.257+.025*shoulder-.062*lower;
      frames.push({origin,tangent,half:span.multiplyScalar(half),normal,camber:.035+.02*lower,lower,lowerEdge:-Math.tanh(span.y/.065)});
    }
    // Parallel transport across the deep U avoids the radial frame's
    // singularity where the return curves around its lowest point.
    const begin=Math.round(N*14/samples.length), finish=Math.round(N*23/samples.length);
    const transported=[frames[begin].half.clone().normalize()];
    const q=new T.Quaternion();
    for(let i=begin+1;i<=finish;i++){
      q.setFromUnitVectors(frames[i-1].tangent, frames[i].tangent);
      transported.push(transported.at(-1).clone().applyQuaternion(q).normalize());
    }
    const last=transported.at(-1), target=frames[finish].half.clone().normalize();
    const correction=Math.atan2(frames[finish].tangent.dot(new T.Vector3().crossVectors(last,target)),last.dot(target));
    for(let i=begin+1;i<finish;i++){
      const frame=frames[i], f=(i-begin)/(finish-begin);
      const span=transported[i-begin].clone().applyAxisAngle(frame.tangent,correction*T.MathUtils.smoothstep(f,0,1));
      frame.half.copy(span.multiplyScalar(frame.half.length()));
      frame.normal.crossVectors(frame.tangent,frame.half).normalize();
      frame.lowerEdge=-Math.tanh(frame.half.y/.065);
    }
    function point(i,v,side){
      const {origin,half,normal,camber}=frames[i%N];
      return origin.clone().addScaledVector(half,v)
        .addScaledVector(normal,camber*(1-v*v)+side*thick*.5);
    }
    function sheet(side,material) {
      const pos=[], ids=[], uv=[], colors=[];
      const darkTone=new T.Color(0x383a3e), champagneTone=new T.Color(0xcda66b);
      // Vertices on a closed loop: no duplicate seam normals.
      for(let i=0;i<N;i++){
        for(let j=0;j<=M;j++){
          const p=point(i,j/M*2-1,side);pos.push(p.x,p.y,p.z);
          uv.push(j/M,i/N);
          if(side<0){
            const {lower,lowerEdge}=frames[i];
            // A champagne-brushed lip follows the deep return. A soft
            // material transition retains the deep charcoal inner surface.
            const v=(j/M*2-1)*lowerEdge;
            const mix=T.MathUtils.smoothstep(v,-.06,.77)*Math.pow(lower,.65);
            const color=darkTone.clone().lerp(champagneTone,mix);
            colors.push(color.r,color.g,color.b);
          }
        }
      }
      for(let i=0;i<N;i++){
        const row=i*(M+1), next=((i+1)%N)*(M+1);
        for(let j=0;j<M;j++){
          const a=row+j,b=next+j,c=next+j+1,d=row+j+1;
          if(side>0) ids.push(a,b,c,a,c,d);
          else ids.push(a,c,b,a,d,c);
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      if(side<0) geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      geometry.setIndex(ids);geometry.computeVertexNormals();
      ribbon.add(new T.Mesh(geometry,material));
    }
    sheet(1,gold);sheet(-1,charcoal);
    for(const v of [-1,1]){
      const pos=[],ids=[];
      for(let i=0;i<N;i++){
        for(const side of [-1,1]){
          const p=point(i,v,side);pos.push(p.x,p.y,p.z);
        }
      }
      for(let i=0;i<N;i++){
        const a=2*i,b=2*((i+1)%N);
        ids.push(a,b,b+1,a,b+1,a+1);
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      g.setIndex(ids);g.computeVertexNormals();
      ribbon.add(new T.Mesh(g,edge));
    }
    const centerBox = new T.Box3().setFromObject(ribbon);
    const midpoint = centerBox.getCenter(new T.Vector3());
    ribbon.children.forEach(mesh => mesh.geometry.translate(-midpoint.x,-midpoint.y,-midpoint.z));
    const motion = new T.Group(); motion.add(ribbon); scene.add(motion);
    motion.rotation.z = 0;
    let visible = false, contextLost = false, frame=0, previous=0, angle=0, hoverX=0, hoverY=0;
    let pitch=0, yaw=0;
    function draw() {
      ribbon.rotation.set(pitch,angle+yaw,0);
      renderer.render(scene,camera);
    }
    function resize() {
      const w=hero.clientWidth,h=hero.clientHeight;
      if(!w || !h)return;
      renderer.setSize(w,h,false);
      const aspect=w/h;
      // Preserve the reference artwork proportions and fit the entire rigid loop.
      const viewHeight=Math.max(4.65/aspect,3.28);
      camera.left=-viewHeight*aspect/2; camera.right=viewHeight*aspect/2;
      camera.top=viewHeight/2; camera.bottom=-viewHeight/2;
      camera.updateProjectionMatrix();draw();
    }
    function tick(now) {
      frame=0;
      if(!visible||contextLost||document.hidden||preference.matches) return;
      const dt=previous?Math.min((now-previous)/1000,.055):0;
      previous=now;
      angle=(angle+dt*(Math.PI*2/19))%(Math.PI*2);
      pitch+=(hoverY-pitch)*.065;
      yaw+=(hoverX-yaw)*.065;
      draw();
      frame=requestAnimationFrame(tick);
    }
    function sync() {
      if(preference.matches||contextLost) hero.classList.remove("is-3d-ready");
      else hero.classList.add("is-3d-ready");
      if(visible&&!contextLost&&!document.hidden&&!preference.matches&&!frame){
        previous=0;frame=requestAnimationFrame(tick);
      } else if((!visible||contextLost||document.hidden||preference.matches)&&frame){
        cancelAnimationFrame(frame);frame=0;previous=0;
      }
    }
    const observer=new IntersectionObserver(entries=>{
      visible=entries.some(entry=>entry.isIntersecting);
      sync();
    },{threshold:.08});
    observer.observe(hero);
    if("ResizeObserver" in window)new ResizeObserver(resize).observe(hero);
    else window.addEventListener("resize",resize);
    hero.addEventListener("pointermove",e=>{
      if(e.pointerType!=="mouse")return;
      const b=hero.getBoundingClientRect();
      hoverX=((e.clientX-b.left)/b.width-.5)*.32;
      hoverY=-((e.clientY-b.top)/b.height-.5)*.22;
    });
    hero.addEventListener("pointerleave",()=>{hoverX=0;hoverY=0;});
    preference.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    canvas.addEventListener("webglcontextlost",()=>{
      cancelAnimationFrame(frame);frame=0;contextLost=true;
      hero.classList.remove("is-3d-ready");
    });
    resize();sync();
  } catch(error) {
    // Static generated hero artwork remains fully usable without WebGL.
    if(renderer)renderer.dispose();
    hero.classList.remove("is-3d-ready");
    console.warn("Hero animation unavailable; showing original artwork.",error.message);
  }
}
if("IntersectionObserver" in window){
  let gate=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)&&!preference.matches){ gate.disconnect();start(); }
  },{rootMargin:"150px"});
  gate.observe(hero);
  preference.addEventListener("change",()=>{ if(!preference.matches)start(); });
}
