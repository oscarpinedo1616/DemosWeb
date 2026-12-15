const { $, $$ } = Core;

Core.init({ brand: "Serena", loaderNote: "Respira hondo" });

/* ---------- Sello giratorio: acelera con el scroll ---------- */
(() => {
  const seal = $("[data-seal]");
  let rot = 0;
  gsap.ticker.add(() => {
    rot += 0.25 + Math.abs(Core.lenis?.velocity || 0) * 0.4;
    seal.style.transform = `rotate(${rot}deg)`;
  });
})();

/* Bolitas del hero que flotan con el ratón */
if (!Core.isTouch) {
  const orbs = $$(".hero__orb");
  addEventListener("pointermove", (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    orbs.forEach((o, i) => gsap.to(o, { x: x * (i ? -60 : 80), y: y * (i ? -40 : 60), duration: 1.2, ease: "power3" }));
  });
}
gsap.to(".hero__l1", { xPercent: -15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
gsap.to(".hero__l2", { xPercent: 15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

/* ---------- Rituales con pestañas + vista previa en arco ---------- */
const RITUALS = {
  facial: [
    ["Ritual Glow", "60 min", "95 €", "facial"],
    ["Hidratación profunda", "45 min", "75 €", "mascarilla"],
    ["Peeling suave", "40 min", "80 €", "retrato"],
    ["Diagnóstico de piel", "30 min", "Gratis", "producto"],
  ],
  corporal: [
    ["Ritual Volcán", "75 min", "110 €", "piedras"],
    ["Masaje relajante", "60 min", "85 €", "masaje"],
    ["Drenaje linfático", "50 min", "90 €", "manos"],
  ],
  bienestar: [
    ["Aromaterapia", "45 min", "70 €", "aceite"],
    ["Circuito de calma", "90 min", "120 €", "toalla"],
    ["Ritual en pareja", "90 min", "190 €", "piedras"],
  ],
};
(() => {
  const list = $("[data-rituals]"), preview = $("[data-preview]");
  let current = "";
  function show(img) {
    if (img === current) return;
    current = img;
    const el = document.createElement("img");
    el.src = `img/${img}.jpg`; el.alt = "";
    preview.appendChild(el);
    gsap.fromTo(el, { clipPath: "inset(100% 0 0 0)", scale: 1.25 }, {
      clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.1, ease: "expo.inOut",
      onComplete: () => [...preview.children].slice(0, -1).forEach((c) => c.remove()),
    });
  }
  function render(cat) {
    list.innerHTML = RITUALS[cat].map(([n, d, p, img]) => `<li data-img="${img}" data-cursor="Ver"><h3>${n}</h3><span>${d}</span><b>${p}</b></li>`).join("");
    gsap.from(list.children, { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" });
    show(RITUALS[cat][0][3]);
  }
  list.addEventListener("pointerover", (e) => { const li = e.target.closest("li"); if (li) show(li.dataset.img); });
  $("[data-tabs]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    $$("[data-cat]").forEach((x) => x.classList.toggle("is-active", x === b));
    render(b.dataset.cat);
  });
  render("facial");
})();

/* ---------- Diagnóstico de piel (quiz) ---------- */
(() => {
  const STEPS = [
    { q: "¿Cómo sientes tu piel al despertar?", o: [["Tirante", "seca"], ["Brillante", "grasa"], ["Depende de la zona", "mixta"], ["Enrojecida", "sensible"]] },
    { q: "¿Qué te gustaría mejorar?", o: [["Luminosidad", "glow"], ["Hidratación", "hidra"], ["Textura", "textura"], ["Calmar rojeces", "calma"]] },
    { q: "¿Cuánto tiempo tienes?", o: [["Una pausa exprés", "corto"], ["Una hora para mí", "medio"], ["Toda la tarde", "largo"]] },
  ];
  const RESULTS = {
    glow: ["Ritual Glow", "Exfoliación enzimática, vitamina C y masaje kobido. Sales con la piel encendida desde dentro.", "facial", "95 €"],
    hidra: ["Hidratación profunda", "Ácido hialurónico en tres pesos moleculares y mascarilla de alginato fría.", "mascarilla", "75 €"],
    textura: ["Peeling suave", "Ácidos de fruta a baja concentración para afinar poros sin días de baja social.", "retrato", "80 €"],
    calma: ["Ritual Calma", "Centella, avena coloidal y presiones suaves para pieles reactivas.", "aceite", "85 €"],
  };
  const stage = $("[data-quiz]");
  const answers = [];
  let step = 0;

  function go(html) {
    gsap.to(stage, {
      opacity: 0, y: -20, duration: 0.3, onComplete: () => {
        stage.innerHTML = html;
        gsap.fromTo(stage, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out" });
        gsap.from($$("button", stage), { y: 20, opacity: 0, stagger: 0.06, duration: 0.6, ease: "expo.out", delay: 0.1 });
      },
    });
  }
  function renderStep() {
    const s = STEPS[step];
    $("[data-step-label]").textContent = `${step + 1} / ${STEPS.length}`;
    gsap.to("[data-progress]", { width: ((step + 1) / (STEPS.length + 1)) * 100 + "%", duration: 0.8, ease: "expo.out" });
    go(`<h3 class="quiz__q">${s.q}</h3><div class="quiz__opts">${s.o.map(([t, v]) => `<button data-v="${v}">${t}</button>`).join("")}</div>`);
  }
  function renderResult() {
    const [name, desc, img, price] = RESULTS[answers[1]] || RESULTS.glow;
    $("[data-step-label]").textContent = "Tu ritual";
    gsap.to("[data-progress]", { width: "100%", duration: 0.8, ease: "expo.out" });
    go(`<div class="result">
      <div class="result__img"><img src="img/${img}.jpg" alt="" /></div>
      <div><span class="eyebrow">Te recomendamos</span><h3>${name}</h3><p>${desc} Piel ${answers[0]}. ${price}.</p>
      <a href="#reserva" class="c-btn c-btn--solid">Reservar este ritual</a><button data-restart>Repetir</button></div></div>`);
  }
  stage.addEventListener("click", (e) => {
    if (e.target.closest("[data-restart]")) { answers.length = 0; step = 0; return renderStep(); }
    const b = e.target.closest("[data-v]"); if (!b) return;
    answers[step] = b.dataset.v;
    step++;
    step < STEPS.length ? renderStep() : renderResult();
  });
  renderStep();
})();

/* ---------- Carrusel arrastrable con inercia ---------- */
(() => {
  const area = $("[data-drag]"), track = $("[data-drag-track]");
  let x = 0, target = 0, down = false, startX = 0, startT = 0;
  const max = () => -(track.scrollWidth - area.clientWidth + 40);
  area.addEventListener("pointerdown", (e) => { down = true; startX = e.clientX; startT = target; area.setPointerCapture(e.pointerId); });
  area.addEventListener("pointermove", (e) => { if (down) target = gsap.utils.clamp(max() - 120, 120, startT + (e.clientX - startX) * 1.4); });
  const up = () => { down = false; target = gsap.utils.clamp(max(), 0, target); };
  area.addEventListener("pointerup", up);
  area.addEventListener("pointercancel", up);
  gsap.ticker.add(() => {
    x += (target - x) * 0.09;
    const skew = gsap.utils.clamp(-6, 6, (target - x) * 0.02);
    gsap.set(track, { x, skewX: skew });
  });
  // también avanza un poco con el scroll vertical
  ScrollTrigger.create({ trigger: area, start: "top bottom", end: "bottom top", onUpdate: (s) => { if (!down) target = gsap.utils.clamp(max(), 0, s.progress * max() * 0.6); } });
})();

/* ---------- Testimonios automáticos ---------- */
(() => {
  const quotes = $$("[data-quotes] blockquote"), dots = $$("[data-dots] button");
  let i = 0, timer;
  function show(n) {
    const prev = quotes[i];
    i = n;
    gsap.to(prev, { autoAlpha: 0, y: -20, duration: 0.5 });
    gsap.fromTo(quotes[i], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.3, ease: "expo.out" });
    dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
    clearTimeout(timer);
    timer = setTimeout(() => show((i + 1) % quotes.length), 5000);
  }
  dots.forEach((d, k) => d.addEventListener("click", () => k !== i && show(k)));
  timer = setTimeout(() => show(1), 5000);
})();
