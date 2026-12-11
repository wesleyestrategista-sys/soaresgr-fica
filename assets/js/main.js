(function () {
  'use strict';
  var WA = '5547999620149';

  // cabeçalho com sombra ao rolar
  var top = document.querySelector('.top');
  var onScroll = function () { top.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // menu mobile
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu');
  var setMenu = function (open) {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  // formulário de orçamento: monta a mensagem e abre o WhatsApp (sem backend, nenhum dado é gravado)
  var form = document.getElementById('orcamento');
  if (!form) return;

  var sent = document.getElementById('form-sent');
  var sentLink = document.getElementById('form-link');
  var clean = function (v, max) { return String(v || '').replace(/\s+/g, ' ').trim().slice(0, max); };
  var setErr = function (name, msg) {
    var f = form.querySelector('[data-f="' + name + '"]');
    f.classList.toggle('bad', !!msg);
    f.querySelector('.err').textContent = msg || '';
    var input = f.querySelector('input,select,textarea');
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };

  // máscara do WhatsApp: (47) 99999-9999
  var digits = function (v) { return String(v || '').replace(/\D/g, ''); };
  var fmtPhone = function (v) {
    var d = digits(v);
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  };
  form.whatsapp.addEventListener('input', function () { form.whatsapp.value = fmtPhone(form.whatsapp.value); });

  // todo botão de orçamento abre o pop-up (o WhatsApp só abre depois de tudo preenchido)
  var dlg = document.getElementById('orc-dialog');
  var lastBtn = null;
  var openForm = function (prod) {
    if (prod) {
      var sel = form.produto;
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === prod || sel.options[i].text === prod) { sel.selectedIndex = i; break; }
      }
      setErr('produto', '');
    }
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    document.body.classList.add('modal-open');
    var first = !form.nome.value ? form.nome : !form.whatsapp.value ? form.whatsapp : !form.produto.value ? form.produto : !form.quantidade.value ? form.quantidade : form.detalhes;
    first.focus();
  };
  var closeForm = function () {
    if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
  };
  dlg.addEventListener('close', function () {
    document.body.classList.remove('modal-open');
    if (lastBtn) lastBtn.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeForm(); });
  dlg.querySelector('.modal-x').addEventListener('click', closeForm);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-orc]');
    if (!a) return;
    e.preventDefault();
    lastBtn = a;
    openForm(a.getAttribute('data-produto'));
  });
  if (location.hash === '#orcamento') openForm();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.empresa_site.value) return; // honeypot
    var nome = clean(form.nome.value, 80);
    var fone = fmtPhone(form.whatsapp.value);
    var foneOk = /^\(\d{2}\) \d{4,5}-\d{4}$/.test(fone);
    var produto = clean(form.produto.value, 80);
    var qtd = clean(form.quantidade.value, 40);
    var det = clean(form.detalhes.value, 600);
    setErr('nome', nome ? '' : 'Informe seu nome.');
    setErr('whats', foneOk ? '' : (digits(fone) ? 'Confira o número com DDD.' : 'Informe seu WhatsApp com DDD.'));
    setErr('produto', produto ? '' : 'Escolha o produto.');
    setErr('qtd', qtd ? '' : 'Informe a quantidade.');
    setErr('det', det.length >= 3 ? '' : 'Conte um pouco sobre o material: tamanho, papel, cores ou prazo.');
    sent.classList.remove('show');
    if (!nome) { form.nome.focus(); return; }
    if (!foneOk) { form.whatsapp.focus(); return; }
    if (!produto) { form.produto.focus(); return; }
    if (!qtd) { form.quantidade.focus(); return; }
    if (det.length < 3) { form.detalhes.focus(); return; }

    form.whatsapp.value = fone;
    var msg = 'Olá, Soares Gráfica! Sou ' + nome + ' e quero um orçamento de ' + produto.toLowerCase() + '.';
    msg += '\nMeu WhatsApp: ' + fone + '.';
    msg += '\nQuantidade: ' + qtd + '.';
    msg += '\nDetalhes: ' + det;
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);

    sentLink.href = url;
    sent.classList.add('show');
    var w = null;
    try { w = window.open(url, '_blank', 'noopener'); } catch (err) { w = null; }
    sentLink.focus();
  });
})();
