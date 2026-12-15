/* =========================================================
   OBRA — catálogo de demos
   ⚙️ CONFIGURA AQUÍ TUS DATOS DE CONTACTO
   ========================================================= */
const CONTACT = {
  email: "hola@tuestudio.com",     // ← tu email
  whatsapp: "34600000000",         // ← tu número con prefijo, sin "+" ni espacios
};

const DEMOS = [
  { id: "bruma",  name: "BRUMA",  sector: "Restaurante",   cat: "hosteleria",   price: 890,  tags: ["WebGL", "Menú en directo", "Selector de ambiente", "Reservas"] },
  { id: "altura", name: "ALTURA", sector: "Inmobiliaria & arquitectura", cat: "inmobiliaria", price: 890, tags: ["Filtros animados", "Calculadora hipoteca", "Paneles apilados"] },
  { id: "pulso",  name: "PULSO",  sector: "Gimnasio & deporte", cat: "deporte",  price: 690,  tags: ["Aforo en directo", "Horario con reservas", "Precios mensual/anual"] },
  { id: "serena", name: "SERENA", sector: "Clínica estética & spa", cat: "belleza", price: 790, tags: ["Diagnóstico interactivo", "Carrusel arrastrable", "Sello giratorio"] },
  { id: "nocta",  name: "NOCTA",  sector: "Moda & e-commerce", cat: "moda",      price: 1190, tags: ["Carrito funcional", "Cambio de color", "Estela de imágenes"] },
  { id: "marea",  name: "MAREA",  sector: "Hotel boutique",    cat: "turismo",   price: 990,  tags: ["Transición WebGL", "Buscador disponibilidad", "Puesta de sol en vivo"] },
];
const CATS = [["all", "Todas"], ["hosteleria", "Hostelería"], ["inmobiliaria", "Inmobiliaria"], ["deporte", "Deporte"], ["belleza", "Belleza"], ["moda", "Moda"], ["turismo", "Turismo"]];

const { $, $$ } = Core;

/* ---------- Pintar catálogo ---------- */
$("[data-filters]").innerHTML = CATS.map(([k, l], i) => `<button data-cat="${k}" class="${i ? "" : "is-active"}">${l}</button>`).join("");
$("[data-demos]").innerHTML = DEMOS.map((d) => `
  <article class="demo" data-cat="${d.cat}">
    <a class="browser" href="demos/${d.id}/index.html" target="_blank" rel="noopener" data-cursor="Abrir demo">
      <div class="browser__bar"><i></i><i></i><i></i><span class="browser__url">${d.id}.tuweb.com</span></div>
      <div class="browser__view"><img src="img/${d.id}.jpg" alt="Vista previa de ${d.name}" loading="lazy" /><span class="browser__hint">Pasa el ratón ↓</span></div>
    </a>
    <div class="demo__info">
      <h3>${d.name}</h3>
      <span class="demo__price"><small>desde</small>${d.price.toLocaleString("es-ES", { useGrouping: "always" })} €</span>
      <span class="demo__sector">${d.sector}</span>
    </div>
    <div class="demo__tags">${d.tags.map((t) => `<span>${t}</span>`).join("")}</div>
    <div class="demo__ctas">
      <a class="c-btn" href="demos/${d.id}/index.html" target="_blank" rel="noopener">Ver demo en vivo ↗</a>
      <a class="c-btn c-btn--solid" href="#contacto" data-want="${d.name}">La quiero</a>
    </div>
  </article>`).join("");
$("[data-demo-select]").innerHTML += DEMOS.map((d) => `<option>${d.name}</option>`).join("");

Core.init({ brand: "OBRA", loaderNote: "Catálogo de webs premium" });

/* ---------- Fondo líquido WebGL del hero ---------- */
(() => {
  const canvas = $("[data-gl]");
  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const u = { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uRes: { value: new THREE.Vector2(1, 1) }, uScroll: { value: 0 } };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */ `
      precision highp float; varying vec2 vUv;
      uniform float uTime, uScroll; uniform vec2 uMouse, uRes;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 w=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),w.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),w.x), w.y); }
      float fbm(vec2 p){ float v=0., a=.5; mat2 r=mat2(.8,-.6,.6,.8); for(int i=0;i<5;i++){ v+=a*noise(p); p=r*p*2.02; a*=.5; } return v; }
      void main(){
        float asp = uRes.x/uRes.y;
        vec2 p = (vUv-.5)*vec2(asp,1.); vec2 m = (uMouse-.5)*vec2(asp,1.);
        float t = uTime*.07; p.y += uScroll*.6;
        float md = length(p-m); p += (p-m)*.25*exp(-md*3.);
        vec2 q = vec2(fbm(p*1.3+t), fbm(p*1.3-t+3.1));
        vec2 r = vec2(fbm(p*1.5+2.*q+vec2(1.7,9.2)+t*1.3), fbm(p*1.5+2.*q+vec2(8.3,2.8)-t));
        float f = fbm(p*1.7+2.5*r);
        vec3 col = mix(vec3(.043,.043,.047), vec3(.17,.08,.33), smoothstep(.25,.75,f));
        col = mix(col, vec3(.84,1.,.23), smoothstep(.6,.95,f*length(r))*.6);
        col += vec3(.84,1.,.23)*.07*exp(-md*6.);
        col *= smoothstep(1.3,.2,length((vUv-.5)*vec2(asp*.8,1.)));
        gl_FragColor = vec4(col,1.);
      }`,
  })));
  const resize = () => { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); u.uRes.value.set(canvas.clientWidth, canvas.clientHeight); };
  resize(); addEventListener("resize", resize);
  const target = new THREE.Vector2(0.5, 0.5);
  addEventListener("pointermove", (e) => target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight));
  let visible = true;
  ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive), onUpdate: (s) => (u.uScroll.value = s.progress) });
  gsap.ticker.add((time) => { if (!visible) return; u.uTime.value = time; u.uMouse.value.lerp(target, 0.05); renderer.render(scene, camera); });
})();

