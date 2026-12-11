/* ==========================================================================
   KAIQUE CORTES — interface, abertura, scroll e galeria
   Sem dependência além de GSAP + ScrollTrigger (carregados no index.html).
   Se o GSAP não carregar, o site continua inteiro, só sem as animações.
   ========================================================================== */
(function () {
  'use strict';
  var KC = window.KC;
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------ util */
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var U = window.KCUtil = {
    dias: DIAS,
    toMin: function (hhmm) { var p = hhmm.split(':'); return (+p[0]) * 60 + (+p[1]); },
    fromMin: function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; },
    hora: function (hhmm) { var p = hhmm.split(':'); return (+p[0]) + 'h' + (p[1] === '00' ? '' : p[1]); },
    dur: function (m) { if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); },
    preco: function (v) { return 'R$ ' + (v % 1 === 0 ? v : v.toFixed(2).replace('.', ',')); },
    /* data e hora atuais no fuso da barbearia, independente do aparelho do visitante */
    agora: function () {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: KC.fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date());
        var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
        var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        return { y: +o.year, m: +o.month, d: +o.day, dow: map[o.weekday], min: (+o.hour % 24) * 60 + (+o.minute) };
      } catch (e) {
        var n = new Date();
        return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), dow: n.getDay(), min: n.getHours() * 60 + n.getMinutes() };
      }
    },
    servico: function (id) { return KC.servicos.filter(function (s) { return s.id === id; })[0]; }
  };

  /* ------------------------------------------------- dados → página */
  function bindData() {
    $$('[data-svc]').forEach(function (el) {
      var s = U.servico(el.getAttribute('data-svc')); if (!s) return;
      var m = $('[data-bind="min"]', el), p = $('[data-bind="preco"]', el);
      if (m) m.textContent = U.dur(s.min);
      if (p) p.textContent = (s.aPartirDe ? 'a partir de ' : '') + U.preco(s.preco);
    });
    var board = $('#board');
    if (board) {
      var grupos = [];
      KC.servicos.forEach(function (s) { if (grupos.indexOf(s.grupo) < 0) grupos.push(s.grupo); });
      board.innerHTML = grupos.map(function (g) {
        return '<div class="board__group"><h4>' + g + '</h4>' + KC.servicos.filter(function (s) { return s.grupo === g; }).map(function (s) {
          return '<button class="row" type="button" data-book="' + s.id + '" aria-label="Agendar ' + s.nome + ', ' + U.dur(s.min) + ', ' + U.preco(s.preco) + '">' +
            '<span class="row__name">' + s.nome + '</span><span class="row__dots" aria-hidden="true"></span><span class="row__min">' + U.dur(s.min) + '</span>' +
            '<span class="row__price">' + (s.aPartirDe ? '<small>a partir de</small>' : '') + U.preco(s.preco) + '</span></button>';
        }).join('') + '</div>';
      }).join('');
    }
    var tb = $('#hours tbody');
    if (tb) {
      tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        var t = KC.expediente[d], nome = DIAS[d].charAt(0).toUpperCase() + DIAS[d].slice(1);
        return '<tr data-dow="' + d + '"' + (t.length ? '' : ' class="is-off"') + '><th scope="row">' + nome + '</th><td>' +
          (t.length ? t.map(function (x) { return U.hora(x[0]) + ' às ' + U.hora(x[1]); }).join(' · ') : 'Fechado') + '</td></tr>';
      }).join('');
    }
    $$('[data-link="rota"]').forEach(function (a) { a.href = KC.endereco.rota; });
    $$('[data-link="whats"]').forEach(function (a) { a.href = 'https://wa.me/' + KC.contato.whatsapp; });
    $$('[data-link="tel"]').forEach(function (a) { a.href = KC.contato.telefoneLink; a.textContent = KC.contato.telefone; });
  }

  /* ------------------------------------------------- aberto / fechado */
  function status() {
    var n = U.agora(), turnos = KC.expediente[n.dow] || [], txt = '', aberto = false, i;
    for (i = 0; i < turnos.length; i++) {
      var a = U.toMin(turnos[i][0]), f = U.toMin(turnos[i][1]);
      if (n.min >= a && n.min < f) {
        aberto = true;
        txt = 'Aberto agora · ' + (turnos[i + 1] ? 'pausa às ' : 'fecha às ') + U.hora(turnos[i][1]);
        break;
      }
      if (n.min < a) { txt = (i === 0 ? 'Fechado agora · abre hoje às ' : 'Em pausa · volta às ') + U.hora(turnos[i][0]); break; }
    }
    if (!txt) {
      for (i = 1; i <= 7; i++) {
        var d = (n.dow + i) % 7, t = KC.expediente[d];
        if (t && t.length) { txt = 'Fechado agora · abre ' + (i === 1 ? 'amanhã' : DIAS[d]) + ' às ' + U.hora(t[0][0]); break; }
      }
    }
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', aberto); el.classList.toggle('is-closed', !aberto);
      $('[data-status-text]', el).textContent = txt;
    });
    $$('#hours tr').forEach(function (tr) { tr.classList.toggle('is-today', +tr.getAttribute('data-dow') === n.dow); });
  }

  /* ------------------------------------------------- menu e âncoras */
  function nav() {
    var bar = $('#nav'), toggle = $('#navToggle'), menu = $('#menuMobile');
    function stuck() { bar.classList.toggle('is-stuck', window.scrollY > 40); }
    stuck(); window.addEventListener('scroll', stuck, { passive: true });

    function setMenu(open) {
      menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
      $('.sr', toggle).textContent = open ? 'Fechar menu' : 'Abrir menu';
      doc.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', function () { setMenu(menu.hidden); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });

    function go(id) {
      var el = doc.getElementById(id); if (!el) return;
      setMenu(false);
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', '#' + id); } catch (e) { }
    }
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href').length > 1 && !a.id.match(/^send/)) { e.preventDefault(); go(a.getAttribute('href').slice(1)); return; }
      var b = e.target.closest && e.target.closest('[data-book]');
      if (b) { doc.dispatchEvent(new CustomEvent('kc:book', { detail: b.getAttribute('data-book') })); go('agendamento'); }
    });

    var links = $$('.nav__links a');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      ['inicio', 'agendamento', 'servicos', 'galeria', 'localizacao'].forEach(function (id) { var s = doc.getElementById(id); if (s) io.observe(s); });
    }

    /* botão fixo no celular: aparece quando o botão do hero sai da tela e some na seção de agendamento */
    var dock = $('#dock'), heroBtn = $('.hero__actions .btn'), book = $('#agendamento');
    if (dock && 'IntersectionObserver' in window) {
      var heroOn = true, bookOn = false;
      var upd = function () { var on = !heroOn && !bookOn; dock.classList.toggle('is-on', on); dock.setAttribute('aria-hidden', String(!on)); dock.tabIndex = on ? 0 : -1; };
      new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; upd(); }).observe(heroBtn);
      new IntersectionObserver(function (es) { bookOn = es[0].isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }).observe(book);
    }
  }

  /* ------------------------------------------------- revelações */
  function reveals() {
    var els = $$('.reveal, .reveal-img, .finale__title');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        (en.target.__reveal || [en.target]).forEach(function (t) { t.classList.add('is-in'); });
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) {
      /* a foto começa recortada (clip-path), então quem é observado é o contêiner dela */
      if (e.classList.contains('reveal-img')) { var p = e.parentElement; (p.__reveal = p.__reveal || []).push(e); io.observe(p); }
      else io.observe(e);
    });
  }

  /* ------------------------------------------------- nome do hero sempre inteiro
     Mede as duas palavras com a fonte que o navegador realmente está usando
     (a Anton ou a de reserva) e define o tamanho para caber na largura.
     Assim nenhuma letra é cortada, com ou sem a fonte carregada. */
  function fitName() {
    var hero = $('.hero'), name = $('.hero__name'); if (!hero || !name) return;
    var ctx = fitName.ctx || (fitName.ctx = doc.createElement('canvas').getContext('2d'));
    if (!ctx) return;
    ctx.font = '400 200px ' + getComputedStyle(name).fontFamily;
    var em = Math.max(ctx.measureText('KAIQUE').width, ctx.measureText('CORTES').width) / 200;
    if (!em) return;
    var w = hero.clientWidth, mobile = window.matchMedia('(max-width: 760px)').matches;
    hero.style.setProperty('--name', ((mobile ? w * 0.86 : w * 0.388) / em).toFixed(2) + 'px');
  }
  function fitNameWatch() {
    fitName();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitName);
    if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', fitName);
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fitName, 120); });
    window.addEventListener('orientationchange', function () { setTimeout(fitName, 250); });
  }

  /* ------------------------------------------------- abertura do hero */
  function intro() {
    var started = false;
    function show() { root.classList.remove('intro'); }
    if (!hasGsap || reduce || !root.classList.contains('intro')) { window.__kcIntro = true; show(); return Promise.resolve(); }
    var gsap = window.gsap, img = $('.hero__man img');
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var ready = Promise.race([
      Promise.all([img && img.decode ? img.decode().catch(function () { }) : null, doc.fonts && doc.fonts.ready ? doc.fonts.ready : null]),
      wait(1400)
    ]);
    return ready.then(function () {
      if (started) return; started = true; window.__kcIntro = true;
      var words = $$('.hero__word > span');
      gsap.set('.hero__env, .hero__light, .hero__ghost, .hero__man, .tool, .hero__base > *, .hero__note, .nav', { opacity: 0 });
      gsap.set(words, { y: 0, yPercent: 108 });   /* y: 0 zera o translate herdado do CSS de pré-carga */
      show();
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.hero__env', { scale: 1.14 }, { opacity: 1, scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
        .to('.hero__light', { opacity: 1, duration: 1.9, ease: 'sine.out' }, 0.15)
        .fromTo('.nav', { y: -18 }, { opacity: 1, y: 0, duration: 1, clearProps: 'transform,opacity' }, 0.25)
        .fromTo('.hero__ghost', { xPercent: 5 }, { opacity: 1, xPercent: 0, duration: 2, ease: 'power2.out' }, 0.3)
        .to(words, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.11 }, 0.45)
        .fromTo('.hero__man', { y: 46, scale: 1.03 }, { opacity: 1, y: 0, scale: 1, duration: 1.4 }, 0.75)
        .fromTo('.tool', { y: 44, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 1.25, stagger: 0.09, clearProps: 'opacity,transform' }, 1.05)
        .fromTo('.hero__base > *', { y: 22 }, { opacity: 1, y: 0, duration: 0.95, stagger: 0.12 }, 1.3)
        .to('.hero__note', { opacity: 1, duration: 0.8 }, 1.9);
      return tl;
    });
  }

  /* ------------------------------------------------- scroll: parallax em camadas */
  function scrollFx() {
    if (!hasGsap || reduce) return;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    var hero = $('.hero');
    var tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 }, defaults: { ease: 'none' } });
    /* a abertura anima os contêineres; o scroll anima os elementos internos, para um não brigar com o outro */
    tl.to('.hero__env picture', { yPercent: 9, scale: 1.05, opacity: 0.5 }, 0)
      .to('.hero__ghost span', { xPercent: -9 }, 0)
      .to('.hero__name:not(.hero__name--front)', { yPercent: -22 }, 0)
      .to('.hero__name--front', { yPercent: 18 }, 0)
      .to('.hero__man picture', { yPercent: 9, opacity: 0.12 }, 0)
      .to('.hero__base', { y: -36, opacity: 0, duration: 0.45 }, 0);
    $$('.tool').forEach(function (t) {
      var sp = parseFloat(t.getAttribute('data-speed')) || -0.2;
      tl.to($('.tool__m', t), { y: function () { return sp * hero.offsetHeight; }, rotation: sp * 40 }, 0);
    });

    $$('.svc__photo img, .about__photo img').forEach(function (im) {
      gsap.fromTo(im, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.finale__photo', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.finale', start: 'top bottom', end: 'bottom top', scrub: true } });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  /* ------------------------------------------------- mouse: profundidade */
  function pointerFx() {
    if (reduce || !finePointer) return;
    var hero = $('.hero'), layers = $$('[data-depth]', hero), tx = 0, ty = 0, cx = 0, cy = 0, on = false, raf;
    function tick() {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute('data-depth'));
        l.style.translate = (cx * d * -16).toFixed(2) + 'px ' + (cy * d * -10).toFixed(2) + 'px';
      });
      if (on || Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick); else raf = 0;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; on = true;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; on = false; if (!raf) raf = requestAnimationFrame(tick); });
  }

  /* ------------------------------------------------- poeira na luz */
  function dust() {
    var c = $('#dust'); if (!c || reduce || !c.getContext) return;
    var ctx = c.getContext('2d'), hero = $('.hero'), w, h, dpr, ps = [], run = false, raf, last = 0;
    var N = window.innerWidth < 760 ? 20 : 44;
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); w = hero.offsetWidth; h = hero.offsetHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function make() { return { x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 2.2, a: 0.08 + Math.random() * 0.36, vx: -0.05 + Math.random() * 0.16, vy: -0.04 - Math.random() * 0.14, p: Math.random() * 6.28 }; }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(40, t - last || 16) / 16; last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        p.p += 0.012 * dt; p.x += (p.vx + Math.sin(p.p) * 0.08) * dt; p.y += p.vy * dt;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; } if (p.x > w + 10) p.x = -10;
        var warm = Math.max(0, 1 - Math.hypot(p.x / w - 0.84, p.y / h - 0.24) * 1.5);
        ctx.globalAlpha = p.a * (0.3 + warm * 0.9) * (0.7 + Math.sin(p.p * 2) * 0.3);
        ctx.fillStyle = '#F2B46B';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function start() { if (run) return; run = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { run = false; cancelAnimationFrame(raf); }
    size(); for (var i = 0; i < N; i++) ps.push(make());
    window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting && !doc.hidden ? start() : stop(); }).observe(hero); else start();
    doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start(); });
  }

  /* ------------------------------------------------- galeria */
  function gallery() {
    var track = $('#galTrack'), prev = $('#galPrev'), next = $('#galNext'); if (!track) return;
    function step(dir) { track.scrollBy({ left: dir * Math.max(280, track.clientWidth * 0.72), behavior: reduce ? 'auto' : 'smooth' }); }
    function upd() { prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8; }
    prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    track.addEventListener('keydown', function (e) { if (e.target !== track) return; if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });

    var zoom = $('#zoom'), zi = $('#zoomImg'), zc = $('#zoomCap'), shots = $$('.shot', track), cur = 0, opener;
    function show(i) {
      cur = (i + shots.length) % shots.length;
      var im = $('img', shots[cur]);
      zi.src = im.currentSrc || im.src; zi.alt = im.alt;
      zc.textContent = $('strong', shots[cur]).textContent + ' · ' + $('.tag', shots[cur]).textContent;
    }
    function open(i, from) { opener = from; show(i); zoom.hidden = false; doc.body.style.overflow = 'hidden'; $('#zoomClose').focus(); }
    function close() { zoom.hidden = true; doc.body.style.overflow = ''; if (opener) opener.focus(); }
    shots.forEach(function (s, i) { $('[data-zoom]', s).addEventListener('click', function () { open(i, this); }); });
    $('#zoomClose').addEventListener('click', close);
    $('#zoomPrev').addEventListener('click', function () { show(cur - 1); });
    $('#zoomNext').addEventListener('click', function () { show(cur + 1); });
    zoom.addEventListener('click', function (e) { if (e.target === zoom) close(); });
    doc.addEventListener('keydown', function (e) {
      if (zoom.hidden) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'Tab') { var f = $$('button', zoom), a = doc.activeElement, i = f.indexOf(a); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }

  /* ------------------------------------------------- mapa
     Dentro de um visualizador que bloqueia iframes externos (prévia), fica a
     placa ilustrada. No site hospedado, o mapa do Google entra no lugar. */
  function map() {
    var m = $('#map'); if (!m) return;
    var framed = true; try { framed = window.self !== window.top; } catch (e) { }
    if (framed || !KC.endereco.mapaEmbed) return;
    var f = doc.createElement('iframe');
    f.loading = 'lazy'; f.title = 'Mapa: ' + KC.endereco.linha1; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = KC.endereco.mapaEmbed; f.tabIndex = -1;
    f.addEventListener('load', function () { m.classList.add('has-embed'); });
    m.appendChild(f);
  }

  /* ------------------------------------------------- início */
  fitNameWatch();
  bindData(); status(); setInterval(status, 60000);
  nav(); reveals(); gallery(); map();
  var p = intro();
  scrollFx(); pointerFx(); dust();
  if (p && p.catch) p.catch(function () { root.classList.remove('intro'); });
})();
