/* =========================================================
   CORE — motor de animación compartido (GSAP + ScrollTrigger + Lenis)

   Uso en cada demo:
     Core.init({
       brand: "ALTURA",               // texto del preloader
       loaderNote: "Cargando…",
       intro: (tl) => { ... }          // animaciones extra del hero
     });

   Atributos automáticos:
     data-split                  → parte el texto en palabras/letras
     data-reveal="chars"         → letras suben al entrar en pantalla
     data-reveal="words"         → palabras suben
     data-reveal="fade"          → aparece desde abajo
     data-reveal="img"           → cortinilla con clip-path + zoom
     data-reveal="scrub"         → palabras se iluminan con el scroll
     data-stagger                → los hijos aparecen escalonados
     data-intro                  → se anima al terminar el preloader (no con scroll)
     data-parallax="0.15"        → parallax (positivo/negativo)
     data-count="120"            → contador numérico (data-suffix opcional)
     data-marquee="1"            → cinta infinita que reacciona a la velocidad
     data-cursor="Texto"         → el cursor muestra ese texto
     .magnetic                   → efecto imán
   ========================================================= */
window.Core = (() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isTouch = matchMedia("(pointer: coarse)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  /* ---------- texto ---------- */
  function split(el) {
    if (el.dataset.splitDone) return el;
    el.dataset.splitDone = "1";
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(" "));
            const w = document.createElement("span"); w.className = "w";
            const wi = document.createElement("span"); wi.className = "wi";
            [...p].forEach((ch) => { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; wi.appendChild(c); });
            w.appendChild(wi); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
    return el;
  }

  /* ---------- scroll suave ---------- */
  function initLenis() {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { duration: 1.6 }); }
    }));
  }

  /* ---------- cursor ---------- */
  let cursor, cursorLabel;
  function initCursor() {
    if (isTouch) return;
    document.body.classList.add("has-cursor");
    cursor = document.createElement("div");
    cursor.className = "c-cursor";
    cursor.innerHTML = "<span></span>";
    document.body.appendChild(cursor);
    cursorLabel = $("span", cursor);
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3" });
    addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
    // delegación: funciona también con elementos creados después
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      if (t) { cursorLabel.textContent = t.dataset.cursor; cursor.classList.add("is-text"); cursor.classList.remove("is-hover"); return; }
      cursor.classList.remove("is-text");
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, label, [data-hover]"));
    });
  }

  function initMagnetic(scope = document) {
    if (isTouch) return;
    $$(".magnetic", scope).forEach((el) => {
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

  /* ---------- reveals ---------- */
  function revealTween(el, opts = {}) {
    const type = el.dataset.reveal;
    const base = { duration: 1.3, ease: "expo.out", ...opts };
    if (type === "chars") return gsap.fromTo($$(".c", el), { yPercent: 115 }, { yPercent: 0, stagger: 0.025, ...base });
    if (type === "words") return gsap.fromTo($$(".wi", el), { yPercent: 115 }, { yPercent: 0, stagger: 0.04, ...base });
    if (type === "img") {
      const img = $("img", el);
      const tl = gsap.timeline(opts.scrollTrigger ? { scrollTrigger: opts.scrollTrigger } : {});
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
      if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0);
      return tl;
    }
    return gsap.fromTo(el, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ...base });
  }

  function initReveals() {
    $$("[data-reveal]").forEach((el) => {
      if (el.closest("[data-intro]") || el.hasAttribute("data-intro")) return;
      if (el.dataset.reveal === "scrub") {
        const words = $$(".wi", split(el));
        gsap.fromTo(words, { opacity: 0.12 }, {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
        });
        return;
      }
      revealTween(el, { scrollTrigger: { trigger: el, start: "top 88%" } });
    });

    $$("[data-stagger]").forEach((wrap) => {
      gsap.fromTo(wrap.children, { y: 60, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.09, ease: "expo.out",
        scrollTrigger: { trigger: wrap, start: "top 85%" },
      });
    });

    $$("[data-parallax]").forEach((el) => {
      const s = parseFloat(el.dataset.parallax) || 0.15;
      gsap.fromTo(el, { yPercent: -s * 50 }, {
        yPercent: s * 50, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    $$("[data-count]").forEach((el) => {
      const o = { v: 0 }, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
      gsap.to(o, {
        v: end, duration: 2.2, ease: "power3.out",
        onUpdate: () => (el.textContent = o.v.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" }) + (el.dataset.suffix || "")),
        scrollTrigger: { trigger: el, start: "top 90%" },
      });
    });

    $$("[data-marquee]").forEach(marquee);
  }

  function marquee(track) {
    track.innerHTML += track.innerHTML;
    const speed = parseFloat(track.dataset.marquee) || 1;
    let x = 0, dir = -1;
    gsap.ticker.add(() => {
      const v = lenis ? lenis.velocity : 0;
      if (v) dir = v > 0 ? -1 : 1;
      x += (0.6 + Math.abs(v) * 0.25) * dir * speed;
      const half = track.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      gsap.set(track, { x });
    });
  }

  /* ---------- preloader ---------- */
  function buildLoader(brand, note) {
    const el = document.createElement("div");
    el.className = "c-loader";
    el.innerHTML = `
      <div class="c-loader__top"><span>${note || "Cargando experiencia"}</span><span>${new Date().getFullYear()}</span></div>
      <div class="c-loader__bottom">
        <span class="c-loader__brand">${brand}</span>
        <span class="c-loader__count">0</span>
      </div>
      <span class="c-loader__bar"></span>`;
    document.body.appendChild(el);
    return el;
  }

  /* ---------- init ---------- */
  function init(opts = {}) {
    $$("[data-split], [data-reveal='chars'], [data-reveal='words']").forEach(split);
    initLenis();
    initCursor();
    initMagnetic();

    if (opts.grain !== false) {
      const g = document.createElement("div"); g.className = "c-grain"; document.body.appendChild(g);
    }

    // estado inicial de lo que entra tras el preloader
    const introEls = $$("[data-intro]");
    introEls.forEach((el) => {
      if (el.dataset.reveal === "chars") gsap.set($$(".c", el), { yPercent: 115 });
      else if (el.dataset.reveal === "words") gsap.set($$(".wi", el), { yPercent: 115 });
      else if (el.dataset.reveal === "img") gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
      else gsap.set(el, { autoAlpha: 0, y: 30 });
    });

    lenis.stop();
    document.body.classList.add("is-loading");
    const tl = gsap.timeline();
    const DUR = reduce ? 0.3 : (opts.loaderDuration || 1.9);

    if (opts.loader !== false) {
      const loader = buildLoader(opts.brand || "", opts.loaderNote);
      const count = $(".c-loader__count", loader);
      const o = { v: 0 };
      tl.fromTo($(".c-loader__brand", loader), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out" }, 0)
        .to(o, { v: 100, duration: DUR, ease: "power2.inOut", onUpdate: () => (count.textContent = Math.round(o.v)) }, 0)
        .to($(".c-loader__bar", loader), { scaleX: 1, duration: DUR, ease: "power2.inOut" }, 0)
        .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, DUR + 0.1)
        .add(() => loader.remove());
      gsap.set(loader, { clipPath: "inset(0 0 0% 0)" });
    }

    const start = opts.loader !== false ? DUR + 0.6 : 0;
    introEls.forEach((el, i) => {
      const at = start + (parseFloat(el.dataset.intro) || i * 0.08);
      if (el.dataset.reveal === "img") tl.add(revealTween(el), at);
      else if (el.dataset.reveal === "chars") tl.to($$(".c", el), { yPercent: 0, duration: 1.4, stagger: 0.03, ease: "expo.out" }, at);
      else if (el.dataset.reveal === "words") tl.to($$(".wi", el), { yPercent: 0, duration: 1.3, stagger: 0.05, ease: "expo.out" }, at);
      else tl.to(el, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, at);
    });
    if (opts.intro) opts.intro(tl, start);

    tl.add(() => {
      document.body.classList.remove("is-loading");
      lenis.start();
      ScrollTrigger.refresh();
    }, start + 0.3);

    initReveals();
    addEventListener("load", () => ScrollTrigger.refresh());
    return { lenis, tl };
  }

  return { init, split, marquee, initMagnetic, $, $$, isTouch, reduce, get lenis() { return lenis; } };
})();
