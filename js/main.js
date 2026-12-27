// TMS Klima. Zapytania z formularza trafiają do aplikacji Wirtualne biuro, na listę firmy TMS-KLIMA.
// Klucz i token są publiczne: pozwalają tylko dodać zapytanie. Token jest w aplikacji: Firma i konto, link do formularza.
{
  const $ = id => document.getElementById(id);
  const TEL = '790 669 333', BIURO = { url: 'https://slklemqnsmgtswkmfifa.supabase.co/rest/v1/rpc/lead_submit', key: 'sb_publishable_I_8-zU2rHa7rrClKnHJckg_BsX09b_G', token: 'd1e7644a-8969-408c-aa98-559247817e57' };

  // Pilot na stronie głównej
  const room = $('room');
  if (room) {
    let t = 22;
    const set = d => {
      t = Math.min(30, Math.max(17, t + d));
      room.style.setProperty('--h', Math.min(1, Math.max(0, (t - 21) / 8)));
      $('temp').textContent = t + '°';
      $('disp').textContent = t;
      $('mood').textContent = t >= 28 ? 'Duchota' : t >= 25 ? 'Trochę za ciepło' : t >= 21 ? 'W sam raz' : 'Weź koc';
    };
    $('minus').addEventListener('click', () => set(-1));
    $('plus').addEventListener('click', () => set(1));
    set(0);
  }

  // Dobór mocy. Współczynniki do zmiany w jednym miejscu:
  const K = { m2: .1, slonce: .15, poddasze: .25, wysokie: .15, osoba: .12, kuchnia: .5 }; // kW na m², dopłaty w częściach, kW na osobę powyżej dwóch, kW na gotowanie
  const calc = $('calc');
  if (calc) {
    const SIZES = [2, 2.5, 3.5, 5, 7], START = { 'Sypialnia': [14, 2], 'Salon': [25, 2], 'Salon z kuchnią': [35, 3], 'Biuro': [30, 4], 'Lokal': [50, 6] };
    const pl = n => String(Math.round(n * 10) / 10).replace('.', ',');
    const make = kind => ({ kind, m: START[kind][0], n: START[kind][1], sun: false, attic: false, high: false });
    const rooms = [make('Salon')];
    let at = 0;

    const count = r => {
      const base = r.m * K.m2;
      const parts = [['metraż', base], ['słońce', r.sun && base * K.slonce], ['poddasze', r.attic && base * K.poddasze], ['wysokość', r.high && base * K.wysokie],
        ['ludzie', Math.max(0, r.n - 2) * K.osoba], ['gotowanie', r.kind === 'Salon z kuchnią' && K.kuchnia]].filter(p => p[1]);
      const kw = parts.reduce((s, p) => s + p[1], 0);
      let units = 1;
      while (kw / units > 7.1) units++;
      return { parts, units, size: SIZES.find(x => x >= kw / units - .1) };
    };
    const label = c => (c.units > 1 ? c.units + ' × ' : '') + pl(c.size);

    // rysunek
    const NS = 'http://www.w3.org/2000/svg';
    const add = (to, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; $(to).append(g); return g; };
    const people = Array.from({ length: 10 }, (_, i) => add('s-ppl', `<circle cy="${i % 2 ? 212 : 204}" r="11" fill="#8a5a2b"/><path d="M-14 296v-${i % 2 ? 54 : 62}q0-14 14-14t14 14v${i % 2 ? 54 : 62}z" fill="${['#f07d00', '#8c8880', '#c4bcae'][i % 3]}"/>`));
    const acs = [0, 1, 2].map(() => add('s-ac', '<path class="w" d="M-14 34q-2 18-12 34M0 34v36M14 34q2 18 12 34"/><rect x="-34" width="68" height="26" rx="6" fill="#fff" stroke="#1d1d1b" stroke-width="4"/><path d="M-24 18h48" stroke="#f07d00" stroke-width="4"/>'));
    const paint = (r, c) => {
      const w = 230 + (r.m - 8) / 82 * 250, up = r.high ? 34 : 0;
      $('s-all').style.transform = `translateX(${(560 - w) / 2 - 60}px)`;
      const room = $('s-room');
      room.style.width = w + 'px'; room.style.height = 204 + up + 'px'; room.style.y = 92 - up + 'px';
      const roof = $('s-roof');
      roof.style.setProperty('--w', w / 100); roof.style.translate = `0 ${-up}px`; roof.classList.toggle('on', r.attic);
      $('s-sun').classList.toggle('on', r.sun); $('s-beam').classList.toggle('on', r.sun);
      const fx = 60 + Math.min(w * .7, w - 84);
      $('s-fur').style.setProperty('--fx', fx + 'px');
      $('s-fur').querySelectorAll('g').forEach(g => g.classList.toggle('on', g.dataset.f === r.kind));
      people.forEach((g, i) => {
        const seen = Math.min(r.n, 10), gap = Math.min(38, (w - 60) / Math.max(1, seen));
        g.style.transform = `translate(${94 + gap * i}px,${i < r.n ? 0 : 20}px)`; g.style.opacity = i < r.n ? 1 : 0;
      });
      acs.forEach((g, i) => {
        const k = .85 + c.size * .07;
        g.style.transform = `translate(${60 + w - (w / (c.units + .35)) * (i + .5) - (c.units > 1 ? 12 : 0) + (c.units === 1 ? w * .16 : 0)}px,${106 - up}px) scale(${k})`;
        g.style.opacity = i < c.units ? 1 : 0;
      });
      $('s-dim').setAttribute('d', `M62 310v14M62 317h${w - 4}M${58 + w} 310v14`);
    };

    let msg = '';
    const draw = () => {
      const r = rooms[at], c = count(r), all = rooms.map(count);
      calc.querySelector(`[name=kind][value="${r.kind}"]`).checked = true;
      $('m2').value = r.m; $('m2').style.setProperty('--p2', (r.m - 8) / 82 * 100 + '%');
      $('m2o').textContent = r.m + ' m²';
      $('pn').textContent = r.n; $('less').disabled = r.n <= 1; $('more').disabled = r.n >= 20;
      for (const k of ['sun', 'attic', 'high']) $(k).checked = r[k];
      const kw = $('kw'), val = label(c);
      if (kw.textContent !== val) { kw.textContent = val; kw.classList.remove('pop'); void kw.offsetWidth; kw.classList.add('pop'); }
      $('what').textContent = c.units > 1 ? 'Jedna jednostka tego nie rozprowadzi. Lepiej dać kilka i\u00a0rozłożyć nawiew.'
        : c.size <= 2.5 ? 'Mały split. Typowy do sypialni, pokoju albo gabinetu.'
        : c.size <= 3.5 ? 'Popularny rozmiar do salonu i małego biura.' : 'Większy split do dużego salonu, sali albo lokalu.';
      [...$('scale').children].forEach((li, i) => li.classList.toggle('on', SIZES[i] === c.size));
      $('why').innerHTML = c.parts.map((p, i) => `<li>${p[0]} <b>${i ? '+' : ''}${pl(Math.max(.1, p[1]))} kW</b></li>`).join('');
      paint(r, c);

      $('rooms').innerHTML = rooms.map((x, i) => `<span><button type="button" data-go="${i}" aria-pressed="${i === at}">${x.kind} ${x.m} m²: ${label(all[i])} kW</button>${rooms.length > 1 ? `<button type="button" class="del" data-del="${i}" aria-label="Usuń: ${x.kind} ${x.m} m²">×</button>` : ''}</span>`).join('')
        + (rooms.length < 6 ? '<button type="button" class="add" data-add>+ Dodaj pomieszczenie</button>' : '');
      const units = all.reduce((s, x) => s + x.units, 0), total = all.reduce((s, x) => s + x.units * x.size, 0);
      const many = `Razem ${units} ${units < 5 ? 'jednostki' : 'jednostek'} w środku.`;
      $('advice').textContent = units === 1 ? 'Chcesz chłodzić więcej pokoi? Dodaj je, a policzymy całość.'
        : units <= 5 && total <= 12 ? many + ' Pasuje multisplit z jednym agregatem albo osobne splity.'
        : many + ' Na jeden multisplit to za dużo. Porównamy osobne układy i VRF.';
      msg = 'Proszę o wycenę montażu.\n' + rooms.map((x, i) => {
        const more = [`osób: ${x.n}`, x.sun && 'mocne słońce', x.attic && 'poddasze', x.high && 'wyżej niż 3 m'].filter(Boolean).join(', ');
        return `${x.kind} ${x.m} m² (${more}), kalkulator: ok. ${label(all[i])} kW`;
      }).join('\n');
    };
    calc.addEventListener('input', e => {
      const r = rooms[at], t = e.target;
      if (t.name === 'kind') { const f = make(t.value); r.kind = f.kind; r.m = f.m; r.n = f.n; }
      else if (t.id === 'm2') r.m = +t.value;
      else r[t.id] = t.checked;
      draw();
    });
    calc.addEventListener('submit', e => e.preventDefault());
    $('less').addEventListener('click', () => { rooms[at].n--; draw(); });
    $('more').addEventListener('click', () => { rooms[at].n++; draw(); });
    $('rooms').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('add' in b.dataset) { rooms.push(make('Sypialnia')); at = rooms.length - 1; }
      else if (b.dataset.del) { rooms.splice(+b.dataset.del, 1); at = Math.min(at > +b.dataset.del ? at - 1 : at, rooms.length - 1); }
      else at = +b.dataset.go;
      draw();
      $('rooms').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    });
    $('take').addEventListener('click', () => fill('Montaż', msg));
    draw();
  }

  const form = $('form');
  const fill = (kind, text) => {
    const r = [...form.elements.rodzaj].find(x => x.value === kind);
    if (r) r.checked = true;
    const d = $('f-desc');
    if (text && (!d.value || d.dataset.auto === d.value)) { d.value = text; d.dataset.auto = text; }
  };
  document.querySelectorAll('[data-kind]').forEach(a => a.addEventListener('click', () => fill(a.dataset.kind, a.dataset.text)));

  // Formularz
  const st = $('status');
  const say = (text, err) => { st.className = 'st' + (err ? ' err' : ''); st.textContent = text; };
  const check = () => {
    let bad = null;
    for (const f of form.querySelectorAll('[required]')) {
      const ok = f.type === 'tel' ? f.value.replace(/\D/g, '').length >= 9 : f.value.trim() !== '';
      if (ok) f.removeAttribute('aria-invalid'); else { f.setAttribute('aria-invalid', 'true'); bad ||= f; }
    }
    if (bad) { say(bad.type === 'tel' ? 'Sprawdź numer telefonu, inaczej nie oddzwonimy.' : 'Napisz w dwóch słowach, czego potrzebujesz.', true); bad.focus(); }
    return !bad;
  };
  const body = () => {
    const v = n => form.elements[n].value.trim();
    return [`${v('rodzaj')}: ${v('opis')}`, v('miejscowosc') && 'Miejscowość: ' + v('miejscowosc'), 'Telefon: ' + v('telefon'), v('imie')].filter(Boolean).join('\n');
  };
  $('sms').addEventListener('click', e => {
    if (!check()) { e.preventDefault(); return; }
    e.currentTarget.href = 'sms:+48790669333?&body=' + encodeURIComponent(body());
    say('Otwieramy SMS z gotową treścią. Wystarczy go wysłać.');
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!check()) return;
    const b = $('send');
    b.disabled = true; say('Wysyłanie…');
    try {
      const v = n => form.elements[n].value.trim();
      // Pole niewidoczne dla ludzi wypełniają tylko boty, ich zgłoszeń nie wysyłamy.
      if (!v('_gotcha')) {
        const who = v('imie').length < 3 ? `${v('imie')} (ze strony www)`.trim() : v('imie');
        const r = await fetch(BIURO.url, { method: 'POST', headers: { apikey: BIURO.key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ t: BIURO.token, who, tel: v('telefon'), addr: v('miejscowosc'), what: `${v('rodzaj')}: ${v('opis')}` }) });
        if (!r.ok) throw new Error(r.status);
      }
      form.reset(); say('Zapytanie wysłane. Oddzwonimy.');
    } catch { say(`Nie udało się wysłać. Zadzwoń: ${TEL} albo wyślij to SMS-em.`, true); }
    b.disabled = false;
  });

  // Płynne przewijanie do sekcji
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const top = document.querySelector('.top');
  let run = 0;
  const glide = (el, done) => {
    const goal = () => el.id === 'top' ? 0 : Math.min(el.getBoundingClientRect().top + scrollY - top.offsetHeight, document.documentElement.scrollHeight - innerHeight);
    const from = scrollY, dist = Math.abs(goal() - from), ms = Math.min(1300, 500 + dist * .16), id = ++run, t0 = performance.now();
    if (calm.matches) { scrollTo(0, goal()); done(); return; }
    const tick = now => {
      if (id !== run) return;
      const p = Math.min(1, Math.max(0, now - t0) / ms), e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      scrollTo({ top: from + (goal() - from) * e, behavior: 'instant' });
      if (p < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  };
  for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, () => run++, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = document.getElementById(a.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    glide(el, () => {
      try { history.replaceState(null, '', a.hash); } catch {}
      el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true });
    });
  });

  // Podkreślenie w menu
  const nav = document.querySelector('.top nav'), bar = nav.appendChild(document.createElement('i'));
  const links = [...nav.querySelectorAll('a')];
  let now = nav.querySelector('[aria-current]');
  const mark = a => {
    bar.style.setProperty('--s', a ? a.offsetWidth / 100 : 0);
    if (a) bar.style.setProperty('--x', a.offsetLeft + 'px');
  };
  links.forEach(a => { a.addEventListener('mouseenter', () => mark(a)); });
  nav.addEventListener('mouseleave', () => mark(now));
  const spots = links.filter(a => a.getAttribute('href')[0] === '#').map(a => [document.getElementById(a.hash.slice(1)), a]).filter(x => x[0]);
  if (!now) {
    const see = new IntersectionObserver(es => {
      es.forEach(x => { x.target.seen = x.isIntersecting; });
      now = spots.find(x => x[0].seen)?.[1] || null;
      mark(now);
    }, { rootMargin: '-45% 0px -50% 0px' });
    spots.forEach(x => see.observe(x[0]));
  } else mark(now);

  // Wjazd elementów przy przewijaniu
  const items = document.querySelectorAll('main h2, .sub, .band .lead, .facts .in>div, .need a, .cal, .sys li, .steps, .steps li>*, .sym a, .more, .area p, .map, .rev .btn, .split>div>details, .list li, .con .tel, .form');
  const show = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add('on'); show.unobserve(x.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => {
    if (!el.classList.contains('steps')) {
      const box = el.closest('.steps li') || el, n = [...box.parentNode.children].indexOf(box);
      el.classList.add('rv');
      el.style.setProperty('--d', (el.matches('.need a, .sys li, .sym a, details, .list li, .facts div, .area p') ? n * .08 : box !== el ? n * .4 : 0) + 's');
      box.style.setProperty('--i', n);
    }
    show.observe(el);
  });
}
