const { $, $$ } = Core;

const SLIDES = [
  { img: "img/hero.jpg", title: "Despierta frente al mar" },
  { img: "img/reflejo.jpg", title: "Piscinas que tocan el cielo" },
  { img: "img/atardecer.jpg", title: "Atardeceres sin prisa" },
];

Core.init({ brand: "Marea", loaderNote: "Bajamos la marea", loaderDuration: 2.2 });

/* =========================================================
   HERO: slideshow WebGL con transición de "ola" (ruido + desplazamiento)
   ========================================================= */
const slider = (() => {
  const canvas = $("[data-gl]");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const loader = new THREE.TextureLoader();
  const textures = SLIDES.map((s) => {
    const t = loader.load(s.img, (tex) => { tex.userData.size = new THREE.Vector2(tex.image.width, tex.image.height); });
    t.minFilter = THREE.LinearFilter;
    t.userData.size = new THREE.Vector2(16, 10);
    return t;
  });

  const u = {
    uFrom: { value: textures[0] }, uTo: { value: textures[1] },
    uFromSize: { value: new THREE.Vector2(16, 10) }, uToSize: { value: new THREE.Vector2(16, 10) },
    uRes: { value: new THREE.Vector2(1, 1) }, uProgress: { value: 0 }, uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uScroll: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uFrom, uTo;
      uniform vec2 uFromSize, uToSize, uRes, uMouse;
      uniform float uProgress, uTime, uScroll;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 w=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),w.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),w.x), w.y); }
      vec2 cover(vec2 uv, vec2 img){ float rs=uRes.x/uRes.y, ri=img.x/img.y;
        vec2 s = rs<ri ? vec2(rs/ri,1.) : vec2(1.,ri/rs); return (uv-.5)*s+.5; }

      void main(){
        vec2 uv = vUv;
        // vaivén suave del agua + leve parallax con el ratón
        uv += vec2(sin(uv.y*6. + uTime*.6), cos(uv.x*5. + uTime*.5)) * .0025;
        uv += (uMouse - .5) * .015;
        uv = (uv - .5) * (1. - uScroll*.12) + .5;

        float n = noise(uv*3. + uTime*.1)*.6 + noise(uv*9.)*.25;
        float shape = (1. - uv.y)*.55 + n*.7;
        float t = uProgress*1.7 - .35;
        float m = smoothstep(t - .12, t + .12, shape);     // 1 = imagen anterior
        float edge = m*(1.-m)*4.;

        vec2 uvFrom = (uv - .5)*(1. - uProgress*.08) + .5 + vec2(0., edge*.06);
        vec2 uvTo   = (uv - .5)*(1. + (1.-uProgress)*.15) + .5 - vec2(0., edge*.06);
        vec3 a = texture2D(uFrom, cover(uvFrom, uFromSize)).rgb;
        vec3 b = texture2D(uTo, cover(uvTo, uToSize)).rgb;
        vec3 col = mix(b, a, m);
        col += edge * vec3(.9, .95, 1.) * .25;            // espuma en el borde de la ola
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const resize = () => { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); u.uRes.value.set(canvas.clientWidth, canvas.clientHeight); };
  resize(); addEventListener("resize", resize);
  const mouse = new THREE.Vector2(0.5, 0.5);
  addEventListener("pointermove", (e) => mouse.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight));
  ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom top", onUpdate: (s) => (u.uScroll.value = s.progress) });

  let visible = true;
  ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive) });
  gsap.ticker.add((time) => {
    if (!visible) return;
    u.uTime.value = time;
    u.uMouse.value.lerp(mouse, 0.05);
    u.uFromSize.value.copy(u.uFrom.value.userData.size);
    u.uToSize.value.copy(u.uTo.value.userData.size);
    renderer.render(scene, camera);
  });

  /* lógica del carrusel */
  let current = 0, busy = false, timer;
  const bars = $$("[data-bars] b");
  const titleEl = $("[data-slide-title]");
  function fillBar() {
    bars.forEach((b, i) => gsap.set(b, { scaleX: i < current ? 1 : 0 }));
    gsap.fromTo(bars[current], { scaleX: 0 }, { scaleX: 1, duration: 6, ease: "none" });
    clearTimeout(timer);
    timer = setTimeout(() => go((current + 1) % SLIDES.length), 6000);
  }
  function go(next) {
    if (busy || next === current) return;
    busy = true;
    u.uFrom.value = textures[current];
    u.uTo.value = textures[next];
    u.uProgress.value = 0;
    gsap.to(u.uProgress, { value: 1, duration: 1.8, ease: "power2.inOut", onComplete: () => { u.uFrom.value = textures[next]; u.uProgress.value = 0; busy = false; } });
    // título
    gsap.to($$(".wi", titleEl), {
      yPercent: -115, duration: 0.6, stagger: 0.03, ease: "power3.in",
      onComplete: () => {
        titleEl.textContent = SLIDES[next].title;
        delete titleEl.dataset.splitDone;
        Core.split(titleEl);
        gsap.fromTo($$(".wi", titleEl), { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.05, ease: "expo.out" });
      },
    });
    current = next;
    $("[data-slide-n]").textContent = String(next + 1).padStart(2, "0");
    fillBar();
  }
  $(".hero").addEventListener("click", () => go((current + 1) % SLIDES.length));
  setTimeout(fillBar, 3200);
  return { go };
})();

