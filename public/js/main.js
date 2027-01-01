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

  // Renderizado al hacer scroll: cada bloque aparece al entrar en pantalla, los hermanos en cascada
  const items = document.querySelectorAll(".reveal");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  items.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 80 + "ms");
  });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }

  // Barra de progreso de lectura bajo el menú
  const bar = $("#progress");
  if (bar) {
    let ticking = false;
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd);
    upd();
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

  // Pestañas (servicios y laboratorio): cada grupo funciona por separado
  const selectTab = (tab, focus) => {
    const list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) panel.classList.add("in");
    });
    if (focus) tab.focus();
    list.scrollTo({ left: Math.max(0, tab.offsetLeft - list.offsetLeft - 16), behavior: reduce ? "auto" : "smooth" });
  };
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => selectTab(t));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); selectTab(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === "Home") { e.preventDefault(); selectTab(tabs[0], true); }
        if (e.key === "End") { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
      });
    });
  });
  const openLab = (id, scroll) => {
    const t = document.getElementById(id);
    if (!t) return;
    selectTab(t);
    if (scroll) document.getElementById("lab").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  document.querySelectorAll("[data-lab]").forEach((a) => a.addEventListener("click", () => openLab(a.dataset.lab)));
  document.querySelectorAll("[data-lab-go]").forEach((b) => b.addEventListener("click", () => openLab(b.dataset.labGo, true)));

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
  const fmt = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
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

  // Simulador PyME data-driven
  const pf = $("#pymeForm");
  if (pf) {
    const q = (id) => document.getElementById(id);
    const F = { orders: q("p-orders"), ticket: q("p-ticket"), cogs: q("p-cogs"), log: q("p-log"), fixed: q("p-fixed"),
                mkt: q("p-mkt"), acc: q("p-acc"), route: q("p-route"), auto: q("p-auto") };
    const BASE = { mkt: 0, acc: 60, route: 0, auto: 0 };
    const PRESETS = {
      online: { orders: 800, ticket: 60, cogs: 52, log: 7, fixed: 9000 },
      dist:   { orders: 300, ticket: 420, cogs: 68, log: 35, fixed: 14000 },
      rest:   { orders: 2400, ticket: 28, cogs: 34, log: 1.5, fixed: 26000 },
    };
    const LEVER_NAMES = { mkt: "marketing basado en datos", acc: "mejorar el pronóstico de demanda", route: "optimizar rutas de reparto", auto: "automatizar procesos" };
    const money = (n) => (n < 0 ? "−" : "") + fmt.format(Math.round(Math.abs(n))) + " USD";
    const val = (o) => Object.fromEntries(Object.entries(F).map(([k, el]) => [k, +el.value]));

    const model = (v) => {
      const orders = v.orders * (1 + v.mkt / 100);
      const rev = orders * v.ticket;
      const product = rev * v.cogs / 100;
      const waste = product * (1 - v.acc / 100) * 0.12;
      const logistics = orders * v.log * (1 - v.route / 100);
      const fixed = v.fixed * (1 - 0.4 * v.auto / 100);
      const cost = product + waste + logistics + fixed;
      const profit = rev - cost;
      const cmOrder = v.ticket * (1 - v.cogs / 100 - (v.cogs / 100) * (1 - v.acc / 100) * 0.12) - v.log * (1 - v.route / 100);
      const breakeven = cmOrder > 0 ? Math.ceil(fixed / cmOrder) : Infinity;
      return { orders, rev, product, waste, logistics, fixed, cost, profit, breakeven };
    };

    const row = (cls, label, amount, pct, extra) =>
      '<div class="pl-row ' + cls + '"><span>' + label + '</span><span class="pl-track"><i style="width:' +
      Math.max(0, Math.min(100, pct)).toFixed(1) + '%"></i></span><b>' + money(amount) + (extra || "") + '</b></div>';

    const draw = () => {
      const v = val();
      q("v-orders").textContent = fmt.format(v.orders);
      q("v-ticket").textContent = money(v.ticket);
      q("v-cogs").textContent = v.cogs + " % de la venta";
      q("v-log").textContent = (v.log % 1 ? v.log.toFixed(1).replace(".", ",") : v.log) + " USD";
      q("v-fixed").textContent = money(v.fixed);
      q("v-mkt").textContent = "+" + v.mkt + " % pedidos";
      q("v-acc").textContent = v.acc + " %";
      q("v-route").textContent = "−" + v.route + " % km";
      q("v-auto").textContent = v.auto + " %";

      const m = model(v);
      const b = model(Object.assign({}, v, BASE));
      q("m-rev").textContent = money(m.rev);
      q("m-cost").textContent = money(m.cost);
      const mp = q("m-profit"); mp.textContent = money(m.profit); mp.className = m.profit < 0 ? "neg" : "gold";
      q("m-margin").textContent = (m.rev ? (m.profit / m.rev) * 100 : 0).toFixed(1).replace(".", ",") + " %";

      const R = Math.max(m.rev, 1);
      $("#pl").innerHTML =
        row("", "Ingresos", m.rev, 100) +
        row("cost", "Producto", -m.product, (m.product / R) * 100) +
        row("cost", "Merma de inventario", -m.waste, (m.waste / R) * 100) +
        row("cost", "Logística", -m.logistics, (m.logistics / R) * 100) +
        row("cost", "Costos fijos", -m.fixed, (m.fixed / R) * 100) +
        row(m.profit < 0 ? "loss" : "profit", "Profit", m.profit, (Math.abs(m.profit) / R) * 100);

      q("st-profit").textContent = money(m.profit);
      const dd = m.profit - b.profit;
      q("st-delta").textContent = Math.abs(dd) >= 1 ? (dd > 0 ? "+" : "") + money(dd) + " con datos" : "Activa una palanca";
      const top = Math.max(Math.abs(b.profit), Math.abs(m.profit), 1);
      const d = m.profit - b.profit;
      $("#cmp").innerHTML =
        row("base", "Sin datos", b.profit, (Math.max(0, b.profit) / top) * 100) +
        row("data", "Con datos", m.profit, (Math.max(0, m.profit) / top) * 100) +
        (Math.abs(d) >= 1 ? '<span class="delta">' + (d > 0 ? "+" : "") + money(d) + " al mes · " + (d > 0 ? "+" : "−") + money(Math.abs(d) * 12).replace("−", "") + " al año</span>" : "");

      // Qué palanca aporta más por sí sola
      const gains = Object.keys(BASE).map((k) => {
        const only = Object.assign({}, v, BASE, { [k]: v[k] });
        return [k, model(only).profit - b.profit];
      }).filter(([, g]) => g > 0.5).sort((x, y) => y[1] - x[1]);
      const ins = $("#insight");
      if (!gains.length) {
        ins.textContent = b.profit < 0
          ? "Hoy el negocio pierde dinero. Activa las palancas de datos para ver cuál lo acerca antes al equilibrio."
          : "Mueve una palanca de datos para ver qué decisión aporta más.";
      } else {
        const [k, g] = gains[0];
        ins.textContent = "Empieza por " + LEVER_NAMES[k] + ": por sí sola aporta " + money(g) + " al mes." +
          (gains[1] ? " Después, " + LEVER_NAMES[gains[1][0]] + " (" + money(gains[1][1]) + ")." : "");
      }
      $("#be").textContent = isFinite(m.breakeven)
        ? "Punto de equilibrio: " + fmt.format(m.breakeven) + " pedidos al mes" + (isFinite(b.breakeven) && b.breakeven !== m.breakeven ? " (sin datos: " + fmt.format(b.breakeven) + ")." : ".")
        : "Con estos precios cada pedido pierde dinero: revisa ticket, costo del producto o logística.";
    };

    const setPreset = (name) => {
      Object.entries(PRESETS[name]).forEach(([k, x]) => { F[k].value = x; });
      document.querySelectorAll(".preset").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.preset === name)));
      draw();
    };
    document.querySelectorAll(".preset").forEach((btn) => btn.addEventListener("click", () => setPreset(btn.dataset.preset)));
    Object.values(F).forEach((el) => el.addEventListener("input", draw));
    q("pReset").addEventListener("click", () => { Object.entries(BASE).forEach(([k, x]) => { F[k].value = x; }); draw(); });
    draw();
  }

  // Meta financiera: del objetivo al aporte mensual (con inflación) y conexión con el interés compuesto
  const gf = $("#goalForm");
  if (gf) {
    const G = { goal: $("#g-goal"), years: $("#g-years"), init: $("#g-init"), rate: $("#g-rate"), infl: $("#g-infl") };
    let last = null;
    const pct = (x) => String(x).replace(".", ",") + " %";
    const goalCalc = () => {
      const goal = +G.goal.value, Y = +G.years.value, P = +G.init.value, a = +G.rate.value, inf = +G.infl.value;
      $("#og-goal").textContent = usd(goal);
      $("#og-years").textContent = Y + (Y === 1 ? " año" : " años");
      $("#og-init").textContent = usd(P);
      $("#og-rate").textContent = pct(a);
      $("#og-infl").textContent = pct(inf);
      const n = Y * 12, r = a / 100 / 12;
      const nominal = goal * Math.pow(1 + inf / 100, Y);
      const growth = Math.pow(1 + r, n);
      const fromInit = P * growth;
      let M = r ? (nominal - fromInit) * r / (growth - 1) : (nominal - P) / n;
      const reached = M <= 0;
      if (reached) M = 0;
      const paid = P + M * n;
      const final = reached ? fromInit : nominal;
      const interest = Math.max(0, final - paid);
      $("#gk-month").textContent = usd(M);
      $("#gk-nominal").textContent = usd(nominal);
      $("#gk-int").textContent = usd(interest);
      const tot = Math.max(final, 1);
      $("#gb-init").style.width = (P / tot * 100).toFixed(1) + "%";
      $("#gb-paid").style.width = (M * n / tot * 100).toFixed(1) + "%";
      $("#gb-int").style.width = (interest / tot * 100).toFixed(1) + "%";
      const share = final > 0 ? Math.round(interest / final * 100) : 0;
      $("#goalMsg").textContent = reached
        ? "Con lo que ya tienes y ese rendimiento llegas a la meta sin aportar más."
        : "Para tener " + usd(goal) + " de hoy en " + Y + (Y === 1 ? " año" : " años") + " necesitas " + usd(nominal) +
          " de entonces. Aportando " + usd(M) + " al mes, el " + share + " % lo pondrá el interés compuesto.";
      last = { P, M, a, Y };
    };
    Object.values(G).forEach((el) => el.addEventListener("input", goalCalc));
    goalCalc();

    $("#toComp").addEventListener("click", () => {
      if (!last) return;
      const put = (el, x) => { el.value = Math.min(+el.max, Math.max(+el.min, Math.round(x / +el.step) * +el.step)); };
      put(sim.init, last.P); put(sim.month, last.M); put(sim.rate, last.a); put(sim.years, last.Y);
      calc();
      const capped = last.M > +sim.month.max || last.P > +sim.init.max;
      const fg = $("#fromGoal");
      fg.hidden = false;
      fg.textContent = "Valores traídos de tu meta financiera" + (capped ? " (ajustados al máximo de los controles)." : ".");
      openLab("l-comp", true);
    });
  }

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
