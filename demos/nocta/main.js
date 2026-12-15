const { $, $$ } = Core;

/* ---------- Catálogo ---------- */
const COLORS = [
  { n: "Original", h: 0, c: "#8a8a8a" },
  { n: "Noche", h: 200, c: "#2b3a67" },
  { n: "Óxido", h: 330, c: "#a4472a" },
];
const PRODUCTS = [
  { id: 1, name: "Chaqueta Eclipse", price: 189, img: "hero", isNew: true },
  { id: 2, name: "Conjunto Musgo", price: 145, img: "verde" },
  { id: 3, name: "Chándal Sol", price: 120, img: "amarillo", isNew: true },
  { id: 4, name: "Top Neón", price: 59, img: "gafas" },
  { id: 5, name: "Camiseta Hueso", price: 39, img: "camiseta" },
  { id: 6, name: "Abrigo Rejilla", price: 229, img: "abrigo", isNew: true },
  { id: 7, name: "Vestido Brisa", price: 98, img: "vestido" },
  { id: 8, name: "Gabardina Duomo", price: 210, img: "ciudad" },
];
$("[data-products]").innerHTML = PRODUCTS.map((p) => `
  <article class="card" data-id="${p.id}">
    <div class="card__media">
      ${p.isNew ? '<span class="card__new">Nuevo</span>' : ""}
      <img src="img/${p.img}.jpg" alt="${p.name}" loading="lazy" />
      <button class="card__add" data-add>+ Añadir a la cesta</button>
    </div>
    <div class="card__info"><span>${p.name}</span><b>${p.price} €</b></div>
    <div class="swatches">${COLORS.map((c, i) => `<button style="background:${c.c}" data-color="${i}" class="${i === 0 ? "is-active" : ""}" aria-label="${c.n}"></button>`).join("")}<span class="card__color">${COLORS[0].n}</span></div>
  </article>`).join("");

Core.init({ brand: "NOCTA", loaderNote: "Invierno 26" });

/* ---------- Hero: imágenes que se separan con el scroll ---------- */
gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
  .to(".hero__img--l", { xPercent: -25, rotate: -6, ease: "none" }, 0)
  .to(".hero__img--r", { xPercent: 25, rotate: 6, ease: "none" }, 0)
  .to(".hero__img--c", { scale: 0.9, ease: "none" }, 0)
  .to(".hero__title", { yPercent: 30, opacity: 0.2, ease: "none" }, 0);

gsap.from(".card", { y: 80, opacity: 0, duration: 1.2, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: "[data-products]", start: "top 85%" } });

/* ---------- Colores: cambia el tono de la foto ---------- */
$("[data-products]").addEventListener("click", (e) => {
  const sw = e.target.closest("[data-color]");
  if (sw) {
    const card = sw.closest(".card"), c = COLORS[+sw.dataset.color];
    $$("[data-color]", card).forEach((b) => b.classList.toggle("is-active", b === sw));
    $(".card__color", card).textContent = c.n;
    $(".card__media img", card).style.filter = c.h ? `hue-rotate(${c.h}deg) saturate(1.2)` : "";
    card.dataset.colorIdx = sw.dataset.color;
    return;
  }
  const add = e.target.closest("[data-add]");
  if (add) addToCart(add.closest(".card"));
});

