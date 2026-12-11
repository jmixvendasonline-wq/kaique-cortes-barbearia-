/* ==========================================================================
   KAIQUE CORTES — pedido de horário em etapas
   Modalidade A: o site monta o pedido e abre o WhatsApp com a mensagem pronta.
   Nada aqui consulta ou reserva vagas: os horários exibidos são o expediente
   do dia, e o texto da interface diz isso. A agenda oficial (MinhaAgenda) fica
   como atalho para quem quer ver vagas em tempo real.
   ========================================================================== */
(function () {
  'use strict';
  var KC = window.KC, U = window.KCUtil, doc = document;
  if (!KC || !U || !doc.getElementById('wiz')) return;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var KEY = 'kc-pedido-v1';
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS_ABREV = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  var st = { step: 0, max: 0, svc: [], date: '', time: '', nome: '', fone: '', obs: '' };
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && saved.svc) { ['svc', 'date', 'time', 'nome', 'fone', 'obs'].forEach(function (k) { if (saved[k] != null) st[k] = saved[k]; }); }
  } catch (e) { }
  st.svc = st.svc.filter(function (id) { return !!U.servico(id); });
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }

  /* ------------------------------------------------------------ datas */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function hoje() { var n = U.agora(); return { iso: iso(n.y, n.m, n.d), date: new Date(n.y, n.m - 1, n.d), min: n.min }; }
  function limite() { var d = hoje().date; d.setDate(d.getDate() + KC.agenda.diasAdiante); return d; }
  function dataLonga(s) { var d = parse(s); return U.dias[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + (d.getFullYear() !== hoje().date.getFullYear() ? ' de ' + d.getFullYear() : ''); }
  function dataCurta(s) { var d = parse(s); return DIAS_ABREV[d.getDay()] + ', ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }

  /* ------------------------------------------------------------ cálculo */
  function escolhidos() { return KC.servicos.filter(function (s) { return st.svc.indexOf(s.id) >= 0; }); }   /* na ordem da tabela */
  function totalMin() { return escolhidos().reduce(function (a, s) { return a + s.min; }, 0); }
  function totalPreco() { return escolhidos().reduce(function (a, s) { return a + s.preco; }, 0); }
  function temAPartir() { return escolhidos().some(function (s) { return s.aPartirDe; }); }
  /* horários de início que cabem no expediente do dia para a duração escolhida */
  function horarios(dateIso) {
    if (!dateIso) return [];
    var d = parse(dateIso), turnos = KC.expediente[d.getDay()] || [], dur = totalMin() || KC.agenda.intervaloMin, h = hoje(), out = [];
    var minimo = dateIso === h.iso ? h.min + KC.agenda.antecedenciaMin : -1;
    turnos.forEach(function (t) {
      for (var m = U.toMin(t[0]); m + dur <= U.toMin(t[1]); m += KC.agenda.intervaloMin) if (m >= minimo) out.push(m);
    });
    return out;
  }
  function diaLivre(d) {
    var h = hoje();
    if (d < h.date || d > limite()) return false;
    if (!(KC.expediente[d.getDay()] || []).length) return false;
    var s = iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return s !== h.iso || horarios(s).length > 0;
  }

  /* ------------------------------------------------------------ etapa 1: serviços */
  var pick = $('#svcPick');
  var abertos = {};
  function precoHtml(s) { return (s.aPartirDe ? '<small>a partir de</small>' : '') + U.preco(s.preco); }
  function marcado(id) { return st.svc.indexOf(id) >= 0; }
  function renderServicos() {
    var feat = KC.servicos.filter(function (s) { return s.destaque; }), resto = KC.servicos.filter(function (s) { return !s.destaque; }), grupos = [];
    resto.forEach(function (s) { if (grupos.indexOf(s.grupo) < 0) grupos.push(s.grupo); });
    var largo = window.matchMedia('(min-width: 761px)').matches;
    pick.innerHTML = '<div class="feat">' + feat.map(function (s) {
      return '<button class="pick pick--feat" type="button" data-id="' + s.id + '" aria-pressed="' + marcado(s.id) + '">' +
        '<span class="pick__img"><img src="' + s.foto + '" alt="" loading="lazy" width="1100" height="1375"><span class="pick__box" aria-hidden="true"></span></span>' +
        '<span class="pick__name">' + s.nome + '<small>' + U.dur(s.min) + '</small></span>' +
        '<span class="pick__price">' + precoHtml(s) + '</span></button>';
    }).join('') + '</div>' + grupos.map(function (g) {
      var itens = resto.filter(function (s) { return s.grupo === g; });
      var aberto = abertos[g] != null ? abertos[g] : (largo || itens.some(function (s) { return marcado(s.id); }));
      return '<details class="grp" data-grupo="' + g + '"' + (aberto ? ' open' : '') + '><summary><span>' + g + '</span><em>' + itens.length + ' serviços</em></summary>' + itens.map(function (s) {
        return '<button class="pick" type="button" data-id="' + s.id + '" aria-pressed="' + marcado(s.id) + '">' +
          '<span class="pick__box" aria-hidden="true"></span>' +
          '<span class="pick__name">' + s.nome + '<small>' + U.dur(s.min) + '</small></span>' +
          '<span class="pick__price">' + precoHtml(s) + '</span></button>';
      }).join('') + '</details>';
    }).join('');
    Array.prototype.forEach.call(pick.querySelectorAll('details'), function (d) { d.addEventListener('toggle', function () { abertos[d.getAttribute('data-grupo')] = d.open; }); });
  }
  pick.addEventListener('click', function (e) {
    var b = e.target.closest('.pick'); if (!b) return;
    var id = b.getAttribute('data-id'), i = st.svc.indexOf(id);
    if (i >= 0) st.svc.splice(i, 1); else {
      /* o combo já inclui corte e barba: evita somar em dobro */
      if (id === 'combo') st.svc = st.svc.filter(function (x) { return x !== 'corte' && x !== 'barba'; });
      if (id === 'corte' || id === 'barba') st.svc = st.svc.filter(function (x) { return x !== 'combo'; });
      st.svc.push(id);
    }
    $$('.pick', pick).forEach(function (p) { p.setAttribute('aria-pressed', String(st.svc.indexOf(p.getAttribute('data-id')) >= 0)); });
    revalidar(); erro(''); sync();
  });
  /* se a duração mudou e o horário escolhido não cabe mais, limpa o horário */
  function revalidar() {
    if (st.date && !diaLivre(parse(st.date))) { st.date = ''; st.time = ''; }
    if (st.time && horarios(st.date).indexOf(U.toMin(st.time)) < 0) st.time = '';
  }

  /* ------------------------------------------------------------ etapa 2: calendário */
  var view = (function () { var b = st.date ? parse(st.date) : hoje().date; return { y: b.getFullYear(), m: b.getMonth() }; })();
  var calGrid = $('#calGrid'), calMonth = $('#calMonth'), calPrev = $('#calPrev'), calNext = $('#calNext');
  function renderCal() {
    var h = hoje(), lim = limite(), first = new Date(view.y, view.m, 1), n = new Date(view.y, view.m + 1, 0).getDate(), html = '', i;
    calMonth.textContent = MESES[view.m] + ' de ' + view.y;
    for (i = 0; i < first.getDay(); i++) html += '<span class="day day--blank"></span>';
    for (i = 1; i <= n; i++) {
      var d = new Date(view.y, view.m, i), s = iso(view.y, view.m + 1, i), ok = diaLivre(d);
      html += '<button class="day' + (s === h.iso ? ' is-today' : '') + '" type="button" data-date="' + s + '" aria-pressed="' + (s === st.date) + '"' + (ok ? '' : ' disabled') +
        ' aria-label="' + dataLonga(s) + (ok ? '' : ', indisponível') + '">' + i + '</button>';
    }
    calGrid.innerHTML = html;
    calPrev.disabled = view.y === h.date.getFullYear() && view.m === h.date.getMonth();
    calNext.disabled = view.y === lim.getFullYear() && view.m === lim.getMonth();
  }
  var quick = $('#quickDays');
  function renderQuick() {
    var h = hoje(), d = new Date(h.date), out = [], n = 0;
    while (out.length < 8 && n < 40) { if (diaLivre(d)) out.push(new Date(d)); d.setDate(d.getDate() + 1); n++; }
    quick.innerHTML = out.map(function (x) {
      var sIso = iso(x.getFullYear(), x.getMonth() + 1, x.getDate()), dif = Math.round((x - h.date) / 864e5);
      return '<button class="qd" type="button" data-date="' + sIso + '" aria-pressed="' + (sIso === st.date) + '" aria-label="' + dataLonga(sIso) + '">' +
        '<small>' + (dif === 0 ? 'hoje' : dif === 1 ? 'amanhã' : DIAS_ABREV[x.getDay()]) + '</small><strong>' + x.getDate() + '</strong><em>' + MESES[x.getMonth()].slice(0, 3) + '</em></button>';
    }).join('');
  }
  function escolherDia(sIso) {
    st.date = sIso;
    var d = parse(sIso); view.y = d.getFullYear(); view.m = d.getMonth();
    if (st.time && horarios(st.date).indexOf(U.toMin(st.time)) < 0) st.time = '';
    renderCal(); renderQuick(); erro(''); sync();
  }
  quick.addEventListener('click', function (e) { var b = e.target.closest('.qd'); if (b) escolherDia(b.getAttribute('data-date')); });
  calPrev.addEventListener('click', function () { view.m--; if (view.m < 0) { view.m = 11; view.y--; } renderCal(); });
  calNext.addEventListener('click', function () { view.m++; if (view.m > 11) { view.m = 0; view.y++; } renderCal(); });
  calGrid.addEventListener('click', function (e) {
    var b = e.target.closest('.day[data-date]'); if (!b || b.disabled) return;
    escolherDia(b.getAttribute('data-date'));
  });

  /* ------------------------------------------------------------ etapa 3: horários */
  var slots = $('#slots');
  function renderSlots() {
    var hs = horarios(st.date);
    if (!hs.length) {
      slots.innerHTML = '<p class="slots__empty">' + (st.date ? 'Os serviços escolhidos (' + U.dur(totalMin()) + ') não cabem em um turno desse dia. Escolha outro dia ou combine direto com o Kaique pelo WhatsApp.' : 'Escolha um dia primeiro.') + '</p>';
      return;
    }
    var faixas = [['Manhã', 0, 720], ['Tarde', 720, 1080], ['Noite', 1080, 1440]];
    slots.innerHTML = faixas.map(function (f) {
      var l = hs.filter(function (m) { return m >= f[1] && m < f[2]; }); if (!l.length) return '';
      return '<h4>' + f[0] + '</h4><div class="slots__grid">' + l.map(function (m) {
        var t = U.fromMin(m); return '<button class="slot" type="button" data-time="' + t + '" aria-pressed="' + (t === st.time) + '">' + t + '</button>';
      }).join('') + '</div>';
    }).join('');
  }
  slots.addEventListener('click', function (e) {
    var b = e.target.closest('.slot'); if (!b) return;
    st.time = b.getAttribute('data-time');
    $$('.slot', slots).forEach(function (s) { s.setAttribute('aria-pressed', String(s === b)); });
    erro(''); sync();
  });

  /* ------------------------------------------------------------ etapa 4: dados */
  var fNome = $('#fNome'), fFone = $('#fFone'), fObs = $('#fObs');
  fNome.value = st.nome; fFone.value = st.fone; fObs.value = st.obs;
  function mascara(v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  fNome.addEventListener('input', function () { st.nome = fNome.value; campo(fNome, true); erro(''); save(); });
  fFone.addEventListener('input', function () { fFone.value = mascara(fFone.value); st.fone = fFone.value; campo(fFone, true); erro(''); save(); });
  fObs.addEventListener('input', function () { st.obs = fObs.value; save(); });
  function campo(input, ok) { input.closest('.field').classList.toggle('is-bad', !ok); $('#' + input.id + 'Err').hidden = ok; input.setAttribute('aria-invalid', String(!ok)); }
  function validarDados() {
    var okN = st.nome.trim().length >= 2, dg = st.fone.replace(/\D/g, ''), okF = dg.length === 10 || dg.length === 11;
    campo(fNome, okN); campo(fFone, okF);
    if (!okN) fNome.focus(); else if (!okF) fFone.focus();
    return okN && okF;
  }

  /* ------------------------------------------------------------ etapa 5: revisão e envio */
  var review = $('#review'), sendWa = $('#sendWa'), sendState = $('#sendState');
  function nomesServicos() { return escolhidos().map(function (s) { return s.nome; }).join(' + '); }
  function valorTxt() { return (temAPartir() ? 'a partir de ' : '') + U.preco(totalPreco()); }
  function mensagem() {
    var l = ['Olá, Kaique! Quero pedir um horário pelo site.', '',
      '*Serviço:* ' + nomesServicos() + ' (' + U.dur(totalMin()) + ' · ' + valorTxt() + ')',
      '*Data:* ' + dataLonga(st.date),
      '*Horário de preferência:* ' + st.time,
      '*Nome:* ' + st.nome.trim(),
      '*WhatsApp:* ' + st.fone];
    if (st.obs.trim()) l.push('*Observação:* ' + st.obs.trim());
    l.push('', 'Fico no aguardo da sua confirmação.');
    return l.join('\n');
  }
  function renderReview() {
    var rows = [['Serviço', nomesServicos() + ' · ' + U.dur(totalMin()), 0], ['Data', dataLonga(st.date), 1], ['Horário', st.time + ' (preferência)', 2],
      ['Contato', st.nome.trim() + ' · ' + st.fone, 3], ['Valor', valorTxt() + ', pago na barbearia', -1]];
    if (st.obs.trim()) rows.splice(4, 0, ['Observação', st.obs.trim(), 3]);
    review.innerHTML = rows.map(function (r) {
      return '<div><dt>' + r[0] + '</dt><dd></dd>' + (r[2] >= 0 ? '<button type="button" data-go="' + r[2] + '">Alterar</button>' : '<span></span>') + '</div>';
    }).join('');
    $$('dd', review).forEach(function (dd, i) { dd.textContent = rows[i][1]; });   /* texto do visitante entra como texto, nunca como HTML */
    sendWa.href = 'https://wa.me/' + KC.contato.whatsapp + '?text=' + encodeURIComponent(mensagem());
    $('span', sendWa).textContent = 'Enviar pedido pelo WhatsApp';
    sendState.hidden = true;
  }
  review.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(+b.getAttribute('data-go')); });
  sendWa.addEventListener('click', function () {
    var label = $('span', sendWa);
    label.textContent = 'Abrindo o WhatsApp…';
    sendWa.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      label.textContent = 'Abrir o WhatsApp de novo'; sendWa.removeAttribute('aria-busy');
      sendState.hidden = false;
      sendState.textContent = 'O WhatsApp abriu com a mensagem pronta. Envie por lá: o horário só vale depois da resposta do Kaique. Se o WhatsApp não abriu, chame no ' + KC.contato.whatsappExibicao + '.';
    }, 1200);
  });

  /* ------------------------------------------------------------ navegação entre etapas */
  var ETAPAS = ['Serviço', 'Data', 'Horário', 'Seus dados', 'Revisão'];
  var panes = $$('.pane'), stepsLi = $$('#wizSteps li'), bar = $('#wizBar'), back = $('#wizBack'), next = $('#wizNext'), err = $('#wizErr');
  function erro(msg) { err.hidden = !msg; err.textContent = msg || ''; }
  function valido(step) {
    if (step === 0 && !st.svc.length) return erro('Escolha pelo menos um serviço para continuar.'), false;
    if (step === 1 && !st.date) return erro('Escolha um dia para continuar.'), false;
    if (step === 2 && !st.time) return erro('Escolha um horário de preferência para continuar.'), false;
    if (step === 3 && !validarDados()) return erro('Confira os campos marcados.'), false;
    return erro(''), true;
  }
  function go(i, silent) {
    i = Math.max(0, Math.min(4, i));
    st.step = i; st.max = Math.max(st.max, i);
    if (i === 1) { renderCal(); renderQuick(); } if (i === 2) renderSlots(); if (i === 4) renderReview();
    panes.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('is-on', k === i); });
    stepsLi.forEach(function (li, k) {
      li.classList.toggle('is-now', k === i); li.classList.toggle('is-done', k < i);
      var b = $('button', li); b.disabled = k > st.max; if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    bar.style.width = ((i + 1) / 5 * 100) + '%';
    $('#wizNow').textContent = 'Etapa ' + (i + 1) + ' de 5 · ' + ETAPAS[i];
    $('#wizNav').classList.toggle('is-last', i === 4);
    back.hidden = i === 0; next.hidden = i === 4;
    $('span', next).textContent = i === 3 ? 'Revisar pedido' : 'Continuar';
    erro('');
    if (!silent) { var t = $('.pane__title', panes[i]); if (t) t.focus({ preventScroll: true }); var w = $('#wiz').getBoundingClientRect(); if (w.top < 60 || w.top > window.innerHeight * 0.6) window.scrollBy({ top: w.top - 84, behavior: 'smooth' }); }
    sync();
  }
  next.addEventListener('click', function () { if (valido(st.step)) go(st.step + 1); });
  back.addEventListener('click', function () { go(st.step - 1); });
  $('#wizSteps').addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]'); if (!b || b.disabled) return;
    var alvo = +b.getAttribute('data-go');
    if (alvo > st.step) { for (var k = st.step; k < alvo; k++) if (!valido(k)) { go(k); valido(k); return; } }
    go(alvo);
  });

  /* ------------------------------------------------------------ comanda (resumo) */
  function sync() {
    var e = escolhidos();
    $('#tSvc').textContent = e.length ? nomesServicos() : 'a escolher';
    $('#tData').textContent = st.date ? dataCurta(st.date) : 'a escolher';
    $('#tHora').textContent = st.time || 'a escolher';
    $('#tMin').textContent = e.length ? U.dur(totalMin()) : '—';
    $('#tTotal').textContent = e.length ? valorTxt() : '—';
    var partes = [];
    if (e.length) partes.push(e.length === 1 ? e[0].nome : e.length + ' serviços');
    if (st.date) partes.push(dataCurta(st.date));
    if (st.time) partes.push(st.time);
    $('#navSum').textContent = partes.length ? partes.join(' · ') : 'Nenhum serviço escolhido';
    $('#navTot').textContent = e.length ? valorTxt() + ' · ' + U.dur(totalMin()) : 'Escolha para ver o valor';
    save();
  }

  /* ------------------------------------------------------------ atalhos "Agendar corte" espalhados pela página */
  doc.addEventListener('kc:book', function (ev) {
    var id = ev.detail; if (!U.servico(id)) return;
    if (id === 'combo') st.svc = st.svc.filter(function (x) { return x !== 'corte' && x !== 'barba'; });
    if (id === 'corte' || id === 'barba') st.svc = st.svc.filter(function (x) { return x !== 'combo'; });
    if (st.svc.indexOf(id) < 0) st.svc.push(id);
    renderServicos(); revalidar(); go(1, true);
  });

  /* ------------------------------------------------------------ início */
  revalidar(); renderServicos(); renderCal(); renderQuick(); go(0, true);
})();
