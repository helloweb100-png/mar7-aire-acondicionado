/* =========================================================
   Mar7 Aire Acondicionado · script.js (vanilla, sin dependencias)
   El número de WhatsApp vive SOLO en esta constante.
   ========================================================= */
const WHATSAPP_NUMERO = "5629979548";

(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const RM = root.classList.contains("rm");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease3 = (t) => 1 - Math.pow(1 - t, 3);
  const raf = requestAnimationFrame;
  const finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- WhatsApp ---------- */
  const tieneWA = String(WHATSAPP_NUMERO || "").replace(/\D/g, "").length >= 10;
  const waURL = (msg) => `https://wa.me/52${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
  $$("[data-wa]").forEach((a) => {
    if (!tieneWA) { a.hidden = true; a.style.display = "none"; return; }
    a.href = waURL(a.dataset.waMsg || "Hola Mar7, quiero información sobre aire acondicionado.");
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (!tieneWA) {
    const f = $("#waFloat"); if (f) f.style.display = "none";
    const p = $("#waPronto"); if (p) p.hidden = false;
    const s = $("#fSend"); if (s) s.remove();
  }

  /* ---------- Cargador ---------- */
  const cg = $("#cargador");
  const cgTemp = $("#cgTemp");
  $$(".h1 .w i").forEach((el, i) => el.style.setProperty("--k", i));
  (function cargador() {
    if (!cg) { root.classList.add("listo"); return; }
    const t0 = performance.now();
    (function tick(now) {
      const k = clamp((now - t0) / 1700);
      if (cgTemp) cgTemp.textContent = Math.round(38 - 16 * ease3(k));
      if (k < 1) raf(tick);
    })(t0);
    const abre = RM ? 300 : 1800;
    setTimeout(() => { cg.classList.add("abre"); root.classList.add("listo"); }, abre);
    setTimeout(() => { cg.style.display = "none"; }, abre + 550);
  })();

  /* ---------- Revelados (IntersectionObserver + geometría + respaldo) ---------- */
  const rvEls = $$(".rv");
  const mostrar = (el) => el.classList.add("in");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    rvEls.forEach((el) => io.observe(el));
  }
  function revealGeo() {
    const vh = innerHeight;
    rvEls.forEach((el) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > 0) mostrar(el);
    });
  }
  setTimeout(revealGeo, 2000);
  setTimeout(() => rvEls.forEach(mostrar), 4000);

  /* ---------- Referencias ---------- */
  const hdr = $("#hdr");
  const termoTxt = $("#termoTxt");
  const s4 = $("#instalacion"), s6 = $("#credito"), curva = $("#curva");
  const marqAnims = [];
  const ghost = $("#ghost");

  /* ---------- Marquesina según velocidad de scroll ---------- */
  let vel = 0, marqRun = false, lastY = scrollY, dir = 1;
  function marqApply() {
    if (!marqAnims.length) $$(".marq-track").forEach((el) => el.getAnimations && el.getAnimations().forEach((a) => marqAnims.push(a)));
    const rate = 1 + Math.min(6, vel * 0.3);
    marqAnims.forEach((a) => { try { a.updatePlaybackRate(rate); } catch (_) {} });
    $$(".marq-row").forEach((r) => r.style.setProperty("--skew", (dir * Math.min(vel * 0.12, 5)).toFixed(2) + "deg"));
  }
  function marqStep() {
    vel *= 0.92;
    if (vel < 0.05) { vel = 0; marqApply(); marqRun = false; return; }
    marqApply(); raf(marqStep);
  }

  /* ---------- Scheduler único de scroll ---------- */
  let ticking = false;
  function req() { if (!ticking) { ticking = true; raf(update); } }
  let pointsDone = false, pathL = 0;
  const dib = $("#curvaDib"), copo = $("#curvaCopo"), dots = $$("#curvaDots circle"), svgCurva = $("#curvaSvg");

  function posEnCurva(xObj) {
    let a = 0, b = pathL;
    for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (dib.getPointAtLength(m).x < xObj) a = m; else b = m; }
    return (a + b) / 2;
  }
  function initCurva() {
    if (!dib || !dib.getTotalLength) return;
    pathL = dib.getTotalLength();
    dib.style.strokeDasharray = pathL;
    dib.style.strokeDashoffset = RM ? 0 : pathL;
    dots.forEach((c, i) => { const p = dib.getPointAtLength(posEnCurva((i + 0.5) * 300)); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); });
    pointsDone = true;
  }

  function update() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = Math.max(1, root.scrollHeight - vh);
    const sp = clamp(y / max);
    root.style.setProperty("--sp", sp.toFixed(4));
    if (hdr) hdr.classList.toggle("scrolled", y > 40);
    if (termoTxt) termoTxt.textContent = sp > 0.985 ? "22°C · listo" : Math.round(36 - 14 * sp) + "°C";

    const dy = y - lastY; lastY = y;
    if (dy !== 0) { dir = dy > 0 ? 1 : -1; vel = Math.max(vel, Math.min(60, Math.abs(dy))); if (!marqRun && !RM) { marqRun = true; raf(marqStep); } }

    /* S4 · instalación fijada */
    if (s4 && !RM) {
      const r = s4.getBoundingClientRect();
      const total = Math.max(1, s4.offsetHeight - vh);
      const p = clamp(-r.top / total);
      const idx = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
      s4.style.setProperty("--p", p.toFixed(3));
      $$(".step", s4).forEach((el, i) => { el.classList.toggle("on", i === idx); el.classList.toggle("past", i < idx); });
      $$(".fp", s4).forEach((el, i) => el.classList.toggle("on", i === idx));
      $$(".rail .n", s4).forEach((el, i) => el.classList.toggle("on", i <= idx));
      s4.style.setProperty("--rf", (0.1 + 0.9 * p).toFixed(3));
      const tag = $("#planoTag"); if (tag) tag.textContent = "PASO 0" + (idx + 1) + " / 03";
    }

    /* S6 · imagen que se abre */
    if (s6 && !RM) {
      const r = s6.getBoundingClientRect();
      const total = Math.max(1, s6.offsetHeight - vh);
      const p = clamp(-r.top / total);
      const o = ease3(clamp(p / 0.55));
      s6.style.setProperty("--p", p.toFixed(3));
      s6.style.setProperty("--o", o.toFixed(3));
      s6.style.setProperty("--c", p > 0.5 ? "1" : "0");
    }

    /* S7 · curva y copo trazador */
    if (curva) {
      const r = curva.getBoundingClientRect();
      const lp = RM ? 1 : clamp((vh * 0.78 - r.top) / (r.height * 0.85));
      curva.style.setProperty("--lp", lp.toFixed(3));
      if (svgCurva && svgCurva.getBoundingClientRect().width > 0) {
        if (!pointsDone) initCurva();
        if (pointsDone && !RM) {
          dib.style.strokeDashoffset = pathL * (1 - lp);
          const pt = dib.getPointAtLength(pathL * lp);
          copo.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${lp * 360})`);
        } else if (pointsDone) {
          const pt = dib.getPointAtLength(pathL);
          copo.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        }
      }
    }
    revealGeo();
  }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { pointsDone = false; req(); }, { passive: true });
  addEventListener("load", () => { update(); setTimeout(update, 600); });
  update();

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger"), menu = $("#menu");
  function menuToggle(open) {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", !open);
    root.style.overflow = open ? "hidden" : "";
  }
  if (burger && menu) {
    burger.addEventListener("click", () => menuToggle(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => menuToggle(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") menuToggle(false); });
  }

  /* ---------- Tooltip WhatsApp ---------- */
  const tip = $("#waTip");
  if (tip && tieneWA) { setTimeout(() => tip.classList.add("on"), 6000); setTimeout(() => tip.classList.remove("on"), 12000); }

  /* ---------- HERO: canvas de aire, LED, parallax ---------- */
  (function hero() {
    const cv = $("#aire"), hero = $("#inicio"), slot = $("#slot"), led = $("#led"), stageIn = $("#stageIn");
    if (!cv || !hero || !slot) return;
    const ctx = cv.getContext("2d");
    const small = innerWidth < 700;
    const N = { air: small ? 36 : 70, snow: small ? 12 : 22, ember: small ? 8 : 16 };
    let W = 0, H = 0, dpr = 1, org = { x: 0, y: 0, w: 100 };
    let parts = [], run = false, vis = true, last = 0, fr = 0, mx = -999, my = -999;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);

    function medir() {
      const r = slot.getBoundingClientRect(), h = hero.getBoundingClientRect();
      org = { x: r.left - h.left, y: r.top - h.top + r.height / 2, w: r.width };
    }
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      medir();
    }
    function mk(type, init) {
      const p = { type, ph: rnd(0, 6.28), life: 0 };
      if (type === "air") { p.x = org.x + rnd(0, org.w); p.y = org.y + (init ? rnd(0, H * 0.45) : 0); p.vy = rnd(1.2, 2.6); p.vx = rnd(-0.15, 0.15); p.max = rnd(90, 200); p.px = p.x; p.py = p.y; p.amp = rnd(0.3, 0.9); p.life = init ? rnd(0, p.max * 0.5) : 0; p.c = Math.random() > 0.5 ? "76,141,255" : "124,196,255"; }
      else if (type === "snow") { p.x = rnd(0, W); p.y = init ? rnd(0, H) : -10; p.vy = rnd(0.4, 1); p.s = rnd(4, 10); p.rot = rnd(0, 6.28); p.vr = rnd(-0.02, 0.02); p.sw = rnd(0.2, 0.6); }
      else { p.x = rnd(W * 0.55, W); p.y = init ? rnd(H * 0.5, H) : H + 10; p.vy = -rnd(0.5, 1.3); p.r = rnd(1.5, 3.5); p.fade = 0; p.max = rnd(180, 360); p.life = init ? rnd(0, 100) : 0; }
      return p;
    }
    function llenar() {
      parts = [];
      for (let i = 0; i < N.air; i++) parts.push(mk("air", true));
      for (let i = 0; i < N.snow; i++) parts.push(mk("snow", true));
      for (let i = 0; i < N.ember; i++) parts.push(mk("ember", true));
    }
    function step(dt) {
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.life += dt;
        if (p.type === "air") {
          p.px = p.x; p.py = p.y;
          p.y += p.vy * dt; p.x += p.vx * dt + Math.sin(p.ph + p.y * 0.02) * p.amp * dt;
          if (p.life > p.max || p.y > H) parts[i] = mk("air", false);
        } else if (p.type === "snow") {
          p.y += p.vy * dt; p.x += Math.sin(p.ph + p.y * 0.012) * p.sw * dt; p.rot += p.vr * dt;
          const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
          if (d < 90 && d > 0) { p.x += (dx / d) * (90 - d) * 0.06 * dt; p.y += (dy / d) * (90 - d) * 0.06 * dt; }
          if (p.y > H + 12) parts[i] = mk("snow", false);
        } else {
          p.y += p.vy * dt; p.x += Math.sin(p.ph + p.y * 0.015) * 0.3 * dt;
          if (p.x > org.x && p.x < org.x + org.w + 40 && p.y > org.y) p.fade += 0.05 * dt;
          if (p.life > p.max || p.fade >= 1 || p.y < -10) parts[i] = mk("ember", false);
        }
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        if (p.type === "air") {
          const a = Math.sin(Math.PI * clamp(p.life / p.max)) * 0.5;
          ctx.strokeStyle = `rgba(${p.c},${a})`; ctx.lineWidth = 1.6; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * 3, p.py - (p.y - p.py) * 3); ctx.lineTo(p.x, p.y); ctx.stroke();
        } else if (p.type === "snow") {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.strokeStyle = "rgba(76,141,255,.7)"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
          ctx.beginPath();
          for (let k = 0; k < 3; k++) { ctx.moveTo(0, -p.s); ctx.lineTo(0, p.s); ctx.rotate(Math.PI / 3); }
          ctx.stroke(); ctx.restore();
        } else {
          const a = clamp(p.life / 20) * (1 - clamp(p.life / p.max)) * (1 - clamp(p.fade)) * 0.8;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
          g.addColorStop(0, `rgba(255,150,40,${a})`); g.addColorStop(1, "rgba(255,90,31,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.283); ctx.fill();
        }
      }
    }
    function ledUpdate(t) {
      const temp = 26 + 4 * Math.cos((2 * Math.PI * t) / 9000);
      if (led) led.textContent = Math.round(temp) + "°";
      hero.style.setProperty("--heat", (0.06 + 0.3 * clamp((temp - 22) / 8)).toFixed(3));
    }
    function loop(t) {
      if (!run) return;
      const dt = Math.min(2.5, (t - last) / 16.7 || 1); last = t;
      if (++fr % 25 === 0) medir();
      step(dt); draw(); ledUpdate(t);
      if (finePointer && stageIn) {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        stageIn.style.transform = `rotateY(${(cx * 6).toFixed(2)}deg) rotateX(${(-cy * 6).toFixed(2)}deg)`;
        stageIn.style.setProperty("--mx", cx.toFixed(3)); stageIn.style.setProperty("--my", cy.toFixed(3));
      }
      raf(loop);
    }
    function go() { if (RM || run || !vis || document.hidden) return; run = true; last = performance.now(); raf(loop); }
    function stop() { run = false; }
    size(); llenar();
    if (RM) { draw(); if (led) led.textContent = "22°"; hero.style.setProperty("--heat", ".08"); return; }
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; vis ? go() : stop(); }).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : go()));
    addEventListener("resize", () => { size(); }, { passive: true });
    if (finePointer) hero.addEventListener("pointermove", (e) => {
      const h = hero.getBoundingClientRect();
      mx = e.clientX - h.left; my = e.clientY - h.top;
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
    });
    hero.addEventListener("pointerleave", () => { mx = my = -999; tx = ty = 0; });
    go();
  })();

  /* ---------- S1 · tilt 3D en pilares ---------- */
  if (finePointer) $$(".pil").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
      el.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 12 + "deg");
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  });

  /* ---------- S2 · pestañas casa / negocio ---------- */
  (function tabs() {
    const seg = $("#seg"); if (!seg) return;
    const tabsEl = $$('[role="tab"]', seg), panels = $$(".panel");
    function sel(i) {
      seg.dataset.i = i;
      tabsEl.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.classList.toggle("on", k === i));
    }
    tabsEl.forEach((t, i) => {
      t.addEventListener("click", () => sel(i));
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = (i + 1) % tabsEl.length; sel(n); tabsEl[n].focus(); }
      });
    });
    sel(0);
  })();

  /* ---------- S3 · foco de luz en tarjetas ---------- */
  $$(".bc").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
    el.addEventListener("touchstart", () => { $$(".bc.touch").forEach((o) => o.classList.remove("touch")); el.classList.add("touch"); }, { passive: true });
  });

  /* ---------- S5 · simulador ---------- */
  (function sim() {
    const esc = $("#escena"), range = $("#simRange"), t = $("#simTemp"), msg = $("#simMsg");
    if (!esc || !range) return;
    let usuario = false;
    function setP(p, desdeRange) {
      p = clamp(p);
      esc.style.setProperty("--p", p.toFixed(3));
      if (!desdeRange) range.value = Math.round(p * 100);
      t.textContent = Math.round(36 - 14 * p);
      msg.textContent = p < 0.33 ? "Sin clima: el calor se siente hasta en la sombra." : p < 0.8 ? "Empieza el alivio…" : "Así se siente tu espacio con Mar7.";
    }
    range.addEventListener("input", () => { usuario = true; setP(range.value / 100, true); });
    let drag = false;
    const mueve = (e) => { const r = esc.getBoundingClientRect(); setP((e.clientX - r.left) / r.width); };
    esc.addEventListener("pointerdown", (e) => { drag = true; usuario = true; esc.setPointerCapture(e.pointerId); mueve(e); });
    esc.addEventListener("pointermove", (e) => { if (drag) mueve(e); });
    ["pointerup", "pointercancel"].forEach((ev) => esc.addEventListener(ev, () => { drag = false; }));
    setP(0);
    let hecho = false;
    function demo() {
      if (hecho || usuario) return; hecho = true;
      if (RM) { setP(0.5); return; }
      const t0 = performance.now();
      (function f(now) {
        if (usuario) return;
        const k = (now - t0) / 1800;
        const p = k < 0.55 ? ease3(k / 0.55) : 1 - 0.5 * ease3(clamp((k - 0.55) / 0.45));
        setP(p);
        if (k < 1) raf(f); else setP(0.5);
      })(t0);
    }
    if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { demo(); o.disconnect(); } }, { threshold: 0.5 }).observe(esc);
    else demo();
  })();

  /* ---------- S9 · FAQ ---------- */
  $$(".qa button").forEach((b) => {
    b.addEventListener("click", () => {
      const abierto = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", !abierto);
      const r = document.getElementById(b.getAttribute("aria-controls"));
      if (r) r.style.gridTemplateRows = abierto ? "0fr" : "1fr";
    });
  });

  /* ---------- S10 · formulario por pasos + dial ---------- */
  (function form() {
    const f = $("#formWA"); if (!f) return;
    const pasos = $$(".paso-f", f), back = $("#fBack"), next = $("#fNext"), send = $("#fSend");
    const err = $("#fErr"), prog = $("#fProg"), arc = $("#dialArc"), txt = $("#dialTxt"), dial = $(".dial");
    const TEMPS = [36, 29, 22];
    let i = 0;
    function dibujaDial(temp) {
      const frac = 0.25 + 0.75 * clamp((36 - temp) / 14);
      if (arc) arc.style.strokeDashoffset = (691 * (1 - frac)).toFixed(1);
      if (txt) txt.textContent = Math.round(temp) + "°";
    }
    function ver() {
      pasos.forEach((p, k) => p.classList.toggle("on", k === i));
      back.hidden = i === 0;
      next.hidden = i === pasos.length - 1;
      if (send) send.hidden = i !== pasos.length - 1;
      if (prog) prog.style.transform = `scaleX(${(i + 1) / pasos.length})`;
      err.textContent = "";
      const target = TEMPS[i], from = parseInt(txt.textContent, 10) || 36, t0 = performance.now();
      (function a(now) { const k = clamp((now - t0) / 700); dibujaDial(from + (target - from) * ease3(k)); if (k < 1) raf(a); })(t0);
    }
    const val = (n) => { const c = f.querySelector(`input[name="${n}"]:checked`); return c ? c.value : ""; };
    function valida() {
      if (i === 0 && !val("servicio")) return "Elige qué necesitas para continuar.";
      if (i === 1 && !val("zona")) return "Dinos en qué zona estás.";
      if (i === 1 && !val("tipo")) return "Indica si es casa o negocio.";
      if (i === 2 && !f.nombre.value.trim()) return "Escribe tu nombre para poder atenderte.";
      return "";
    }
    next.addEventListener("click", () => { const m = valida(); if (m) { err.textContent = m; return; } i = Math.min(i + 1, pasos.length - 1); ver(); });
    back.addEventListener("click", () => { i = Math.max(0, i - 1); ver(); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const m = valida(); if (m) { err.textContent = m; return; }
      if (!tieneWA) return;
      const detalle = f.detalle.value.trim();
      const msg = `Hola Mar7, soy ${f.nombre.value.trim()}. Necesito: ${val("servicio")}. Estoy en: ${val("zona")} (${val("tipo")}).${detalle ? " " + detalle : ""}`;
      if (dial) { dial.classList.remove("flash"); void dial.offsetWidth; dial.classList.add("flash"); }
      window.open(waURL(msg), "_blank", "noopener");
    });
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type === "text" && i < pasos.length - 1) { e.preventDefault(); next.click(); } });
    ver();
  })();
})();
