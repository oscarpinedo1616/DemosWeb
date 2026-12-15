/* =========================================================
   BRUMA — interacción
   GSAP + ScrollTrigger · Lenis · Three.js (shader sobre foto)
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const isTouch = matchMedia("(pointer: coarse)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

/* ---------------------------------------------------------
   0. Datos
   --------------------------------------------------------- */
const ACTS = [
  { n: "I",   name: "Pan y brasa",   time: "19:00", img: "img/pan.jpg",      desc: "Masa madre de 48 h tostada sobre sarmiento, mantequilla ahumada." },
  { n: "II",  name: "Huerta",        time: "19:30", img: "img/ensalada.jpg", desc: "Hojas, brotes y flores recogidas esta mañana en Aranjuez." },
  { n: "III", name: "Caldo de roca", time: "20:00", img: "img/sopa.jpg",     desc: "Gamba roja y pescado de roca, reducido durante toda la tarde." },
  { n: "IV",  name: "Mar crudo",     time: "20:30", img: "img/sushi.jpg",    desc: "Pescado de lonja cortado al momento, aliño de cítricos y algas." },
  { n: "V",   name: "Brasa de mar",  time: "21:00", img: "img/salmon.jpg",   desc: "Pieza del día sobre la parrilla, beurre blanc de hinojo." },
  { n: "VI",  name: "Fuego",         time: "21:30", img: "img/carne.jpg",    desc: "Vaca madurada 60 días, sal de humo y patata a la llama." },
  { n: "VII", name: "Dulce final",   time: "22:00", img: "img/postre.jpg",   desc: "Fresas, nata cuajada y helado de leche quemada." },
];

const MOODS = [
  { id: "fuego", label: "Fuego", color: "#ff5a1f", img: "img/carne.jpg",
    dishes: [["Vaca madurada a la brasa", "60 días"], ["Pimientos al rescoldo", "Encina"], ["Patata a la llama", "Sal de humo"]],
    pair: "Garnacha de Gredos" },
  { id: "mar", label: "Mar", color: "#4fb3ff", img: "img/mariscos.jpg",
    dishes: [["Gamba roja en sal", "Santa Pola"], ["Ostra a la brasa", "Mantequilla de algas"], ["Caldo de roca", "6 h"]],
    pair: "Albariño sobre lías" },
  { id: "huerta", label: "Huerta", color: "#9ad84f", img: "img/ensalada.jpg",
    dishes: [["Hojas del día", "Aranjuez"], ["Alcachofa confitada", "Aceite de humo"], ["Tomate y fresa", "Vinagre de higo"]],
    pair: "Kombucha de hinojo" },
  { id: "calma", label: "Calma", color: "#eac27c", img: "img/postre.jpg",
    dishes: [["Pan con mantequilla tostada", "Masa 1924"], ["Arroz meloso de setas", "Sierra Norte"], ["Fresas y nata cuajada", "Temporada"]],
    pair: "Oloroso dulce" },
];

/* ---------------------------------------------------------
   1. Scroll suave
   --------------------------------------------------------- */
const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id === "#top" ? 0 : id, { duration: 1.8 }); }
  })
);

/* ---------------------------------------------------------
   2. Utilidades de texto
   --------------------------------------------------------- */
function splitChars(el) {
  const text = el.textContent;
  el.textContent = "";
  [...text].forEach((ch) => {
    const s = document.createElement("span");
    s.className = "char";
    s.setAttribute("aria-hidden", "true");
    s.textContent = ch === " " ? " " : ch;
    el.appendChild(s);
  });
  return $$(".char", el);
}
function splitWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(" ");
  return $$(".word", el);
}
$$(".split, [data-footer-word]").forEach(splitChars);

/* ---------------------------------------------------------
   3. Generar tarjetas de los actos
   --------------------------------------------------------- */
