const { $, $$ } = Core;

Core.init({
  brand: "PULSO",
  loaderNote: "Calentando motores",
  intro: (tl, at) => {
    tl.fromTo("[data-hero-img]", { scale: 1.3 }, { scale: 1, duration: 2.2, ease: "expo.out" }, at - 0.4);
  },
});

/* ---------- Hero: líneas que se desplazan en sentidos opuestos ---------- */
$$("[data-line]").forEach((line) => {
  gsap.to(line, {
    xPercent: 18 * +line.dataset.line, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
});
gsap.to("[data-hero-img]", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

/* ---------- Aforo en directo (simulado según la hora) ---------- */
(() => {
  const curve = [5, 3, 2, 2, 3, 8, 35, 62, 55, 38, 30, 34, 45, 52, 40, 32, 38, 58, 86, 92, 74, 50, 28, 12];
  const h = new Date().getHours();
  const pct = Math.min(98, curve[h] + Math.round(Math.random() * 6));
  const txt = pct > 80 ? "Hora punta: mejor ven en 1 h" : pct > 50 ? "Ambiente animado" : "Perfecto para entrenar ya";
  const o = { v: 0 };
  gsap.to(o, { v: pct, duration: 2, delay: 3, ease: "power3.out", onUpdate: () => ($("[data-aforo]").textContent = Math.round(o.v) + "%") });
  gsap.to("[data-aforo-bar]", { width: pct + "%", duration: 2, delay: 3, ease: "power3.out" });
  $("[data-aforo-txt]").textContent = txt;
})();

/* ---------- Disciplinas: panel abierto con hover / click ---------- */
$$(".dp").forEach((p) => {
  const open = () => $$(".dp").forEach((x) => x.classList.toggle("is-open", x === p));
  p.addEventListener("mouseenter", open);
  p.addEventListener("click", open);
});

/* ---------- Horario interactivo ---------- */
(() => {
  const DAYS = ["L", "M", "X", "J", "V", "S", "D"];
  const CLASSES = ["Fuerza", "Boxeo", "HIIT", "Core", "Movilidad", "Fuerza", "HIIT", "Boxeo"];
  const COACHES = ["Lucía R.", "Marco T.", "Sara V.", "Dani P.", "Irene M."];
  const HOURS = ["07:00", "08:30", "10:00", "13:30", "18:00", "19:15", "20:30"];
  const booked = new Set();
  const today = (new Date().getDay() + 6) % 7;

  $("[data-days]").innerHTML = DAYS.map((d, i) => `<button data-day="${i}" class="${i === today ? "is-active" : ""}">${d}</button>`).join("");

  function render(day) {
    const list = $("[data-classes]");
    const count = day > 4 ? 4 : 6;
    list.innerHTML = HOURS.slice(0, count).map((hr, i) => {
      const seed = (day * 7 + i * 3) % 11;
      const name = CLASSES[(day + i) % CLASSES.length];
      const spots = seed % 5 === 0 ? 0 : seed + 1;
      const key = `${day}-${i}`;
      const isB = booked.has(key);
      return `<li>
        <time>${hr}</time><h4>${name}</h4>
        <span class="coach">${COACHES[(day + i * 2) % COACHES.length]}</span>
        <span class="spots"><b>${spots}</b> plazas</span>
        <button class="book ${isB ? "is-booked" : ""}" data-key="${key}" ${spots === 0 && !isB ? "disabled" : ""}>${isB ? "Reservado ✓" : spots === 0 ? "Completo" : "Reservar"}</button>
      </li>`;
    }).join("");
    gsap.from(list.children, { y: 40, opacity: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" });
  }

  $("[data-days]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]"); if (!b) return;
    $$("[data-day]").forEach((x) => x.classList.toggle("is-active", x === b));
    render(+b.dataset.day);
  });
  $("[data-classes]").addEventListener("click", (e) => {
    const b = e.target.closest(".book"); if (!b) return;
    const key = b.dataset.key;
    const spots = $(".spots b", b.parentElement);
    if (booked.has(key)) { booked.delete(key); b.classList.remove("is-booked"); b.textContent = "Reservar"; spots.textContent = +spots.textContent + 1; }
    else { booked.add(key); b.classList.add("is-booked"); b.textContent = "Reservado ✓"; spots.textContent = +spots.textContent - 1; }
    gsap.fromTo(b, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, .4)" });
  });
  render(today);
})();

/* ---------- Planes: mensual / anual ---------- */
$("[data-toggle]").addEventListener("click", (e) => {
  const t = e.currentTarget;
  const annual = t.getAttribute("aria-pressed") !== "true";
  t.setAttribute("aria-pressed", annual);
  $$("[data-price]").forEach((el) => {
    const base = +el.dataset.price;
    const target = annual ? Math.round(base * 0.8) : base;
    const o = { v: +el.textContent };
    gsap.to(o, { v: target, duration: 0.8, ease: "power3.out", onUpdate: () => (el.textContent = Math.round(o.v)) });
    gsap.fromTo(el, { yPercent: annual ? -30 : 30, opacity: 0.3 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out" });
  });
});

/* ---------- CTA: linterna que revela la foto a color ---------- */
(() => {
  const sec = $(".cta"), img = $("[data-spot]");
  const s = { x: 50, y: 50, r: 0 };
  const apply = () => (img.style.clipPath = `circle(${s.r}px at ${s.x}% ${s.y}%)`);
  sec.addEventListener("pointermove", (e) => {
    const r = sec.getBoundingClientRect();
    gsap.to(s, { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, duration: 0.5, ease: "power3", onUpdate: apply });
  });
  sec.addEventListener("pointerenter", () => gsap.to(s, { r: 220, duration: 0.8, ease: "expo.out", onUpdate: apply }));
  sec.addEventListener("pointerleave", () => gsap.to(s, { r: 0, duration: 0.6, onUpdate: apply }));
  if (Core.isTouch) gsap.to(s, { r: 2000, scrollTrigger: { trigger: sec, start: "top 60%", end: "center center", scrub: true }, onUpdate: apply });
})();
