/* =========================================================
   Insignia flotante de demo: vuelve al catálogo o pide esta web.
   <script src="../../shared/badge.js" data-name="ALTURA" data-price="890 €"></script>
   ========================================================= */
(() => {
  const s = document.currentScript;
  const name = s.dataset.name || "Demo";
  const price = s.dataset.price || "";
  const home = s.dataset.home || "../../index.html";

  const css = `
  .demo-badge{position:fixed;left:50%;bottom:18px;z-index:9970;transform:translate(-50%,140%);display:flex;align-items:center;gap:4px;padding:5px;border-radius:999px;
    background:rgba(18,18,18,.72);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(255,255,255,.12);
    font:500 13px/1 "Inter Tight",system-ui,sans-serif;color:#f2f0ea;box-shadow:0 12px 40px rgba(0,0,0,.35);transition:transform .9s cubic-bezier(.16,1,.3,1)}
  .demo-badge.is-in{transform:translate(-50%,0)}
  .demo-badge a{display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;color:inherit;text-decoration:none;white-space:nowrap;transition:background .3s,color .3s}
  .demo-badge a:hover{background:rgba(255,255,255,.1)}
  .demo-badge .db-name{opacity:.6;padding:0 10px;white-space:nowrap}
  .demo-badge .db-name b{opacity:1;color:#fff;font-weight:600}
  .demo-badge .db-buy{background:#f2f0ea;color:#111}
  .demo-badge .db-buy:hover{background:#d7ff3a;color:#111}
  .demo-badge i{width:7px;height:7px;border-radius:50%;background:#d7ff3a;box-shadow:0 0 10px #d7ff3a}
  @media (max-width:640px){.demo-badge .db-name{display:none}.demo-badge a{padding:10px 13px}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.className = "demo-badge";
  el.innerHTML = `
    <a href="${home}#demos" data-cursor="Volver">← Catálogo</a>
    <span class="db-name"><i></i>&nbsp; Demo · <b>${name}</b>${price ? " · " + price : ""}</span>
    <a class="db-buy" href="${home}?demo=${encodeURIComponent(name)}#contacto" data-cursor="¡Mía!">Quiero esta web</a>`;
  const mount = () => {
    document.body.appendChild(el);
    setTimeout(() => el.classList.add("is-in"), 3200);
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", mount) : mount();
})();
