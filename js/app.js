(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOISE = '0A1I+<>{}[]';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  $('#year').textContent = new Date().getFullYear();

  /* ───────────── nav ───────────── */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ───────────── headline & offer tag: text set in shaded cells ───────────── */
  function initCells(el, autoScramble) {
    const text = el.textContent;
    el.textContent = '';
    let i = 0;
    text.split(' ').forEach((word, w, words) => {
      const group = document.createElement('span');
      group.className = 'cell-word';
      group.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const s = document.createElement('span');
        s.className = 'cell';
        s.dataset.ch = ch;
        s.textContent = ch;
        s.style.setProperty('--i', i);
        s.style.setProperty('--shade', Glyph.SHADES[1 + Math.floor(Glyph.hash(i, 3) * 4)]);
        group.appendChild(s);
        i++;
      }
      el.appendChild(group);
      if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
    });

    const scramble = (cell, duration) => {
      if (REDUCED) return;
      const end = performance.now() + duration;
      const tick = () => {
        if (performance.now() >= end) { cell.textContent = cell.dataset.ch; return; }
        cell.textContent = NOISE[Math.floor(Math.random() * NOISE.length)];
        setTimeout(tick, 55);
      };
      tick();
    };
    const runScramble = () => {
      $$('.cell', el).forEach((cell, n) => scramble(cell, 450 + n * 70));
    };
    $$('.cell', el).forEach((cell) => {
      cell.addEventListener('pointerenter', () => scramble(cell, 260));
    });
    if (autoScramble) runScramble();
    return runScramble;
  }

  $$('[data-cells]').forEach((el) => initCells(el, true));

  /* ───────────── scroll reveal ───────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach((el) => {
    // stagger siblings that reveal together (cards, stats, steps)
    const sibs = $$(':scope > [data-reveal]', el.parentElement);
    el.style.setProperty('--d', `${Math.max(0, sibs.indexOf(el)) * 80}ms`);
    io.observe(el);
  });

  /* ───────────── order form ───────────── */
  const form = $('#order-form');
  const desc = $('#f-desc');
  const count = $('#desc-count');
  const preview = $('#json-preview');
  const progress = $('#preview-progress');
  const formProgress = $('#form-progress');
  const formErr = $('#form-err');
  const submitBtn = $('#submit-btn');
  const termBody = $('.term-body');
  const done = $('#term-done');
  const log = $('#term-log');
  const doneCard = $('#done-card');

  const PLACEHOLDERS = {
    app: 'e.g. A food ordering app for my restaurant. Customers order and pay online, I get a notification, and there is a simple admin panel to update the menu and prices.',
    website: 'e.g. A 5-page website for my coaching institute with course details, a photo gallery and an enquiry form that sends leads to WhatsApp.',
    ppt: 'e.g. A 12-slide investor pitch deck for my skincare brand. The content is in a Google Doc. I need it to look premium and minimal.',
    excel: 'e.g. A sales tracker for 3 shops with daily entries, monthly totals per shop and a dashboard with charts.',
    other: 'e.g. Tell us what you have in mind. If it involves software or slides, we can probably help.',
    none: "Tell us what it should do, who it's for, and anything you already have."
  };
  const REQUIRED_PHONE = ['whatsapp', 'call'];

  const clean = (v) => (v || '').trim() || null;

  function buildOrder() {
    const fd = new FormData(form);
    return {
      types: fd.getAll('types'),
      description: (fd.get('description') || '').trim(),
      budget: fd.get('budget') || null,
      timeline: fd.get('timeline') || null,
      name: (fd.get('name') || '').trim(),
      email: (fd.get('email') || '').trim(),
      phone: clean(fd.get('phone')),
      company: clean(fd.get('company')),
      contactVia: fd.get('contactVia') || 'email',
      links: clean(fd.get('links'))
    };
  }

  function validate(o) {
    const errs = {};
    if (!o.types.length) errs.types = '✗ choose at least one';
    if (o.description.length < 20) errs.description = `✗ a little more detail, please (${o.description.length}/20 characters minimum)`;
    if (!o.name) errs.name = '✗ required';
    if (!o.email) errs.email = '✗ required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) errs.email = "✗ that email doesn't look right";
    if (o.phone && o.phone.replace(/\D/g, '').length < 8) errs.phone = "✗ that number doesn't look right";
    else if (!o.phone && REQUIRED_PHONE.includes(o.contactVia)) errs.phone = `✗ we need your number for ${o.contactVia === 'call' ? 'a call' : 'WhatsApp'}`;
    return errs;
  }

  function showErrors(errs) {
    $$('[data-field]', form).forEach((f) => {
      const msg = errs[f.dataset.field] || '';
      f.classList.toggle('has-err', !!msg);
      const p = $(':scope > .err', f);
      if (p) p.textContent = msg;
    });
  }

  function clearError(field) {
    const f = $(`[data-field="${field}"]`, form);
    if (!f || !f.classList.contains('has-err')) return;
    f.classList.remove('has-err');
    $(':scope > .err', f).textContent = '';
  }

  function highlight(json) {
    const esc = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g, (m, str, colon, lit) => {
      if (str) return colon ? `<span class="j-key">${str}</span>${colon}` : `<span class="j-str">${str}</span>`;
      if (lit) return `<span class="j-lit">${m}</span>`;
      return `<span class="j-num">${m}</span>`;
    });
  }

  const budgetField = $('[data-field="budget"]', form);
  const hasFreeOffer = !!(budgetField && budgetField.hasAttribute('data-free-offer'));
  const budgetInputs = hasFreeOffer ? $$('input[name="budget"]', budgetField) : [];
  const budgetChips = hasFreeOffer ? $$('.budget-options .chip', budgetField) : [];
  const budgetBadge = hasFreeOffer ? $('.budget-badge', budgetField) : null;
  const offerCells = hasFreeOffer ? $('[data-offer-cells]', budgetField) : null;
  const scrambleOffer = offerCells ? initCells(offerCells, false) : null;
  let budgetPreviewText = hasFreeOffer && REDUCED ? '₹0 (free offer)' : null;

  function lockBudgetInputs() {
    budgetInputs.forEach((inp) => {
      inp.disabled = true;
      inp.checked = false;
    });
  }

  function scrambleText(el, duration) {
    const orig = el.dataset.orig || el.textContent;
    el.dataset.orig = orig;
    if (REDUCED) return;
    const end = performance.now() + duration;
    const tick = () => {
      if (performance.now() >= end) { el.textContent = orig; return; }
      let out = '';
      for (const ch of orig) out += ch === ' ' ? ' ' : NOISE[Math.floor(Math.random() * NOISE.length)];
      el.textContent = out;
      setTimeout(tick, 45);
    };
    tick();
  }

  function update(opts) {
    const o = buildOrder();
    const previewOrder = budgetPreviewText ? Object.assign({}, o, { budget: budgetPreviewText }) : o;
    preview.innerHTML = highlight(JSON.stringify(previewOrder, null, 2));
    if (opts && opts.flashBudget) {
      const budgetKey = $$('.j-key', preview).find((k) => k.textContent === '"budget"');
      const budgetVal = budgetKey && budgetKey.nextElementSibling;
      if (budgetVal) budgetVal.classList.add('j-flash');
    }
    count.textContent = `${desc.value.length} / 4000`;
    desc.placeholder = PLACEHOLDERS[o.types[0] || 'none'];

    const filled = [o.types.length > 0, o.description.length >= 20, !!o.name, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)]
      .filter(Boolean).length;
    progress.textContent = filled === 4 ? 'ready to send' : `${filled} / 4 required fields`;
    progress.parentElement.classList.toggle('ready', filled === 4);
    formProgress.textContent = progress.textContent;
    formProgress.parentElement.classList.toggle('ready', filled === 4);
  }

  if (hasFreeOffer) {
    lockBudgetInputs();
    if (REDUCED || typeof IntersectionObserver === 'undefined') {
      budgetPreviewText = '₹0 (free offer)';
      budgetField.classList.add('is-locked');
    } else {
      budgetField.classList.add('is-anim-pending');
      const stage = $('#budget-stage', budgetField) || budgetField;
      const bio = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        bio.disconnect();
        setTimeout(() => {
          budgetField.classList.add('is-locking');
          if (budgetBadge) budgetBadge.textContent = 'applying free offer…';
          budgetPreviewText = 'checking free offer...';
          update({ flashBudget: true });

          budgetChips.forEach((chip, i) => {
            setTimeout(() => {
              chip.classList.add('is-off');
              const txt = $('.chip-text', chip);
              if (txt) scrambleText(txt, 190);
            }, i * 210);
          });

          setTimeout(() => {
            budgetField.classList.remove('is-anim-pending', 'is-locking');
            budgetField.classList.add('is-locked');
            if (budgetBadge) budgetBadge.textContent = '₹0 · waived';
            budgetPreviewText = '₹0 (free offer)';
            if (scrambleOffer) scrambleOffer();
            update({ flashBudget: true });
          }, 2250);
        }, 450);
      }, { threshold: 0.25, rootMargin: '0px 0px -5% 0px' });
      bio.observe(stage);
    }
  }

  form.addEventListener('input', (e) => {
    const name = e.target.name;
    clearError(name);
    if (name === 'contactVia') clearError('phone');
    formErr.textContent = '';
    update();
  });

  // service cards → preselect the type and jump to the form
  $$('[data-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = $(`input[name="types"][value="${btn.dataset.order}"]`, form);
      box.checked = true;
      clearError('types');
      update();
      const chip = box.closest('.chip');
      chip.classList.remove('flash');
      void chip.offsetWidth;
      chip.classList.add('flash');
      $('#order').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      setTimeout(() => desc.focus({ preventScroll: true }), REDUCED ? 0 : 700);
    });
  });

  // service pages link to /?order=app#order: preselect that type, then tidy the address
  const wanted = new URLSearchParams(location.search).get('order');
  const wantedBox = wanted && $(`input[name="types"][value="${CSS.escape(wanted)}"]`, form);
  if (wantedBox) {
    wantedBox.checked = true;
    history.replaceState(null, '', '/#order');
  }

  async function typeLine(text, cls) {
    const line = document.createElement('span');
    line.className = `log-line ${cls || ''}`;
    log.appendChild(line);
    if (REDUCED) { line.textContent = text; return; }
    for (let i = 1; i <= text.length; i += 2) {
      line.textContent = text.slice(0, i);
      await sleep(8);
    }
    line.textContent = text;
  }

  /* ───────────── send: verify the email with a code, then submit ───────────── */

  const otpForm = $('#otp-form');
  const otpCells = $$('.otp-cell', otpForm);
  const otpErr = $('#otp-err');
  const otpOk = $('#otp-ok');
  const otpSubmit = $('#otp-submit');
  const otpResend = $('#otp-resend');
  const logActions = $('#log-actions');

  const ERRORS = {
    invalid_email: "✗ That email address doesn't look right.",
    too_many_codes: '✗ Too many codes requested for this email. Try again in an hour.',
    mail_failed: "✗ We couldn't send an email to that address. Check it and try again.",
    code_expired: '✗ This code has expired. Request a new one.',
    code_locked: '✗ Too many wrong attempts. Request a new code.',
    too_many_orders: '✗ Too many orders from your network. Please try again later.',
    invalid_order: '✗ Some order details are invalid. Edit your order and try again.',
    network: "✗ Couldn't reach our server. Check your connection and try again."
  };
  const errText = (err) => ERRORS[err.code] || '✗ Something went wrong on our side. Please try again.';

  let pending = null; // order waiting for its email to be verified
  let busy = false;
  let resendTimer = 0;

  const scrollToTerm = () => $('.term').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  const codeValue = () => otpCells.map((c) => c.value).join('');
  const clearCells = () => otpCells.forEach((c) => { c.value = ''; });

  function finishLine(text, cls) {
    const line = log.lastChild;
    line.textContent += text;
    line.classList.remove('pending');
    if (cls) line.classList.add(cls);
  }

  function startResendCountdown(seconds) {
    clearInterval(resendTimer);
    let left = Math.max(0, Math.ceil(seconds || 0));
    const tick = () => {
      otpResend.disabled = left > 0;
      otpResend.textContent = left > 0 ? `Resend code in ${left}s` : 'Resend code';
      if (left-- <= 0) clearInterval(resendTimer);
    };
    tick();
    resendTimer = setInterval(tick, 1000);
  }

  function showOtp(email, resendAfter) {
    $('#otp-email').textContent = email;
    otpErr.textContent = '';
    otpOk.textContent = '';
    clearCells();
    otpForm.hidden = false;
    logActions.hidden = true;
    startResendCountdown(resendAfter);
    setTimeout(() => otpCells[0].focus({ preventScroll: true }), 50);
  }

  function backToForm() {
    clearInterval(resendTimer);
    pending = null;
    done.hidden = true;
    otpForm.hidden = true;
    termBody.classList.remove('is-sending');
    scrollToTerm();
  }
  $$('[data-back]').forEach((b) => b.addEventListener('click', backToForm));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;

    const order = buildOrder();
    const errs = validate(order);
    showErrors(errs);
    const bad = Object.keys(errs);
    if (bad.length) {
      formErr.textContent = `✗ ${bad.length} field${bad.length > 1 ? 's need' : ' needs'} attention`;
      const first = $(`[data-field="${bad[0]}"]`, form);
      first.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      const input = $('input, textarea', first);
      if (input) setTimeout(() => input.focus({ preventScroll: true }), REDUCED ? 0 : 400);
      return;
    }

    busy = true;
    submitBtn.disabled = true;
    pending = order;

    termBody.classList.add('is-sending');
    done.hidden = false;
    doneCard.hidden = true;
    otpForm.hidden = true;
    logActions.hidden = true;
    log.textContent = '';
    scrollToTerm();

    try {
      await typeLine(`$ order verify --email ${order.email}`, 'cmd');
      await typeLine('→ sending a 6-digit code ........ ', 'pending');
      try {
        const res = await OrderApi.sendOtp(order.email, order.name);
        finishLine('ok');
        showOtp(order.email, res.resend_after);
      } catch (err) {
        if (err.code === 'too_soon') {
          // a code went out moments ago; let them use it
          finishLine('already sent');
          showOtp(order.email, err.data.retry_after);
        } else {
          finishLine('failed', 'bad');
          await typeLine(errText(err), 'bad');
          logActions.hidden = false;
        }
      }
    } finally {
      busy = false;
      submitBtn.disabled = false;
    }
  });

  /* code cells: type, paste or autofill; backspace / arrows move between cells */
  function fillFrom(start, digits) {
    for (let k = 0; k < digits.length && start + k < otpCells.length; k++) otpCells[start + k].value = digits[k];
    otpCells[Math.min(start + digits.length, otpCells.length - 1)].focus();
    if (codeValue().length === otpCells.length) otpForm.requestSubmit();
  }

  otpCells.forEach((cell, i) => {
    cell.addEventListener('input', () => {
      const digits = cell.value.replace(/\D/g, '');
      otpErr.textContent = '';
      if (digits.length > 1) { fillFrom(i, digits); return; }
      cell.value = digits;
      if (digits && i < otpCells.length - 1) otpCells[i + 1].focus();
      if (codeValue().length === otpCells.length) otpForm.requestSubmit();
    });
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !cell.value && i > 0) {
        e.preventDefault();
        otpCells[i - 1].value = '';
        otpCells[i - 1].focus();
      } else if (e.key === 'ArrowLeft' && i > 0) otpCells[i - 1].focus();
      else if (e.key === 'ArrowRight' && i < otpCells.length - 1) otpCells[i + 1].focus();
    });
    cell.addEventListener('paste', (e) => {
      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
      if (!digits) return;
      e.preventDefault();
      fillFrom(i, digits);
    });
    cell.addEventListener('focus', () => cell.select());
  });

  function shake() {
    const group = $('#otp-cells');
    group.classList.remove('shake');
    void group.offsetWidth;
    group.classList.add('shake');
  }

  otpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || !pending) return;
    const code = codeValue();
    if (code.length !== otpCells.length) {
      otpErr.textContent = '✗ Enter all 6 digits.';
      shake();
      return;
    }

    busy = true;
    otpSubmit.disabled = true;
    otpOk.textContent = '';
    $('.btn-label', otpSubmit).textContent = 'Verifying…';
    const started = performance.now();

    try {
      const res = await OrderApi.submitOrder(pending, code);
      clearInterval(resendTimer);
      otpForm.hidden = true;
      await typeLine('→ email verified ................ ok');
      await typeLine(`→ saving order ${res.order_code} ........ ok`);
      await typeLine(`→ emailing your confirmation .... ${res.email_sent ? 'ok' : 'delayed'}`);
      await typeLine(`✓ done in ${((performance.now() - started) / 1000).toFixed(1)}s`, 'ok');
      await sleep(300);
      $('#done-id').textContent = res.order_code;
      $('#done-email').textContent = pending.email;
      $('#done-mail').hidden = !res.email_sent;
      doneCard.hidden = false;
      pending = null;
    } catch (err) {
      if (err.code === 'code_invalid') {
        const left = err.data.attempts_left;
        otpErr.textContent = `✗ That code isn't right.${left ? ` ${left} attempt${left > 1 ? 's' : ''} left.` : ''}`;
      } else {
        otpErr.textContent = errText(err);
        if (err.code === 'code_expired' || err.code === 'code_locked') startResendCountdown(0);
      }
      clearCells();
      shake();
      otpCells[0].focus();
    } finally {
      busy = false;
      otpSubmit.disabled = false;
      $('.btn-label', otpSubmit).textContent = 'Verify & send order';
    }
  });

  otpResend.addEventListener('click', async () => {
    if (!pending || busy) return;
    otpResend.disabled = true;
    otpErr.textContent = '';
    otpOk.textContent = '';
    try {
      const res = await OrderApi.sendOtp(pending.email, pending.name);
      otpOk.textContent = '✓ New code sent. Check your inbox.';
      clearCells();
      otpCells[0].focus();
      startResendCountdown(res.resend_after);
    } catch (err) {
      if (err.code === 'too_soon') startResendCountdown(err.data.retry_after);
      else {
        otpErr.textContent = errText(err);
        startResendCountdown(err.code === 'too_many_codes' ? 3600 : 10);
      }
    }
  });

  $('#new-order').addEventListener('click', () => {
    form.reset();
    if (hasFreeOffer) lockBudgetInputs();
    showErrors({});
    formErr.textContent = '';
    backToForm();
    update();
  });

  update();
})();
