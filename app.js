(() => {
  'use strict';

  // ---------- Estado ----------
  const state = {
    tierId: 'tier2',
    extrasIds: [],
    cliente: '',
    empresa: '',
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Fecha + ticker + año ----------
  const hoy = new Date();
  const fechaLarga = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }).format(hoy);
  const fechaCorta = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(hoy);
  $('#hoy').textContent = fechaCorta;
  $('#hoy').setAttribute('datetime', hoy.toISOString().slice(0, 10));
  $('#year').textContent = hoy.getFullYear();

  const tickerPhrases = ['Cotización', 'Chatbots con IA', 'Implementación', fechaLarga, 'USD', 'Mantenimiento 10%', 'IVA 16%', 'Anticipo 50/50'];
  const track = $('#ticker-track');
  const buildTicker = () => {
    const group = tickerPhrases.map(p => `<span>${p}<span class="dot"> · </span></span>`).join('');
    track.innerHTML = group + group;
  };
  buildTicker();

  // ---------- Segmented control (volumen) ----------
  const volumenEl = $('#volumen');
  PRECIOS_BASE.forEach(tier => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'radio';
    btn.dataset.tier = tier.id;
    btn.setAttribute('aria-checked', String(tier.id === state.tierId));
    btn.innerHTML = `
      <span class="seg-range">${tier.rango}</span>
      <span class="seg-price">${formatUSD(tier.precio).replace(' USD', '')}</span>
    `;
    btn.addEventListener('click', () => selectTier(tier.id));
    volumenEl.appendChild(btn);
  });

  function selectTier(id) {
    state.tierId = id;
    $$('#volumen button').forEach(b => {
      b.setAttribute('aria-checked', String(b.dataset.tier === id));
    });
    render();
  }

  // ---------- Tarjetas de extras ----------
  const extrasEl = $('#extras');
  EXTRAS.forEach(extra => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'extra';
    card.dataset.id = extra.id;
    card.setAttribute('aria-pressed', 'false');
    card.innerHTML = `
      <div>
        <div class="extra__title">
          <span class="extra__check" aria-hidden="true"></span>
          ${extra.label}
        </div>
        <div class="extra__desc">${extra.desc}</div>
        <span class="extra__type">${extra.tipo === 'unico' ? 'Pago único' : 'Recurrente · mensual'}</span>
      </div>
      <div class="extra__price">${extra.tipo === 'unico' ? '+ ' + formatUSD(extra.costo).replace(' USD', '') : '+ ' + formatUSD(extra.costo).replace(' USD', '') + '/mes'}</div>
    `;
    card.addEventListener('click', () => toggleExtra(extra.id));
    extrasEl.appendChild(card);
  });

  function toggleExtra(id) {
    const i = state.extrasIds.indexOf(id);
    if (i >= 0) state.extrasIds.splice(i, 1);
    else state.extrasIds.push(id);
    $$('#extras .extra').forEach(el => {
      el.setAttribute('aria-pressed', String(state.extrasIds.includes(el.dataset.id)));
    });
    render();
  }

  // ---------- Inputs de cliente ----------
  $('#cliente').addEventListener('input', e => { state.cliente = e.target.value.trim(); renderMeta(); });
  $('#empresa').addEventListener('input', e => { state.empresa = e.target.value.trim(); renderMeta(); });

  // ---------- Counter animado de montos ----------
  const tweenMap = new WeakMap();
  function animateNumber(el, to) {
    if (prefersReducedMotion) {
      el.textContent = formatUSD(to);
      return;
    }
    const prev = tweenMap.get(el);
    if (prev) cancelAnimationFrame(prev.raf);
    const from = parseFloat((el.dataset.value ?? '0'));
    const duration = 380;
    const start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);

    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (to - from) * ease(t);
      el.textContent = formatUSD(v);
      if (t < 1) {
        const raf = requestAnimationFrame(step);
        tweenMap.set(el, { raf });
      } else {
        el.dataset.value = String(to);
        tweenMap.delete(el);
      }
    };
    const raf = requestAnimationFrame(step);
    tweenMap.set(el, { raf });
  }

  // ---------- Render principal ----------
  function render() {
    const q = calcularCotizacion({ tierId: state.tierId, extrasIds: state.extrasIds });

    // Tabla desglose
    const body = $('#desglose-body');
    const rows = [];
    rows.push(`<tr><td>Implementación base — ${q.tier.label}</td><td class="num">${formatUSD(q.precio_base)}</td><td class="tipo">Único</td></tr>`);
    q.unicos.forEach(e => {
      rows.push(`<tr><td>${e.label}</td><td class="num">${formatUSD(e.costo)}</td><td class="tipo">Único</td></tr>`);
    });
    if (q.aplica_descuento) {
      rows.push(`<tr><td>Descuento por 3+ extras (10%)</td><td class="num" style="color: var(--accent)">− ${formatUSD(q.descuento_extras)}</td><td class="tipo">Único</td></tr>`);
    }
    rows.push(`<tr><td>Mantenimiento base (10% del precio base)</td><td class="num">${formatUSD(q.precio_base * 0.10)}</td><td class="tipo">Mensual</td></tr>`);
    q.recurrentes.forEach(e => {
      rows.push(`<tr><td>${e.label}</td><td class="num">${formatUSD(e.costo)}</td><td class="tipo">Mensual</td></tr>`);
    });
    body.innerHTML = rows.join('');

    // Resumen implementación
    animateNumber($('#t-base'), q.precio_base);
    animateNumber($('#t-extras-bruto'), q.subtotal_extras_unicos_bruto);
    const rowDesc = $('#row-descuento');
    rowDesc.hidden = !q.aplica_descuento;
    if (q.aplica_descuento) animateNumber($('#t-descuento'), -q.descuento_extras);
    animateNumber($('#t-subtotal-impl'), q.subtotal_implementacion);
    animateNumber($('#t-iva-impl'), q.iva_implementacion);
    animateNumber($('#t-total-impl'), q.total_implementacion);
    animateNumber($('#t-anticipo'), q.anticipo);
    animateNumber($('#t-entrega'), q.contra_entrega);

    // Resumen mantenimiento
    animateNumber($('#t-mant-base'), q.precio_base * 0.10);
    $('#row-247').hidden = !q.recurrentes.find(e => e.id === 'soporte247');
    animateNumber($('#t-subtotal-mant'), q.subtotal_mantenimiento);
    animateNumber($('#t-iva-mant'), q.iva_mantenimiento);
    animateNumber($('#t-total-mant'), q.total_mantenimiento_mensual);

    // Sello descuento
    $('#descuento-stamp').classList.toggle('is-visible', q.aplica_descuento);

    // Contador
    $('#extras-counter').textContent = `${state.extrasIds.length} / ${EXTRAS.length} seleccionados`;

    // Meta volumen
    $('#meta-volumen').textContent = q.tier.label;

    renderMeta();
  }

  function renderMeta() {
    $('#meta-cliente').textContent = state.cliente || '—';
    $('#meta-empresa').textContent = state.empresa || '—';
    $('#meta-fecha').textContent = fechaLarga;
    const seed = (state.empresa || state.cliente || 'CHAT').slice(0, 3).toUpperCase().padEnd(3, 'X');
    const num = String(Math.abs(hash(state.cliente + state.empresa + state.tierId)) % 9000 + 1000);
    $('#quote-id').textContent = `#${seed}-${num}`;
  }

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return h || 7777;
  }

  // ---------- Cursor flotante sobre extras ----------
  const cursorTag = $('#cursor-tag');
  let cursorOver = null;
  document.addEventListener('mousemove', e => {
    if (!cursorOver) return;
    cursorTag.style.left = e.clientX + 'px';
    cursorTag.style.top = e.clientY + 'px';
  });
  extrasEl.addEventListener('mouseover', e => {
    const card = e.target.closest('.extra');
    if (!card) return;
    cursorOver = card;
    const active = card.getAttribute('aria-pressed') === 'true';
    cursorTag.textContent = active ? '− Quitar' : '+ Agregar';
    cursorTag.classList.add('is-visible');
  });
  extrasEl.addEventListener('mouseout', e => {
    if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.extra')) {
      cursorOver = null;
      cursorTag.classList.remove('is-visible');
    }
  });

  // ---------- Imprimir ----------
  $('#btn-print').addEventListener('click', () => window.print());

  // ---------- Primer render ----------
  render();
})();
