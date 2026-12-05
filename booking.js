(() => {
  // ---------- Book a demo ----------
  const card = document.querySelector('.booking-card');
  if (!card) return;

  const pickStep = card.querySelector('[data-step="pick"]');
  const dayList = card.querySelector('.day-list');
  const slotGrid = card.querySelector('.slot-grid');
  const tzLabel = card.querySelector('.tz-label');
  const alertBox = card.querySelector('.booking-alert');
  const form = card.querySelector('.booking-form');
  const selectedText = card.querySelector('.booking-selected');
  const submitBtn = form.querySelector('button[type="submit"]');
  const done = card.querySelector('.booking-done');

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const offsetName = (() => {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' })
        .formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value || '';
    } catch { return ''; }
  })();
  const tzText = `${tz.replace(/_/g, ' ')}${offsetName ? ` (${offsetName})` : ''}`;
  tzLabel.textContent = `Times in ${tzText}`;

  const fmt = (opts) => new Intl.DateTimeFormat(undefined, { timeZone: tz, ...opts });
  const timeFmt = fmt({ hour: 'numeric', minute: '2-digit' });
  const longFmt = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const shortDayFmt = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
  const dowFmt = fmt({ weekday: 'short' });
  const domFmt = fmt({ day: 'numeric' });
  const monFmt = fmt({ month: 'short' });
  const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayKey = (d) => keyFmt.format(d); // YYYY-MM-DD in the visitor's zone

  let byDay = new Map();   // dayKey -> [Date]
  let days = [];           // [{ key, date }]
  let selectedDay = null;
  let selectedSlot = null; // ISO string
  let busy = false;

  const showAlert = (msg) => { alertBox.textContent = msg; alertBox.hidden = !msg; };

  const hint = (msg) => {
    slotGrid.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'booking-hint';
    p.textContent = msg;
    slotGrid.appendChild(p);
  };

  async function loadSlots() {
    hint('Loading available times…');
    const res = await fetch('/api/slots', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    byDay = new Map();
    for (const iso of data.slots) {
      const d = new Date(iso);
      const k = dayKey(d);
      if (!byDay.has(k)) byDay.set(k, []);
      byDay.get(k).push(d);
    }

    // The next 14 local days, plus any slot day outside them (zones far from Israel).
    const keys = new Map();
    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getTime() + i * 86400000);
      keys.set(dayKey(d), d);
    }
    for (const [k, list] of byDay) if (!keys.has(k)) keys.set(k, list[0]);
    days = [...keys.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, date]) => ({ key, date }));

    if (!selectedDay || !byDay.has(selectedDay)) {
      selectedDay = days.find((d) => byDay.has(d.key))?.key || null;
    }
    if (selectedSlot && !(byDay.get(selectedDay) || []).some((d) => d.toISOString() === selectedSlot)) {
      selectedSlot = null;
    }
    renderDays();
    renderSlots();
  }

  function renderDays() {
    dayList.innerHTML = '';
    for (const { key, date } of days) {
      const count = byDay.get(key)?.length || 0;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'day-btn';
      b.setAttribute('aria-pressed', String(key === selectedDay));
      b.disabled = !count;
      // The accessible name starts with the visible text (WCAG 2.5.3).
      b.innerHTML = '<span class="dow"></span><span class="dom"></span><span class="mon"></span><span class="sr-only"></span>';
      b.querySelector('.dow').textContent = dowFmt.format(date);
      b.querySelector('.dom').textContent = domFmt.format(date);
      b.querySelector('.mon').textContent = monFmt.format(date);
      b.querySelector('.sr-only').textContent = count ? `, ${count} times available` : ', no times available';
      b.addEventListener('click', () => {
        selectedDay = key;
        selectedSlot = null;
        showAlert('');
        renderDays();
        renderSlots();
      });
      dayList.appendChild(b);
    }
    // Bring the selected day into view inside the day strip only. scrollIntoView
    // would also scroll the page, jumping a first visit down to this section.
    const sel = dayList.querySelector('[aria-pressed="true"]');
    if (sel) {
      const list = dayList.getBoundingClientRect();
      const btn = sel.getBoundingClientRect();
      if (btn.left < list.left) dayList.scrollLeft += btn.left - list.left;
      else if (btn.right > list.right) dayList.scrollLeft += btn.right - list.right;
    }
  }

  function renderSlots() {
    const list = byDay.get(selectedDay) || [];
    if (!list.length) {
      hint(days.some((d) => byDay.has(d.key))
        ? 'No free times on this day. Please pick another day.'
        : 'No free times in the next two weeks. Please check back soon or use the contact form below.');
      form.hidden = true;
      return;
    }
    slotGrid.innerHTML = '';
    for (const d of list) {
      const iso = d.toISOString();
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot-btn';
      b.setAttribute('aria-pressed', String(iso === selectedSlot));
      b.textContent = timeFmt.format(d);
      b.addEventListener('click', () => {
        selectedSlot = iso;
        showAlert('');
        renderSlots();
        form.querySelector('#b-name').focus({ preventScroll: true });
      });
      slotGrid.appendChild(b);
    }
    form.hidden = !selectedSlot;
    if (selectedSlot) {
      const d = new Date(selectedSlot);
      selectedText.innerHTML = '';
      selectedText.append('Selected: ');
      const s = document.createElement('strong');
      s.textContent = `${shortDayFmt.format(d)} at ${timeFmt.format(d)}`;
      selectedText.append(s, ` (${tzText})`);
    }
  }

  // ---------- Form ----------
  const fieldErr = (name, msg) => {
    const input = form.elements[name];
    if (!input) return;
    const wrap = input.closest('.field');
    wrap.querySelector('.field-error')?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    if (msg) {
      // Tied to the field, so screen readers read it with the field.
      input.setAttribute('aria-invalid', 'true');
      const e = document.createElement('span');
      e.className = 'field-error';
      e.id = `${input.id}-error`;
      e.textContent = msg;
      wrap.appendChild(e);
      input.setAttribute('aria-describedby', e.id);
    }
  };
  const clearErrors = () => ['name', 'email', 'company', 'note'].forEach((n) => fieldErr(n, ''));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || !selectedSlot) return;
    clearErrors();
    showAlert('');

    const payload = {
      start: selectedSlot,
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim(),
      note: form.elements.note.value.trim(),
      website: form.elements.website.value,
    };
    let bad = false;
    if (!payload.name) { fieldErr('name', 'Please enter your name.'); bad = true; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) { fieldErr('email', 'Please enter a valid email address.'); bad = true; }
    if (bad) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }

    busy = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Booking…';
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        const d = new Date(data.start || selectedSlot);
        done.querySelector('.booking-done-when').textContent = `${longFmt.format(d)} at ${timeFmt.format(d)} (${tzText})`;
        done.querySelector('.booking-done-email').textContent = payload.email;
        pickStep.hidden = true;
        done.hidden = false;
        form.reset();
        selectedSlot = null;
        // The card just got much shorter; bring the confirmation into view.
        card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      if (res.status === 409 || data.error === 'invalid_slot') {
        selectedSlot = null;
        await loadSlots().catch(() => {});
        showAlert('Sorry, that time was just booked by someone else. The list below is up to date; please pick another time.');
        alertBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      if (data.errors) {
        for (const [k, v] of Object.entries(data.errors)) fieldErr(k, v);
        if (data.errors.start) showAlert(data.errors.start);
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      showAlert(data.message || 'Something went wrong. Please try again.');
    } catch {
      showAlert('We couldn\'t reach the server. Check your connection and try again.');
    } finally {
      busy = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm booking';
    }
  });

  done.querySelector('.booking-again').addEventListener('click', () => {
    done.hidden = true;
    pickStep.hidden = false;
    showAlert('');
    loadSlots().catch(() => hint('Could not load available times. Please refresh the page.'));
  });

  loadSlots().catch(() => hint('Could not load available times. Please refresh the page.'));
})();
