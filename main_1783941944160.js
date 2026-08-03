import { CONFIG } from './config.js';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readPath(object, path) {
  return path.split('.').reduce(function (value, key) {
    return value && value[key] !== undefined ? value[key] : undefined;
  }, object);
}

/**
 * Populates every element carrying a data-config-text / data-config-href
 * attribute with the matching value from config.js, and rebuilds the
 * JSON-LD block from the same source. Static fallback content already in
 * the HTML (the placeholder phone number, address, etc.) is shown as-is
 * if this script fails to run, so the page degrades gracefully.
 */
function applyBusinessConfig() {
  document.querySelectorAll('[data-config-text]').forEach(function (element) {
    var value = readPath(CONFIG, element.dataset.configText);
    if (value !== undefined) {
      element.textContent = value;
    }
  });

  document.querySelectorAll('[data-config-href]').forEach(function (element) {
    var value = readPath(CONFIG, element.dataset.configHref);
    if (value !== undefined) {
      element.setAttribute('href', value);
    }
  });

  var hoursList = document.querySelector('[data-config-hours]');
  if (hoursList && Array.isArray(CONFIG.hours)) {
    hoursList.innerHTML = '';
    CONFIG.hours.forEach(function (entry) {
      var line = document.createElement('p');
      line.textContent = entry.days + ': ' + entry.time;
      hoursList.appendChild(line);
    });
  }

  var jsonLdScript = document.getElementById('business-json-ld');
  if (jsonLdScript) {
    try {
      var data = JSON.parse(jsonLdScript.textContent);
      data.telephone = CONFIG.contact.phoneHref.replace('tel:', '');
      data.url = CONFIG.siteUrl;
      data.image = CONFIG.siteUrl + 'assets/images/og-image.jpg';
      data['@id'] = CONFIG.siteUrl;
      data.foundingDate = String(CONFIG.foundingYear);
      data.address.streetAddress = CONFIG.address.street || data.address.streetAddress;
      data.address.addressLocality = CONFIG.address.locality;
      data.address.postalCode = CONFIG.address.postalCode;
      data.address.addressCountry = CONFIG.address.countryCode;
      data.geo.latitude = CONFIG.address.latitude;
      data.geo.longitude = CONFIG.address.longitude;
      data.openingHoursSpecification = CONFIG.hoursSchema.map(function (entry) {
        return Object.assign({ '@type': 'OpeningHoursSpecification' }, entry);
      });
      data.sameAs = [CONFIG.social.instagram, CONFIG.social.facebook];
      jsonLdScript.textContent = JSON.stringify(data);
    } catch (error) {
      // Leave the static JSON-LD in place if it can't be parsed or updated.
    }
  }
}

function initMobileNavigation() {
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  if (!toggle || !nav) {
    return;
  }

  function openMenu() {
    nav.dataset.open = 'true';
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    nav.dataset.open = 'false';
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', function () {
    var isOpen = nav.dataset.open === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  nav.addEventListener('click', function (event) {
    if (event.target.matches('.site-nav__link')) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.dataset.open === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
}

function initScrollReveal() {
  var targets = document.querySelectorAll('.reveal, .reveal-image');

  if (!targets.length) {
    return;
  }

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach(function (target) {
      target.classList.add('is-visible');
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach(function (target) {
    observer.observe(target);
  });
}

function submitBooking(formData) {
  // Integration point: replace with a real API call, e.g.
  // return fetch('/api/bookings', { method: 'POST', body: formData });
  return Promise.resolve();
}

function initBookingForm() {
  var form = document.getElementById('booking-form');

  if (!form) {
    return;
  }

  var submitButton = form.querySelector('.booking-form__submit');
  var successMessage = document.getElementById('booking-success');
  var errorMessage = document.getElementById('booking-error');

  function setStatus(element, visible) {
    if (element) {
      element.hidden = !visible;
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    setStatus(successMessage, false);
    setStatus(errorMessage, false);

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
    }

    submitBooking(new FormData(form))
      .then(function () {
        setStatus(successMessage, true);
        form.reset();
      })
      .catch(function () {
        setStatus(errorMessage, true);
      })
      .finally(function () {
        if (submitButton) {
          submitButton.disabled = false;
        }
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  applyBusinessConfig();
  initMobileNavigation();
  initScrollReveal();
  initBookingForm();
});
