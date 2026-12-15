gsap.registerPlugin(Flip);
const { $, $$ } = Core;

/* ---------- Propiedades (datos) ---------- */
const PROPS = [
  { t: "Villa Horizonte", loc: "Marbella",       type: "venta",    tag: "Venta",      price: "4.900.000 €", beds: 6, baths: 7, m2: 640, a: "hero",    b: "salon" },
  { t: "Casa Blanca",     loc: "Altea",          type: "venta",    tag: "Venta",      price: "2.350.000 €", beds: 5, baths: 4, m2: 420, a: "blanca",  b: "estudio" },
  { t: "Casa Noche",      loc: "La Moraleja",    type: "obra",     tag: "Obra nueva", price: "3.100.000 €", beds: 5, baths: 5, m2: 510, a: "noche",   b: "escalera" },
  { t: "Ático Mirador",   loc: "Lisboa",         type: "alquiler", tag: "Alquiler",   price: "9.500 €/mes", beds: 3, baths: 3, m2: 210, a: "madera",  b: "salon" },
  { t: "Residencia Mar",  loc: "Sotogrande",     type: "venta",    tag: "Venta",      price: "6.200.000 €", beds: 7, baths: 8, m2: 780, a: "costa",   b: "estudio" },
  { t: "Pabellón Agua",   loc: "Ibiza",          type: "obra",     tag: "Obra nueva", price: "2.890.000 €", beds: 4, baths: 4, m2: 360, a: "piscina", b: "escalera" },
];
$("[data-grid]").innerHTML = PROPS.map((p) => `
  <article class="prop" data-type="${p.type}" data-cursor="Ver">
    <div class="prop__media">
      <span class="prop__tag">${p.tag}</span>
      <img src="img/${p.a}.jpg" alt="${p.t}" loading="lazy" />
      <img src="img/${p.b}.jpg" alt="" loading="lazy" />
    </div>
    <div class="prop__row"><h3>${p.t}</h3><b>${p.price}</b></div>
    <div class="prop__meta"><span>${p.loc}</span><span>${p.beds} hab.</span><span>${p.baths} baños</span><span>${p.m2} m²</span></div>
  </article>`).join("");

Core.init({ brand: "ALTURA", loaderNote: "Arquitectura & Real Estate" });

/* ---------- Ventana que se abre ---------- */
gsap.timeline({
  scrollTrigger: { trigger: ".window", pin: ".window__pin", start: "top top", end: "+=140%", scrub: 1 },
})
  .to("[data-window]", { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0)
  .to("[data-window-img]", { scale: 1, ease: "power2.inOut" }, 0)
  .fromTo("[data-window-title]", { scale: 0.6 }, { scale: 1, ease: "power2.inOut" }, 0)
  .to("[data-window-info]", { opacity: 1, duration: 0.2 }, 0.8);

/* ---------- Filtros con Flip ---------- */
$("[data-filters]").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;
  $$("[data-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
  const f = btn.dataset.filter;
  const cards = $$(".prop");
  const state = Flip.getState(cards);
  cards.forEach((c) => c.classList.toggle("is-hidden", f !== "all" && c.dataset.type !== f));
  Flip.from(state, {
    duration: 0.9, ease: "expo.inOut", absolute: true, scale: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" }),
    onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.5 }),
    onComplete: () => ScrollTrigger.refresh(),
  });
});
gsap.from(".prop", { y: 80, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: "[data-grid]", start: "top 85%" } });

/* ---------- Paneles apilados: el anterior se encoge ---------- */
const panels = $$(".panel");
panels.forEach((p, i) => {
  const next = panels[i + 1];
  if (!next) return;
  gsap.to(p, {
    scale: 0.9, opacity: 0.4, ease: "none",
    scrollTrigger: { trigger: next, start: "top bottom", end: "top 8%", scrub: true },
  });
  gsap.fromTo($("img", next), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 8%", scrub: true } });
});

/* ---------- Calculadora de hipoteca ---------- */
(() => {
  const RATE = 0.031; // tipo fijo de ejemplo
  const eur = (n) => new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" }).format(n) + " €";
  const inputs = { price: $("[data-in=price]"), down: $("[data-in=down]"), years: $("[data-in=years]") };
  const out = (k) => $(`[data-out=${k}]`);
  const shown = { monthly: 0 };

  function calc() {
    Object.values(inputs).forEach((i) => i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%"));
    const price = +inputs.price.value, down = +inputs.down.value / 100, years = +inputs.years.value;
    const loan = price * (1 - down), r = RATE / 12, n = years * 12;
    const monthly = (loan * r) / (1 - Math.pow(1 + r, -n));
    const interest = monthly * n - loan;

    out("price").textContent = eur(price);
    out("down").textContent = `${inputs.down.value}% · ${eur(price * down)}`;
    out("years").textContent = `${years} años`;
    out("capital").textContent = eur(loan);
    out("interest").textContent = eur(interest);
    gsap.to(shown, { monthly, duration: 0.6, ease: "power3.out", onUpdate: () => (out("monthly").textContent = eur(shown.monthly)) });
    gsap.to("[data-bar-capital]", { flexGrow: loan, duration: 0.6 });
    gsap.to("[data-bar-interest]", { flexGrow: interest, duration: 0.6 });
  }
  Object.values(inputs).forEach((i) => i.addEventListener("input", calc));
  calc();
})();

/* ---------- Formulario ---------- */
$("[data-form]").addEventListener("submit", (e) => {
  e.preventDefault();
  gsap.to("[data-ok]", { opacity: 1, y: 0, duration: 0.6 });
  e.target.reset();
});