/* ---------- Palabra rotatoria del hero ---------- */
(() => {
  const words = $$("[data-rot] > span");
  gsap.set(words, { yPercent: 110 });
  gsap.set(words[0], { yPercent: 0 });
  let i = 0;
  setInterval(() => {
    const cur = words[i]; i = (i + 1) % words.length;
    gsap.to(cur, { yPercent: -110, duration: 0.9, ease: "expo.inOut" });
    gsap.fromTo(words[i], { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.inOut" });
  }, 2200);
})();

/* ---------- Filtros con Flip ---------- */
$("[data-filters]").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  $$("[data-filters] button").forEach((x) => x.classList.toggle("is-active", x === b));
  const cards = $$(".demo"), state = Flip.getState(cards);
  cards.forEach((c) => c.classList.toggle("is-hidden", b.dataset.cat !== "all" && c.dataset.cat !== b.dataset.cat));
  Flip.from(state, {
    duration: 0.9, ease: "expo.inOut", absolute: true, scale: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8 }),
    onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.5 }),
    onComplete: () => ScrollTrigger.refresh(),
  });
});

/* ---------- Vista previa: la captura se desplaza al pasar el ratón ---------- */
$$(".browser").forEach((br) => {
  const view = $(".browser__view", br), img = $("img", view);
  br.addEventListener("mouseenter", () => {
    const dist = img.offsetHeight - view.offsetHeight;
    gsap.to(img, { y: -dist, duration: dist / 260, ease: "none" });
  });
  br.addEventListener("mouseleave", () => gsap.to(img, { y: 0, duration: 1, ease: "expo.out" }));
});
gsap.from(".demo", { y: 100, opacity: 0, duration: 1.3, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: "[data-demos]", start: "top 85%" } });

/* ---------- Proceso: la línea se rellena con el scroll ---------- */
gsap.to("[data-steps-line]", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".steps__list", start: "top 75%", end: "bottom 45%", scrub: true } });
gsap.from(".step", { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".steps__list", start: "top 80%" } });

/* ---------- FAQ con animación de altura ---------- */
$$("[data-faq] details").forEach((d) => {
  const sum = $("summary", d), body = $("div", d);
  sum.addEventListener("click", (e) => {
    e.preventDefault();
    if (d.open) {
      gsap.to(body, { height: 0, duration: 0.5, ease: "expo.inOut", onComplete: () => { d.open = false; gsap.set(body, { clearProps: "height" }); ScrollTrigger.refresh(); } });
    } else {
      d.open = true;
      gsap.from(body, { height: 0, duration: 0.6, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() });
    }
  });
});

/* ---------- Contacto: preselección + email / WhatsApp ---------- */
(() => {
  const demoSel = $("[data-demo-select]"), planSel = $("[data-plan-select]");
  const pick = (name) => { [...demoSel.options].forEach((o, i) => { if (o.text === name) demoSel.selectedIndex = i; }); };
  const fromUrl = new URLSearchParams(location.search).get("demo");
  if (fromUrl) pick(fromUrl.toUpperCase());
  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-want]"); if (w) pick(w.dataset.want);
    const p = e.target.closest("[data-plan]"); if (p) planSel.value = p.dataset.plan;
  });

  const waText = () => `Hola, me interesa la demo ${demoSel.value} (plan ${planSel.value}).`;
  const wa = $("[data-wa]");
  const setWa = () => (wa.href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(waText())}`);
  setWa(); demoSel.addEventListener("change", setWa); planSel.addEventListener("change", setWa);
  $("[data-mail]").textContent = CONTACT.email;

  $("[data-form]").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `Nombre: ${f.get("nombre")}\nEmail: ${f.get("email")}\nNegocio: ${f.get("negocio")}\nDemo: ${f.get("demo")}\nPlan: ${f.get("plan")}\n\n${f.get("mensaje")}`;
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Quiero una web: " + f.get("demo"))}&body=${encodeURIComponent(body)}`;
    $("[data-form-note]").textContent = "Abriendo tu correo con el mensaje listo para enviar…";
  });

  if (location.hash === "#contacto") setTimeout(() => Core.lenis.scrollTo("#contacto", { duration: 1.6 }), 3000);
})();
