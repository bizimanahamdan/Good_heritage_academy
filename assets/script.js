// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      menu.classList.toggle('open');
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
    });
  }

  // Generic AJAX form handler (works with FormSubmit.co endpoints)
  var forms = document.querySelectorAll('form[data-ajax-form]');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = form.querySelector('.form-status');
      var submitBtn = form.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      if (statusEl) {
        statusEl.className = 'form-status';
        statusEl.textContent = '';
      }

      var formData = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            form.reset();
            if (statusEl) {
              statusEl.classList.add('show', 'success');
              statusEl.textContent = "Thank you! Your message has been sent. We'll get back to you within 1–2 business days.";
            }
          } else {
            throw new Error('Network response was not ok');
          }
        })
        .catch(function () {
          if (statusEl) {
            statusEl.classList.add('show', 'error');
            statusEl.innerHTML = "Something went wrong sending your message. Please try again, or contact us directly at <strong>0788 891 917</strong> or <strong>gheritageacademyrwanda7@gmail.com</strong>.";
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        });
    });
  });
});