/* ---------- Cesta funcional ---------- */
const cart = [];
const eur = (n) => n.toLocaleString("es-ES") + " €";
function addToCart(card) {
  const p = PRODUCTS.find((x) => x.id === +card.dataset.id);
  const colorIdx = +(card.dataset.colorIdx || 0);
  const key = `${p.id}-${colorIdx}`;
  const line = cart.find((l) => l.key === key);
  line ? line.qty++ : cart.push({ key, p, colorIdx, qty: 1 });
  flyToCart($(".card__media img", card));
  renderCart();
}
function flyToCart(img) {
  const from = img.getBoundingClientRect(), to = $("[data-cart-count]").getBoundingClientRect();
  const clone = img.cloneNode();
  clone.className = "fly";
  Object.assign(clone.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
  document.body.appendChild(clone);
  gsap.to(clone, {
    left: to.left, top: to.top, width: 28, height: 28, borderRadius: "50%", duration: 0.9, ease: "expo.inOut",
    onComplete: () => { clone.remove(); gsap.fromTo("[data-cart-count]", { scale: 1.8, background: "#ff3d00" }, { scale: 1, background: "#0e0e0e", duration: 0.6, ease: "elastic.out(1,.4)" }); },
  });
}
function renderCart() {
  const list = $("[data-cart-list]");
  const count = cart.reduce((s, l) => s + l.qty, 0);
  $("[data-cart-count]").textContent = count;
  $("[data-cart-total]").textContent = eur(cart.reduce((s, l) => s + l.qty * l.p.price, 0));
  list.innerHTML = cart.length ? cart.map((l, i) => `
    <li>
      <img src="img/${l.p.img}.jpg" alt="" style="${COLORS[l.colorIdx].h ? `filter:hue-rotate(${COLORS[l.colorIdx].h}deg)` : ""}" />
      <div><span>${l.p.name}</span><small>${COLORS[l.colorIdx].n} · Talla M</small>
        <div class="qty"><button data-q="-1" data-i="${i}">−</button><span>${l.qty}</span><button data-q="1" data-i="${i}">+</button></div></div>
      <b>${eur(l.p.price * l.qty)}</b>
    </li>`).join("") : `<li class="cart__empty">Tu cesta está vacía.<br />La noche es joven.</li>`;
}
$("[data-cart-list]").addEventListener("click", (e) => {
  const b = e.target.closest("[data-q]"); if (!b) return;
  const l = cart[+b.dataset.i];
  l.qty += +b.dataset.q;
  if (l.qty <= 0) cart.splice(+b.dataset.i, 1);
  renderCart();
});
function openCart(open) {
  gsap.to("[data-cart]", { xPercent: open ? 0 : 105, autoAlpha: 1, duration: 0.9, ease: "expo.inOut" });
  gsap.to(".cart-veil", { autoAlpha: open ? 1 : 0, duration: 0.6 });
  if (open) { Core.lenis.stop(); gsap.from("[data-cart-list] li", { x: 40, opacity: 0, stagger: 0.05, duration: 0.7, delay: 0.3, ease: "expo.out" }); }
  else Core.lenis.start();
}
$("[data-cart-open]").addEventListener("click", () => openCart(true));
$$("[data-cart-close]").forEach((b) => b.addEventListener("click", () => openCart(false)));
$("[data-checkout]").addEventListener("click", (e) => {
  if (!cart.length) return;
  e.currentTarget.textContent = "¡Pedido simulado! ✓";
  cart.length = 0;
  setTimeout(() => { renderCart(); $("[data-checkout]").textContent = "Finalizar compra"; }, 1800);
});
renderCart();
gsap.set("[data-cart]", { xPercent: 105 });

/* ---------- Lookbook: estela de imágenes tras el cursor ---------- */
(() => {
  const area = $("[data-trail]");
  const srcs = ["hero", "verde", "amarillo", "gafas", "camiseta", "abrigo", "vestido", "ciudad", "compras", "perchero"].map((s) => `img/${s}.jpg`);
  srcs.forEach((s) => (new Image().src = s));
  let i = 0, last = { x: 0, y: 0 }, z = 1;
  function spawn(x, y) {
    const img = document.createElement("img");
    img.className = "trail__img";
    img.src = srcs[i++ % srcs.length];
    img.style.zIndex = z++;
    area.appendChild(img);
    const w = img.offsetWidth || 200;
    gsap.set(img, { x: x - w / 2, y: y - (w * 4) / 6, scale: 0.6, rotate: gsap.utils.random(-12, 12) });
    gsap.timeline({ onComplete: () => img.remove() })
      .to(img, { scale: 1, duration: 0.5, ease: "expo.out" })
      .to(img, { y: "+=120", opacity: 0, scale: 0.8, duration: 0.9, ease: "power3.in" }, 0.6);
  }
  area.addEventListener("pointermove", (e) => {
    const r = area.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - last.x, y - last.y) > 90) { spawn(x, y); last = { x, y }; }
  });
  // en móvil, una animación automática
  if (Core.isTouch) ScrollTrigger.create({ trigger: area, start: "top 60%", onEnter: () => { let k = 0; const t = setInterval(() => { spawn(innerWidth * (0.2 + 0.6 * Math.random()), area.clientHeight * (0.3 + 0.4 * Math.random())); if (++k > 12) clearInterval(t); }, 220); } });
})();

/* ---------- Newsletter ---------- */
$("[data-news]").addEventListener("submit", (e) => {
  e.preventDefault();
  gsap.to(e.target, { opacity: 0.3, duration: 0.3 });
  gsap.to("[data-news-ok]", { opacity: 1, y: 0, duration: 0.6 });
});
