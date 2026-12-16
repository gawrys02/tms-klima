// TMS Klima: wysyłka formularza. Adres usługi (np. Formspree) wpisz w data-endpoint w index.html.
(function () {
  var form = document.getElementById('form');
  if (!form) return;
  var status = document.getElementById('status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    form.querySelectorAll('input[required], textarea[required]').forEach(function (f) {
      if (f.checkValidity()) { f.removeAttribute('aria-invalid'); return; }
      f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', 'status');
      if (!bad) bad = f;
    });
    status.className = 'status';
    if (bad) {
      status.className = 'status err';
      status.textContent = bad.type === 'checkbox' ? 'Zaznacz zgodę na kontakt, inaczej nie możemy odpowiedzieć.'
        : bad.type === 'tel' ? 'Sprawdź numer telefonu.' : 'Uzupełnij zaznaczone pole.';
      bad.focus();
      return;
    }
    var url = form.getAttribute('data-endpoint');
    if (!url) {
      status.className = 'status err';
      status.textContent = 'Formularz nie jest jeszcze podłączony. Zadzwoń: 790 669 333.';
      return;
    }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    status.textContent = 'Wysyłanie…';
    fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        status.className = 'status ok';
        status.textContent = 'Zapytanie wysłane. Oddzwonimy.';
      })
      .catch(function () {
        status.className = 'status err';
        status.textContent = 'Nie udało się wysłać. Zadzwoń: 790 669 333.';
      })
      .then(function () { btn.disabled = false; });
  });
})();

// Okienko gwarancji: na telefonie otwiera się dotknięciem, zamyka drugim dotknięciem albo klawiszem Esc.
(function () {
  var b = document.querySelector('.gtip');
  if (!b) return;
  b.addEventListener('click', function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); });
  document.addEventListener('click', function (e) { if (!b.contains(e.target)) b.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') b.setAttribute('aria-expanded', 'false'); });
})();