$("[data-acts-track]").innerHTML = ACTS.map((a) => `
  <article class="act" data-cursor-text="${a.time}">
    <div class="act__media">
      <img src="${a.img}" alt="${a.name}" loading="lazy" />
      <span class="act__num">${a.n}</span>
      <span class="act__time mono">${a.time}</span>
    </div>
    <div class="act__info"><h3>${a.name}</h3><p>${a.desc}</p></div>
  </article>`).join("");

/* ---------------------------------------------------------
   4. "En directo": qué se cocina ahora mismo (hora de Madrid)
   --------------------------------------------------------- */
function madridNow() {
  const parts = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const h = +parts.find((p) => p.type === "hour").value;
  const m = +parts.find((p) => p.type === "minute").value;
  return { h, m, mins: h * 60 + m, label: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` };
}
function updateLive() {
  const now = madridNow();
  $("[data-live-clock]").textContent = now.label;
  $("[data-clock]").textContent = now.label;

  let idx = -1;
  if (now.mins >= 19 * 60 && now.mins < 22 * 60 + 30) idx = Math.min(6, Math.floor((now.mins - 19 * 60) / 30));
  else if (now.mins >= 13 * 60 + 30 && now.mins < 16 * 60) idx = Math.min(6, Math.floor((now.mins - (13 * 60 + 30)) / 21));

  const dishEl = $("[data-live-dish]");
  $$(".act").forEach((c, i) => c.classList.toggle("is-now", i === idx));
  if (idx >= 0) dishEl.textContent = `Acto ${ACTS[idx].n} · ${ACTS[idx].name}`;
  else dishEl.textContent = now.mins < 13 * 60 + 30 ? "Encendiendo brasas · 13:30" : "Brasas en reposo · 19:00";
}
updateLive();
setInterval(updateLive, 20000);

/* ---------------------------------------------------------
   5. HERO WebGL: foto del chef con distorsión líquida,
      separación RGB según la velocidad del scroll y onda bajo el ratón
   --------------------------------------------------------- */
const heroCanvas = $("[data-hero-gl]");
const heroGL = (() => {
  const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTex: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImg: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 },
    uVel: { value: 0 },
    uHover: { value: 0 },
    uReveal: { value: 0 },
    uProgress: { value: 0 },
    uAccent: { value: new THREE.Color(MOODS[0].color) },
  };

  new THREE.TextureLoader().load("img/chef.jpg", (tex) => {
    tex.minFilter = THREE.LinearFilter;
    uniforms.uTex.value = tex;
    uniforms.uImg.value.set(tex.image.width, tex.image.height);
  });

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform vec2 uRes, uImg, uMouse;
      uniform float uTime, uVel, uHover, uReveal, uProgress;
      uniform vec3 uAccent;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }

      // equivalente a object-fit: cover
      vec2 cover(vec2 uv){
        float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
        vec2 s = rs < ri ? vec2(rs / ri, 1.) : vec2(1., ri / rs);
        return (uv - .5) * s + .5;
      }

      void main(){
        vec2 uv = vUv;
        vec2 asp = vec2(uRes.x / uRes.y, 1.);

        // zoom de entrada + zoom al hacer scroll
        float zoom = 1. - .18 * (1. - uReveal) - .12 * uProgress;
        uv = (uv - .5) * zoom + .5;
        uv.y += uProgress * .08;

        // onda líquida alrededor del ratón
        vec2 d = (uv - uMouse) * asp;
        float dist = length(d);
        float ripple = sin(dist * 28. - uTime * 3.5) * exp(-dist * 5.) * .018 * uHover;
        uv += normalize(d + 1e-5) * ripple;

        // humo: desplazamiento con ruido que crece con la velocidad
        float n = noise(uv * 4. + uTime * .15);
        uv.x += (n - .5) * (.006 + abs(uVel) * .0009);

        vec2 c = cover(uv);
        float shift = .0025 + abs(uVel) * .0007 + abs(ripple) * .6;
        vec3 col;
        col.r = texture2D(uTex, c + vec2(shift, 0.)).r;
        col.g = texture2D(uTex, c).g;
        col.b = texture2D(uTex, c - vec2(shift, 0.)).b;

        // gradación cinematográfica
        float l = dot(col, vec3(.299, .587, .114));
        col = mix(vec3(l), col, .85);
        col *= .62;
        col += uAccent * .22 * exp(-dist * 4.) * uHover;           // calor bajo el cursor
        col *= smoothstep(1.3, .2, length((vUv - .5) * asp * .9)); // viñeta
        col *= mix(1., .35, uProgress);                            // oscurece al salir
        col *= uReveal;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const resize = () => {
    const w = heroCanvas.clientWidth, h = heroCanvas.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  };
  resize();
  addEventListener("resize", resize);

  const mouse = new THREE.Vector2(0.5, 0.5);
  let hoverTarget = 0;
  heroCanvas.parentElement.addEventListener("pointermove", (e) => {
    const r = heroCanvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    hoverTarget = 1;
  });
  heroCanvas.parentElement.addEventListener("pointerleave", () => (hoverTarget = 0));

  let visible = true;
  ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive) });

  gsap.ticker.add((t) => {
    if (!visible) return;
    uniforms.uTime.value = t;
    uniforms.uMouse.value.lerp(mouse, 0.08);
    uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.05;
    uniforms.uVel.value += ((lenis.velocity || 0) - uniforms.uVel.value) * 0.12;
    renderer.render(scene, camera);
  });

  return { uniforms };
})();

/* ---------------------------------------------------------
   6. Cursor + magnéticos
   --------------------------------------------------------- */
const cursor = $("[data-cursor]");
const cursorLabel = $("[data-cursor-label]");
function bindCursor(scope = document) {
  if (isTouch) return;
  $$("a, button", scope).forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });
  $$("[data-cursor-text]", scope).forEach((el) => {
    el.addEventListener("mouseenter", () => { cursorLabel.textContent = el.dataset.cursorText; cursor.classList.add("is-text"); });
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-text"));
  });
}
if (!isTouch) {
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3" });
  addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
  $$(".magnetic").forEach((el) => {
    const mx = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1, 0.4)" });
    const my = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.35);
      my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener("mouseleave", () => { mx(0); my(0); });
  });
}

/* ---------------------------------------------------------
   7. Preloader: fotos que se suceden y la última se expande
      hasta convertirse en el hero
   --------------------------------------------------------- */
document.body.classList.add("is-loading");
gsap.set(".hero__title .char", { yPercent: 105 });
gsap.set(".hero-fade, .nav > *", { autoAlpha: 0, y: 24 });

const stackImgs = $$("[data-loader-stack] img");
const LOAD = reduceMotion ? 0.4 : 2.8;
const counter = { v: 0 };

const intro = gsap.timeline();
intro.to(counter, { v: 100, duration: LOAD, ease: "power2.inOut", onUpdate: () => ($("[data-count]").textContent = Math.round(counter.v)) }, 0);
stackImgs.forEach((img, i) => {
  intro.to(img, { clipPath: "inset(0% 0 0 0)", duration: 0.5, ease: "expo.out" }, (i / stackImgs.length) * LOAD);
});
intro
  .to(".loader__row", { autoAlpha: 0, duration: 0.5 }, LOAD + 0.1)
  .to("[data-loader-stack]", { width: "100vw", height: "100vh", duration: 1.3, ease: "expo.inOut" }, LOAD + 0.15)
  .to(heroGL.uniforms.uReveal, { value: 1, duration: 1.6, ease: "power2.out" }, LOAD + 1.1)
  .to("[data-loader]", { autoAlpha: 0, duration: 0.7 }, LOAD + 1.35)
  .to(".hero__title .char", { yPercent: 0, duration: 1.5, stagger: 0.06, ease: "expo.out" }, LOAD + 1.3)
  .to(".hero-fade, .nav > *", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.07, ease: "power3.out" }, LOAD + 1.6)
  .add(() => {
    document.body.classList.remove("is-loading");
    $("[data-loader]").remove();
    lenis.start();
    ScrollTrigger.refresh();
  });

/* ---------------------------------------------------------
   8. Scroll
   --------------------------------------------------------- */

// 8.1 Hero: el título se abre y la imagen se oscurece
gsap.to(".hero__title .char", {
  yPercent: (i) => [-20, 30, -40, 25, -15][i] ?? 0,
  rotate: (i) => [-6, 4, -3, 5, -4][i] ?? 0,
  ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
});
gsap.to(heroGL.uniforms.uProgress, {
  value: 1, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
});

// 8.2 Marquee que responde a la velocidad del scroll
(() => {
  const track = $("[data-marquee]");
  track.innerHTML += track.innerHTML;
  let x = 0, dir = -1;
  gsap.ticker.add(() => {
    const v = lenis.velocity || 0;
    if (v) dir = v > 0 ? -1 : 1;
    x += (0.7 + Math.abs(v) * 0.3) * dir;
    const half = track.scrollWidth / 2;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    gsap.set(track, { x });
  });
})();

// 8.3 Manifiesto: palabras que se encienden + imágenes con parallax
gsap.to(splitWords($("[data-scrub-text]")), {
  opacity: 1, stagger: 0.1, ease: "none",
  scrollTrigger: { trigger: ".manifesto", start: "top 65%", end: "bottom 75%", scrub: true },
});
$$("[data-speed]").forEach((el) => {
  gsap.to(el, {
    y: () => +el.dataset.speed * innerHeight, ease: "none",
    scrollTrigger: { trigger: ".manifesto", start: "top bottom", end: "bottom top", scrub: true },
  });
});

// 8.4 Zoom: la foto pequeña crece hasta ocupar la pantalla
(() => {
  const frame = $("[data-zoom-frame]");
  const startW = () => Math.max(innerWidth * 0.28, 220);
  gsap.timeline({
    scrollTrigger: { trigger: ".zoom", pin: ".zoom__pin", start: "top top", end: "+=150%", scrub: 1, invalidateOnRefresh: true },
  })
    .fromTo(frame, { width: startW, height: () => startW() * 4 / 3 }, { width: () => innerWidth, height: () => innerHeight, ease: "power2.inOut" }, 0)
    .fromTo("[data-zoom-img]", { scale: 1.3 }, { scale: 1, ease: "none" }, 0)
    .to(".zoom__word--l", { xPercent: -120, opacity: 0, ease: "power2.in" }, 0)
    .to(".zoom__word--r", { xPercent: 120, opacity: 0, ease: "power2.in" }, 0)
    .to(".zoom__caption", { opacity: 1, y: 0, duration: 0.3 }, 0.7);
})();

// 8.5 Actos: scroll horizontal fijado
(() => {
  const track = $("[data-acts-track]");
  const cards = $$(".act");
  const roman = ACTS.map((a) => a.n);
  const dist = () => track.scrollWidth - innerWidth;

  const tween = gsap.to(track, {
    x: () => -dist(), ease: "none",
    scrollTrigger: {
      trigger: ".acts", pin: ".acts__pin", start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true,
      onUpdate: (s) => {
        $("[data-act-index]").textContent = roman[Math.min(cards.length - 1, Math.floor(s.progress * cards.length))];
        gsap.set("[data-act-progress]", { scaleX: s.progress });
      },
    },
  });

  cards.forEach((card) => {
    const img = $("img", card);
    gsap.fromTo($(".act__media", card), { clipPath: "inset(0 0 100% 0)" }, {
      clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.out",
      scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 92%" },
    });
    gsap.fromTo(img, { xPercent: -8 }, {
      xPercent: 8, ease: "none",
      scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
    });
  });
})();

// 8.6 Galería: tres columnas a distinta velocidad
$$("[data-col-speed]").forEach((col) => {
  gsap.fromTo(col, { yPercent: 0 }, {
    yPercent: +col.dataset.colSpeed, ease: "none",
    scrollTrigger: { trigger: ".gallery", start: "top bottom", end: "bottom top", scrub: true },
  });
});

// 8.7 Entradas genéricas
gsap.utils.toArray(".mood__title, .pantry__title, .reserve__title, .acts__title").forEach((el) => {
  gsap.from(el, { y: 80, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
});
gsap.from(".pantry__row > *", { y: 60, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".pantry__list", start: "top 85%" } });

// 8.8 Contadores
$$("[data-num]").forEach((el) => {
  const o = { v: 0 };
  gsap.to(o, { v: +el.dataset.num, duration: 2.2, ease: "power3.out", onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: "top 85%" } });
});

// 8.9 Footer
gsap.from("[data-footer-word] .char", {
  yPercent: 100, duration: 1.3, stagger: 0.06, ease: "expo.out",
  scrollTrigger: { trigger: ".footer", start: "top 70%" },
  onComplete: () => $("[data-footer-word]").classList.add("is-ready"),
});

/* ---------------------------------------------------------
   9. MOOD: cambia el acento de color de TODA la web
   --------------------------------------------------------- */
(() => {
  const opts = $("[data-mood-options]");
  const imgs = $("[data-mood-images]");
  opts.innerHTML = MOODS.map((m, i) => `<button class="mood__opt" role="tab" style="--c:${m.color}" data-mood="${i}">${m.label}</button>`).join("");
  imgs.innerHTML = MOODS.map((m) => `<img src="${m.img}" alt="${m.label}" loading="lazy" />`).join("");
  const imgEls = $$("img", imgs);
  let current = -1;

  function setMood(i) {
    if (i === current) return;
    const m = MOODS[i];
    const prev = current;
    current = i;

    $$(".mood__opt").forEach((b, j) => { b.classList.toggle("is-active", j === i); b.setAttribute("aria-selected", j === i); });

    gsap.to(root, { "--accent": m.color, duration: 0.8, ease: "power2.out" });
    const c = new THREE.Color(m.color);
    gsap.to(heroGL.uniforms.uAccent.value, { r: c.r, g: c.g, b: c.b, duration: 0.8 });

    // transición de imagen con clip-path
    imgEls.forEach((im, j) => (im.style.zIndex = j === i ? 2 : j === prev ? 1 : 0));
    gsap.fromTo(imgEls[i], { clipPath: "inset(100% 0 0 0)", scale: 1.2 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.1, ease: "expo.inOut" });

    // texto
    const name = $("[data-mood-name]");
    const list = $("[data-mood-list]");
    gsap.to([name, ...list.children], {
      y: -20, opacity: 0, duration: prev < 0 ? 0 : 0.3, stagger: 0.03,
      onComplete: () => {
        name.textContent = m.label;
        list.innerHTML = m.dishes.map(([d, s]) => `<li><span>${d}</span><span>${s}</span></li>`).join("");
        $("[data-mood-pair]").textContent = m.pair;
        gsap.fromTo([name, ...list.children], { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: "expo.out" });
      },
    });
  }

  opts.addEventListener("click", (e) => { const b = e.target.closest("[data-mood]"); if (b) setMood(+b.dataset.mood); });
  bindCursor(opts);
  setMood(0);
})();

/* ---------------------------------------------------------
   10. Despensa: imagen que sigue al cursor y se inclina con la velocidad
   --------------------------------------------------------- */
if (!isTouch) {
  const box = $("[data-float]");
  const inner = $("[data-float-inner]");
  const xTo = gsap.quickTo(box, "x", { duration: 0.6, ease: "power3" });
  const yTo = gsap.quickTo(box, "y", { duration: 0.6, ease: "power3" });
  const rTo = gsap.quickTo(box, "rotation", { duration: 0.8, ease: "power3" });
  let lastX = 0;
  addEventListener("pointermove", (e) => {
    xTo(e.clientX); yTo(e.clientY);
    rTo(gsap.utils.clamp(-15, 15, (e.clientX - lastX) * 0.6));
    lastX = e.clientX;
  });
  $$(".pantry__row").forEach((row) => {
    row.addEventListener("mouseenter", () => {
      inner.style.backgroundImage = `url(${row.dataset.img})`;
      gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out" });
      gsap.fromTo(inner, { scale: 1.3 }, { scale: 1, duration: 0.8, ease: "expo.out" });
    });
    row.addEventListener("mouseleave", () => gsap.to(box, { autoAlpha: 0, scale: 0.6, duration: 0.4 }));
  });
}

/* ---------------------------------------------------------
   11. Reserva interactiva (demo sin backend)
   --------------------------------------------------------- */
(() => {
  const form = $("[data-reserve]");
  const daysEl = $("[data-days]");
  const timesEl = $("[data-times]");
  const peopleEl = $("[data-people]");
  const state = { day: null, time: null, people: 2 };
  const TIMES = ["13:30", "14:00", "14:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];
  const fmt = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" });

  const days = [];
  for (let i = 0; days.length < 8; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    days.push({ d, closed: d.getDay() === 1 || d.getDay() === 2 }); // lunes y martes cerrado
  }
  daysEl.innerHTML = days.map((x, i) => {
    const [wd, rest] = fmt.format(x.d).split(", ");
    return `<button type="button" class="chip" data-day="${i}" ${x.closed ? "disabled" : ""}><small>${i === 0 ? "Hoy" : wd}</small>${rest || wd}</button>`;
  }).join("");

  function renderTimes() {
    const seed = state.day ?? 0;
    timesEl.innerHTML = TIMES.map((t, i) => {
      const full = (i * 7 + seed * 3) % 5 === 0; // ocupación simulada
      return `<button type="button" class="chip" data-time="${t}" ${full ? "disabled" : ""}>${t}${full ? " · completo" : ""}</button>`;
    }).join("");
    state.time = null;
    bindCursor(timesEl);
    gsap.from(timesEl.children, { y: 12, opacity: 0, stagger: 0.03, duration: 0.5, ease: "power3.out" });
  }
  renderTimes();
  bindCursor(daysEl);
  bindCursor(form.querySelector(".stepper"));

  daysEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]"); if (!b) return;
    $$(".chip", daysEl).forEach((c) => c.classList.toggle("is-active", c === b));
    state.day = +b.dataset.day;
    renderTimes();
  });
  timesEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-time]"); if (!b) return;
    $$(".chip", timesEl).forEach((c) => c.classList.toggle("is-active", c === b));
    state.time = b.dataset.time;
  });
  $$("[data-step]", form).forEach((b) => b.addEventListener("click", () => {
    state.people = gsap.utils.clamp(1, 8, state.people + +b.dataset.step);
    peopleEl.textContent = state.people;
    gsap.fromTo(peopleEl, { yPercent: +b.dataset.step > 0 ? 40 : -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: "expo.out" });
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.day === null || !state.time) {
      gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.25)" });
      const missing = state.day === null ? daysEl : timesEl;
      gsap.fromTo(missing.children, { borderColor: "rgba(255,90,31,1)" }, { borderColor: "rgba(241,235,224,.14)", duration: 1.2, stagger: 0.02, clearProps: "borderColor" });
      return;
    }
    const d = days[state.day].d;
    const code = "BR-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    $("[data-ticket-code]").textContent = code;
    $("[data-ticket-text]").textContent =
      `${state.people} ${state.people === 1 ? "persona" : "personas"} · ${new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(d)} a las ${state.time}. Te esperamos frente al fuego.`;

    const ticket = $("[data-ticket]");
    gsap.timeline()
      .to(".reserve__submit-fill", { scaleX: 1, duration: 0.9, ease: "expo.inOut" })
      .add(() => ticket.classList.add("is-open"))
      .fromTo(ticket, { clipPath: "inset(100% 0 0 0 round 8px)" }, { clipPath: "inset(0% 0 0 0 round 8px)", duration: 1, ease: "expo.inOut" })
      .from(ticket.children, { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" }, "-=0.4")
      .set(".reserve__submit-fill", { scaleX: 0 });

    ticket.onclick = () => {
      gsap.to(ticket, { clipPath: "inset(0 0 100% 0 round 8px)", duration: 0.8, ease: "expo.inOut", onComplete: () => ticket.classList.remove("is-open") });
    };
  });
})();

bindCursor();
