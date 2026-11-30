// PRAPOSHAN site behaviour: market (India/US), mobile menu, reveal on scroll, simple sign-up forms.
// Traffic-source tag: utm_source/medium/campaign from the link, kept for the visit so it survives page-to-page navigation
(function () {
  try {
    var p = new URLSearchParams(location.search), s = (p.get('utm_source') || '').trim();
    if (s) sessionStorage.setItem('praposhan_src', [s, p.get('utm_medium') || '', p.get('utm_campaign') || ''].map(function (x) { return x.trim().slice(0, 40); }).join('/'));
  } catch (e) {}
})();
(function () {
  var root = document.documentElement;
  function detectMarket() {
    try { var saved = localStorage.getItem('praposhan_market'); if (saved === 'in' || saved === 'us') return saved; } catch (e) {}
    try { var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (/Kolkata|Calcutta/.test(tz)) return 'in'; } catch (e) {}
    return 'us';
  }
  function setMarket(m) {
    root.setAttribute('data-market', m);
    try { localStorage.setItem('praposhan_market', m); } catch (e) {}
    document.querySelectorAll('.market button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); });
  }
  setMarket(detectMarket());

  document.addEventListener('DOMContentLoaded', function () {
    setMarket(root.getAttribute('data-market'));
    document.querySelectorAll('.market button').forEach(function (b) {
      b.addEventListener('click', function () { setMarket(b.dataset.m); });
    });
    var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
    if (btn && nav) btn.addEventListener('click', function () { nav.classList.toggle('open'); });

    var els = document.querySelectorAll('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      els.forEach(function (el) { io.observe(el); });
    } else { els.forEach(function (el) { el.classList.add('in'); }); }

    // Email sign-up forms (journal, PRAPOSHAN Rx waitlist) → same Apps Script as the quiz
    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzYmVyEqOMn4P66AaIl57hzWnCiYv08IY_gErJDM7qwYu6XkWyx3w8ycJbvgZGVHjM7/exec';
    document.querySelectorAll('form[data-signup]').forEach(function (f) {
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var email = (f.querySelector('input[type=email]') || {}).value || '';
        var msg = f.parentNode.querySelector('.form-msg');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { if (msg) msg.textContent = 'Please enter a valid email.'; return; }
        fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ action: 'newsletter_signup', email: email, context: f.dataset.signup }) })
          .catch(function () {});
        if (msg) msg.textContent = f.dataset.signup === 'rx' ? "You're on the list. We'll write when PRAPOSHAN Rx opens." : "You're in. New articles will come to your inbox.";
        f.reset();
      });
    });
  });
})();

// Install as app (Android/Chrome): show a small button when the browser allows it
(function () {
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (document.getElementById('install-app')) return;
    var b = document.createElement('button');
    b.id = 'install-app'; b.type = 'button'; b.textContent = 'Install the PRAPOSHAN app';
    b.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:#9EC1D6;color:#131518;border:0;border-radius:999px;padding:12px 20px;font:600 14px Geist,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);cursor:pointer';
    b.onclick = function () { deferred.prompt(); deferred.userChoice.finally(function () { b.remove(); deferred = null; }); };
    document.body.appendChild(b);
  });
  window.addEventListener('appinstalled', function () { var b = document.getElementById('install-app'); if (b) b.remove(); });
})();
