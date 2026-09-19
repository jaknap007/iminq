/*
 * Handles the contact form submit on contact.html. Posts straight to the
 * iminq API from the browser — this page can be hosted anywhere (GitHub
 * Pages, Netlify, etc.) since the API call doesn't depend on how the HTML
 * itself is served, only on CORS being open for this page's origin.
 */
(function () {
  var API_URL = 'https://api.iminq.com/api/v1/contact/submit';

  function t(key, fallback) {
    return (typeof window.iminqT === 'function') ? window.iminqT(key) : fallback;
  }

  function showStatus(el, kind, message) {
    el.className = 'form-status ' + kind;
    el.textContent = message;
  }

  function init() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var submitBtn = document.getElementById('cf-submit');
    var statusEl = document.getElementById('cf-status');

    form.addEventListener('submit', function (evt) {
      evt.preventDefault();

      var name = document.getElementById('cf-name').value.trim();
      var email = document.getElementById('cf-email').value.trim();
      var phone = document.getElementById('cf-phone').value.trim();
      var message = document.getElementById('cf-message').value.trim();
      var company = document.getElementById('cf-company').value; // honeypot — left as-is, never trimmed/validated

      if (!name || !email || !message) {
        showStatus(statusEl, 'error', t('contact.errorRequired', 'Please fill in your name, email, and message.'));
        return;
      }

      submitBtn.disabled = true;
      var originalLabel = submitBtn.textContent;
      submitBtn.textContent = t('contact.sending', 'Sending…');
      statusEl.className = 'form-status';

      fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone || null,
          message: message,
          company: company,
        }),
      })
        .then(function (res) {
          if (!res.ok) throw new Error('request failed: ' + res.status);
          return res.json();
        })
        .then(function () {
          showStatus(statusEl, 'success', t('contact.success', "Thanks — we've received your message and will get back to you soon."));
          form.reset();
        })
        .catch(function () {
          showStatus(statusEl, 'error', t('contact.errorGeneric', "Something went wrong sending your message — please try again, or email us directly."));
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
