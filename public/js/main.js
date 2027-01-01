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

  // Vista F5 MF: datos ficticios generados e indicadores calculados sobre ellos
  const f5 = $("#f5");
  if (f5) {
    const chartEl = $("#f5Chart"), indEl = $("#f5Ind"), note = $("#f5Note");
    const CFG = {
      XAUUSD: { p: 3600, v: 0.0016, dec: 2, seed: 7 },
      EURUSD: { p: 1.0716, v: 0.0006, dec: 5, seed: 3 },
      BTCUSD: { p: 45330, v: 0.003, dec: 1, seed: 11 },
    };
    const S = { sym: "XAUUSD", tf: 5, show: { fr: true, al: false, zz: false }, status: { XAUUSD: true, EURUSD: true, BTCUSD: false }, stop: false };
    const nf = (n, d) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }).format(n);
    const rng = (seed) => { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const series = (sym, tf) => {
      const c = CFG[sym], r = rng(c.seed * 97 + tf * 13), out = [];
      let p = c.p * (0.995 + r() * 0.01);
      for (let i = 0; i < 100; i++) {
        const o = p, amp = c.v * p * Math.sqrt(tf / 5);
        const cl = o + (r() - 0.5) * 2 * amp + Math.sin(i / 8 + c.seed) * amp * 0.45;
        const h = Math.max(o, cl) + r() * amp * 0.7, l = Math.min(o, cl) - r() * amp * 0.7;
        out.push({ o, h, l, c: cl, v: 400 + r() * 900 + Math.abs(cl - o) / amp * 400 });
        p = cl;
      }
      return out;
    };
    const smma = (xs, n) => { const out = []; let s = 0; xs.forEach((x, i) => { if (i < n) { s += x; out.push(i === n - 1 ? s / n : null); } else { out.push((out[i - 1] * (n - 1) + x) / n); } }); return out; };
    const sma = (xs, n) => xs.map((_, i) => (i < n - 1 || xs[i - n + 1] == null) ? null : xs.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n);
    const rsi = (cl, n) => { let g = 0, l = 0; for (let i = 1; i <= n; i++) { const d = cl[i] - cl[i - 1]; d > 0 ? (g += d) : (l -= d); } g /= n; l /= n;
      for (let i = n + 1; i < cl.length; i++) { const d = cl[i] - cl[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; }
      return l === 0 ? 100 : 100 - 100 / (1 + g / l); };
    const shift = (xs, k) => xs.map((_, i) => (i - k >= 0 ? xs[i - k] : null));

    const compute = (sym, tf) => {
      const d = series(sym, tf), med = d.map((k) => (k.h + k.l) / 2), cl = d.map((k) => k.c);
      const jaw = shift(smma(med, 13), 8), teeth = shift(smma(med, 8), 5), lips = shift(smma(med, 5), 3);
      const ao = sma(med, 5).map((x, i) => (x == null || sma(med, 34)[i] == null ? null : x - sma(med, 34)[i]));
      const aoSma = sma(ao.map((x) => x), 5);
      const L = d.length - 1;
      const last = { ao: ao[L], ac: ao[L] - aoSma[L], rsi: rsi(cl, 14),
        rvol: d[L].v / (d.slice(L - 20, L).reduce((a, k) => a + k.v, 0) / 20),
        gator: lips[L] > teeth[L] && teeth[L] > jaw[L] ? "Alcista" : lips[L] < teeth[L] && teeth[L] < jaw[L] ? "Bajista" : "Dormido" };
      return { d, jaw, teeth, lips, last };
    };

    const draw = () => {
      const W = Math.max(280, chartEl.clientWidth), H = W < 520 ? 230 : 280, AX = 70, PAD = 22, N = 60;
      const { d, jaw, teeth, lips, last } = compute(S.sym, S.tf), dec = CFG[S.sym].dec;
      const off = d.length - N, v = d.slice(off);
      let lo = Math.min(...v.map((k) => k.l)), hi = Math.max(...v.map((k) => k.h));
      const padY = (hi - lo) * 0.14; lo -= padY; hi += padY;
      const cw = (W - AX - 8) / N, y = (p) => PAD + (1 - (p - lo) / (hi - lo)) * (H - PAD * 2 - 20), x = (i) => 8 + i * cw + cw / 2;
      let g = "";
      const lastY = y(v[N - 1].c);
      for (let t = 0; t < 4; t++) { const p = lo + ((hi - lo) * (t + 0.5)) / 4, yy = y(p);
        g += '<line x1="8" x2="' + (W - AX) + '" y1="' + yy + '" y2="' + yy + '" stroke="#e1e5ee"/>' +
             (Math.abs(yy - lastY) < 18 ? "" : '<text x="' + (W - AX + 8) + '" y="' + (yy + 4) + '" class="ax">' + nf(p, dec) + "</text>"); }
      v.forEach((k, i) => { const up = k.c >= k.o, col = up ? "#0f7b55" : "#c4283f", bw = Math.max(2, cw * 0.6);
        g += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + y(k.h) + '" y2="' + y(k.l) + '" stroke="' + col + '" stroke-width="1.2"/>' +
             '<rect x="' + (x(i) - bw / 2) + '" y="' + y(Math.max(k.o, k.c)) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y(k.o) - y(k.c))) + '" fill="' + col + '"/>'; });
      if (S.show.al) [[jaw, "#1e4aa8"], [teeth, "#c4283f"], [lips, "#0f7b55"]].forEach(([line, col]) => {
        const pts = line.slice(off).map((p, i) => (p == null ? null : x(i) + "," + y(p))).filter(Boolean).join(" ");
        g += '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="1.6" opacity=".85"/>'; });
      // fractales: MF (extremo en ±10 velas) y mf (extremo en ±4)
      const fr = [];
      for (let i = off + 2; i < d.length - 2; i++) {
        const isUp = [-2, -1, 1, 2].every((k) => d[i].h > d[i + k].h), isDn = [-2, -1, 1, 2].every((k) => d[i].l < d[i + k].l);
        const win = (w, f) => d.slice(Math.max(0, i - w), Math.min(d.length, i + w + 1)).every((k) => f(k));
        if (isUp && win(4, (k) => k.h <= d[i].h)) fr.push({ i: i - off, p: d[i].h, up: true, big: win(10, (k) => k.h <= d[i].h) });
        if (isDn && win(4, (k) => k.l >= d[i].l)) fr.push({ i: i - off, p: d[i].l, up: false, big: win(10, (k) => k.l >= d[i].l) });
      }
      if (S.show.zz && fr.length > 1) {
        const zz = []; fr.forEach((f) => { const prev = zz[zz.length - 1]; if (!prev || prev.up !== f.up) zz.push(f); else if (f.up ? f.p > prev.p : f.p < prev.p) zz[zz.length - 1] = f; });
        g += '<polyline points="' + zz.map((f) => x(f.i) + "," + y(f.p)).join(" ") + '" fill="none" stroke="#3b46e0" stroke-width="1.8" stroke-dasharray="5 4"/>';
      }
      if (S.show.fr) fr.forEach((f) => { const r = f.big ? 13 : 10, cy = f.up ? y(f.p) - r - 6 : y(f.p) + r + 6;
        g += '<circle cx="' + x(f.i) + '" cy="' + cy + '" r="' + r + '" fill="' + (f.big ? "#6d3bd8" : "#1b2230") + '"/><text x="' + x(f.i) + '" y="' + (cy + 4) + '" class="fr' + (f.big ? " big" : "") + '">' + (f.big ? "MF" : "mf") + "</text>"; });
      const lc = v[N - 1].c, ly = y(lc);
      g += '<line x1="8" x2="' + (W - AX) + '" y1="' + ly + '" y2="' + ly + '" stroke="#3b46e0" stroke-width="1.2"/><rect x="' + (W - AX + 2) + '" y="' + (ly - 11) + '" width="' + (AX - 4) + '" height="22" rx="5" fill="#3b46e0"/><text x="' + (W - AX / 2) + '" y="' + (ly + 4) + '" class="lbl">' + nf(lc, dec) + "</text>";
      const end = 12 * 60 + 10;
      for (let t = 0; t < 4; t++) { const i = Math.round(((t + 0.5) * N) / 4), mins = end - (N - 1 - i) * S.tf, hh = Math.floor(((mins % 1440) + 1440) % 1440 / 60), mm = ((mins % 60) + 60) % 60;
        g += '<text x="' + x(i) + '" y="' + (H - 4) + '" class="ax mid">' + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + "</text>"; }
      chartEl.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' + g + "</svg>";
      const aoD = Math.max(0, dec - 1);
      indEl.innerHTML = [["Alligator", last.gator], ["AO", nf(last.ao, aoD)], ["AC", nf(last.ac, aoD)], ["RSI", Math.round(last.rsi)], ["RVOL", nf(last.rvol, 2)]]
        .map(([k, val]) => "<span>" + k + " <b>" + val + "</b></span>").join("");
      Object.keys(CFG).forEach((s) => { const sd = series(s, S.tf); f5.querySelector('[data-px="' + s + '"]').textContent = nf(sd[sd.length - 1].c, CFG[s].dec); });
    };

    const paintStatus = () => {
      f5.querySelectorAll(".f5-sym").forEach((b) => { const on = !S.stop && S.status[b.dataset.sym]; const em = b.querySelector(".st"); em.textContent = on ? "Activo" : "Pausa"; em.classList.toggle("on", on); });
      const sw = $("#f5Status"), on = !S.stop && S.status[S.sym];
      sw.setAttribute("aria-checked", String(on)); sw.disabled = S.stop;
      $("#f5Stop").setAttribute("aria-checked", String(S.stop));
    };
    f5.querySelectorAll(".f5-sym").forEach((b) => b.addEventListener("click", () => {
      S.sym = b.dataset.sym;
      f5.querySelectorAll(".f5-sym").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      $("#f5Sym").textContent = S.sym; paintStatus(); draw();
    }));
    f5.querySelectorAll("[data-tf]").forEach((b) => b.addEventListener("click", () => {
      S.tf = +b.dataset.tf; f5.querySelectorAll("[data-tf]").forEach((o) => o.setAttribute("aria-pressed", String(o === b))); draw();
    }));
    f5.querySelectorAll("[data-ind]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.ind; S.show[k] = !S.show[k]; b.setAttribute("aria-pressed", String(S.show[k])); draw();
    }));
    $("#f5Status").addEventListener("click", () => { if (S.stop) return; S.status[S.sym] = !S.status[S.sym]; paintStatus();
      note.textContent = S.sym + (S.status[S.sym] ? " activo: el sistema vigila señales." : " en pausa: el sistema no busca entradas."); });
    $("#f5Stop").addEventListener("click", () => { S.stop = !S.stop; paintStatus();
      note.textContent = S.stop ? "Todo detenido: ningún instrumento opera hasta reactivarlo." : "Sistema reanudado con el estado anterior de cada instrumento."; });
    f5.querySelectorAll("[data-order]").forEach((b) => b.addEventListener("click", () => {
      note.textContent = "Demo: la orden " + b.dataset.order + " no se envía. En F5 MF cada orden va a MT5 con su SL y su TP.";
    }));
    if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => draw()); ro.observe(chartEl); } else addEventListener("resize", draw);
    paintStatus(); draw();
  }

  // Simulador de interés compuesto (capitalización mensual)
  const fmt = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
  const usd = (n) => fmt.format(Math.round(n)) + "\u00a0USD";
  const sim = { init: $("#s-init"), month: $("#s-month"), rate: $("#s-rate"), years: $("#s-years") };
  const bars = $("#bars");
  const calc = () => {
    if (!bars) return;
    const P = +sim.init.value, M = +sim.month.value, r = +sim.rate.value / 100 / 12, Y = +sim.years.value;
    $("#o-init").textContent = usd(P);
    $("#o-month").textContent = usd(M);
    $("#o-rate").textContent = String(+sim.rate.value).replace(".", ",") + " %";
    $("#o-years").textContent = String(Y);
    const ky = $("#k-years"); if (ky) ky.textContent = String(Y);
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
    const LEVER_NAMES = { mkt: "el marketing basado en datos", acc: "un mejor pronóstico de demanda", route: "optimizar las rutas de reparto", auto: "automatizar procesos" };
    const money = (n) => (n < 0 ? "−" : "") + fmt.format(Math.round(Math.abs(n))) + "\u00a0USD";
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
      q("v-mkt").textContent = v.mkt ? "+" + v.mkt + " % pedidos" : "0 %";
      q("v-acc").textContent = v.acc + " %";
      q("v-route").textContent = v.route ? "−" + v.route + " % km" : "0 %";
      q("v-auto").textContent = v.auto + " %";

      const m = model(v);
      const b = model(Object.assign({}, v, BASE));
      q("m-rev").textContent = money(m.rev);
      q("m-cost").textContent = money(m.cost);
      const mp = q("m-profit"); mp.textContent = money(m.profit); mp.className = m.profit < 0 ? "neg" : "gold";
      q("m-margin").textContent = (m.rev ? (m.profit / m.rev) * 100 : 0).toFixed(1).replace(".", ",") + "\u00a0%";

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
      q("st-delta").textContent = Math.abs(dd) >= 1 ? (dd > 0 ? "+" : "") + money(dd) + " con datos" : "Palancas en reposo";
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
          ? "Hoy este negocio pierde dinero. Las palancas de datos muestran cuál lo acercaría antes al equilibrio."
          : "Con las palancas en reposo, aquí aparecerá qué decisión aportaría más.";
      } else {
        const [k, g] = gains[0];
        ins.textContent = "Lo que más aportaría: " + LEVER_NAMES[k] + ", " + money(g) + " al mes por sí sola." +
          (gains[1] ? " Le seguiría " + LEVER_NAMES[gains[1][0]] + " (" + money(gains[1][1]) + ")." : "");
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
        ? "Con lo que ya hay y ese rendimiento, la meta se alcanza sin aportar más."
        : usd(goal) + " de hoy serán " + usd(nominal) + " dentro de " + Y + (Y === 1 ? " año" : " años") +
          ". Con " + usd(M) + " al mes se llega, y el " + share + " % lo pone el interés compuesto.";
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

  // Enlaces que preseleccionan un servicio en el formulario
  document.querySelectorAll("[data-service]").forEach((el) => el.addEventListener("click", () => {
    const sel = $("#f-service"); if (sel) sel.value = el.dataset.service;
  }));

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