/* =========================================================
   Buscador de disponibilidad (simulado)
   ========================================================= */
(() => {
  const inEl = $("[data-in]"), outEl = $("[data-out]");
  const iso = (d) => d.toISOString().slice(0, 10);
  const d1 = new Date(); d1.setDate(d1.getDate() + 14);
  const d2 = new Date(d1); d2.setDate(d2.getDate() + 3);
  inEl.value = iso(d1); outEl.value = iso(d2); inEl.min = iso(new Date());
  inEl.addEventListener("change", () => { if (outEl.value <= inEl.value) { const d = new Date(inEl.value); d.setDate(d.getDate() + 2); outEl.value = iso(d); } });

  $("[data-search]").addEventListener("submit", (e) => {
    e.preventDefault();
    const nights = Math.max(1, Math.round((new Date(outEl.value) - new Date(inEl.value)) / 864e5));
    const rooms = 1 + (new Date(inEl.value).getDate() % 4);
    const price = 260 + (new Date(inEl.value).getMonth() >= 5 && new Date(inEl.value).getMonth() <= 8 ? 90 : 0);
    const box = $("[data-result]");
    box.innerHTML = `<p>✓ <b>${rooms} habitaciones disponibles</b> para ${nights} ${nights === 1 ? "noche" : "noches"} · desde <b>${price} €/noche</b> · desayuno incluido. <a href="#suites" style="text-decoration:underline">Ver suites →</a></p>`;
    gsap.fromTo(box, { height: 0 }, { height: "auto", duration: 0.7, ease: "expo.out" });
    gsap.from($("p", box), { y: 20, opacity: 0, duration: 0.6, delay: 0.15 });
  });
})();

/* =========================================================
   Suites: sección fijada, cada imagen entra con un círculo
   ========================================================= */
(() => {
  const imgs = $$("[data-suite-media] img");
  const texts = $$("[data-suite-texts] article");
  const dots = $$("[data-suite-dots] i");
  gsap.set(imgs.slice(1), { clipPath: "circle(0% at 50% 50%)" });
  dots[0].classList.add("is-active");

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: ".suites", pin: ".suites__pin", start: "top top", end: "+=" + imgs.length * 80 + "%", scrub: 1,
      onUpdate: (s) => {
        const i = Math.min(imgs.length - 1, Math.floor(s.progress * imgs.length * 0.999 + 0.15));
        dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
      },
    },
  });
  imgs.slice(1).forEach((img, k) => {
    const i = k + 1;
    tl.to(img, { clipPath: "circle(75% at 50% 50%)", ease: "power2.inOut", duration: 1 }, i - 1 + 0.2)
      .fromTo(img, { scale: 1.3 }, { scale: 1, ease: "power2.out", duration: 1 }, i - 1 + 0.2)
      .to(texts[i - 1], { opacity: 0, y: -40, duration: 0.4 }, i - 1 + 0.3)
      .fromTo(texts[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, i - 1 + 0.7);
  });
  tl.to({}, { duration: 0.3 });
})();

/* =========================================================
   "Ahora en Marea": hora, temperatura del agua, puesta de sol y marea
   ========================================================= */
(() => {
  const LAT = 36.2, LON = -5.95; // Costa de Cádiz
  const SEA = [16, 15, 15, 16, 18, 20, 22, 23, 22, 20, 18, 17];
  const rad = Math.PI / 180;

  function sunsetToday() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const N = Math.floor((now - start) / 864e5);
    const decl = 23.44 * Math.sin(rad * (360 / 365) * (284 + N));
    const H = Math.acos(-Math.tan(LAT * rad) * Math.tan(decl * rad)) / rad; // grados
    const B = rad * (360 / 365) * (N - 81);
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // ecuación del tiempo (min)
    const noonUTC = 12 - LON / 15 - eot / 60;
    const sunsetUTC = noonUTC + H / 15;
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0) + sunsetUTC * 3600e3);
    return d;
  }
  const fmt = (d) => d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

  function tick() {
    const now = new Date();
    $("[data-now-time]").textContent = fmt(now);
    const ss = sunsetToday();
    $("[data-now-sunset]").textContent = fmt(ss);
    const diff = Math.round((ss - now) / 60000);
    $("[data-now-left]").textContent = diff > 0 ? `Faltan ${Math.floor(diff / 60)} h ${diff % 60} min · aprox.` : "Ya ha caído el sol · mañana más";
    // marea semidiurna aproximada (12 h 25 min)
    const phase = ((now / 3600e3) % 12.42) / 12.42;
    $("[data-now-tide]").textContent = phase < 0.25 ? "Subiendo" : phase < 0.5 ? "Pleamar" : phase < 0.75 ? "Bajando" : "Bajamar";
  }
  $("[data-now-sea]").textContent = SEA[new Date().getMonth()] + "°";
  tick(); setInterval(tick, 30000);
})();
