/* AWAIA LLC — interacción mínima: menú móvil, animaciones suaves y formulario */
{
  const $ = (s) => document.querySelector(s);
  const EMAIL = "info@awaiallc.com";

  // Año del pie
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Menú en móvil
  const burger = $("#burger");
  const menu = $("#menu");
  const closeMenu = () => {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú");
  };
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  // Aparición suave al hacer scroll
  const items = document.querySelectorAll(".reveal");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
  }

  // Vídeo de presentación: se reproduce en silencio (salvo con "reducir movimiento")
  const video = $("#intro"), vplay = $("#vplay"), vsound = $("#vsound");
  if (video && vplay && vsound) {
    const sync = () => {
      const playing = !video.paused;
      vplay.textContent = playing ? "Pausar" : "Reproducir";
      vplay.setAttribute("aria-pressed", String(playing));
      vsound.textContent = video.muted ? "Activar sonido" : "Silenciar";
      vsound.setAttribute("aria-pressed", String(!video.muted));
    };
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("volumechange", sync);
    vplay.addEventListener("click", () => { video.paused ? video.play().catch(() => {}) : video.pause(); });
    vsound.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted && video.paused) video.play().catch(() => {});
    });
    if (!reduce) video.play().catch(() => {});
    sync();
  }

  // Pestañas de servicios (ratón, táctil y teclado)
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); selectTab(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === "Home") { e.preventDefault(); selectTab(tabs[0], true); }
      if (e.key === "End") { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
    });
  });

  // Panel demo: escaneo y señales IA
  const box = $("#chartBox"), scanBtn = $("#scanBtn"), sigBtn = $("#sigBtn"), scanMsg = $("#scanMsg");
  if (box && scanBtn && sigBtn) {
    sigBtn.addEventListener("click", () => {
      const off = box.classList.toggle("off");
      sigBtn.setAttribute("aria-pressed", String(!off));
      sigBtn.textContent = off ? "Mostrar señales IA" : "Ocultar señales IA";
    });
    scanBtn.addEventListener("click", () => {
      box.classList.remove("off");
      sigBtn.setAttribute("aria-pressed", "true");
      sigBtn.textContent = "Ocultar señales IA";
      scanBtn.disabled = true;
      scanMsg.textContent = "Escaneando velas…";
      box.classList.remove("scanning"); void box.offsetWidth; box.classList.add("scanning");
      setTimeout(() => {
        box.classList.remove("scanning");
        scanBtn.disabled = false;
        scanMsg.textContent = "2 señales detectadas: posible giro alcista y posible giro bajista. Demo ilustrativa con datos ficticios.";
      }, reduce ? 200 : 1600);
    });
  }

  // Simulador de interés compuesto (capitalización mensual)
  const fmt = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
  const usd = (n) => fmt.format(Math.round(n)) + " USD";
  const sim = { init: $("#s-init"), month: $("#s-month"), rate: $("#s-rate"), years: $("#s-years") };
  const bars = $("#bars");
  const calc = () => {
    if (!bars) return;
    const P = +sim.init.value, M = +sim.month.value, r = +sim.rate.value / 100 / 12, Y = +sim.years.value;
    $("#o-init").textContent = usd(P);
    $("#o-month").textContent = usd(M);
    $("#o-rate").textContent = String(+sim.rate.value).replace(".", ",") + " %";
    $("#o-years").textContent = String(Y);
    let bal = P, paid = P;
    const rows = [];
    for (let y = 1; y <= Y; y++) {
      for (let m = 0; m < 12; m++) { bal = bal * (1 + r) + M; paid += M; }
      rows.push([paid, bal]);
    }
    $("#k-total").textContent = usd(bal);
    $("#k-paid").textContent = usd(paid);
    $("#k-int").textContent = usd(bal - paid);
    const max = Math.max(1, bal);
    bars.innerHTML = rows.map(([p, b], i) => {
      const hp = (p / max) * 100, hi = (Math.max(0, b - p) / max) * 100;
      return '<span class="bar" title="Año ' + (i + 1) + ': ' + usd(b) + '" style="height:' + (hp + hi).toFixed(2) + '%"><i style="height:' + (hp + hi ? (hp / (hp + hi)) * 100 : 0).toFixed(2) + '%"></i><i style="flex:1"></i></span>';
    }).join("");
  };
  Object.values(sim).forEach((el) => el && el.addEventListener("input", calc));
  calc();

  // Formulario: abre el correo del visitante con el mensaje ya escrito
  const form = $("#form");
  const notice = $("#notice");
  const show = (msg, err) => { notice.textContent = msg; notice.classList.toggle("err", !!err); };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    let bad = false;
    ["name", "email", "message"].forEach((n) => {
      const el = f[n];
      const invalid = !el.value.trim() || (n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute("aria-invalid", invalid ? "true" : "false");
      bad = bad || invalid;
    });
    if (bad) { show("Revisa los campos marcados.", true); return; }

    const subject = "Solicitud web" + (f.service.value ? " · " + f.service.value : "") + " · " + f.name.value.trim();
    const body = [
      "Nombre: " + f.name.value.trim(),
      "Empresa: " + f.company.value.trim(),
      "Correo: " + f.email.value.trim(),
      "Servicio: " + (f.service.value || "General"),
      "",
      f.message.value.trim(),
    ].join("\n");
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    show("Abrimos tu programa de correo con el mensaje listo. Si no se abre, escríbenos a " + EMAIL + ".");
  });
}
