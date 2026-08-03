import { CONFIG } from './config.js';
import { booking, general, createWhatsAppUrl, createBookingMessage } from './whatsapp.js';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readPath(object, path) {
  return path.split('.').reduce(function (value, key) {
    return value != null && value[key] !== undefined ? value[key] : undefined;
  }, object);
}

/**
 * Populates every element carrying a data-config-text / data-config-href
 * attribute with the matching value from config.js, and rebuilds the
 * JSON-LD block from the same source. Static fallback content already in
 * the HTML is shown if this script fails to run.
 */
function applyBusinessConfig() {
  document.querySelectorAll('[data-config-text]').forEach(function (el) {
    var value = readPath(CONFIG, el.dataset.configText);
    if (value !== undefined) {
      el.textContent = value;
    }
  });

  document.querySelectorAll('[data-config-href]').forEach(function (el) {
    var value = readPath(CONFIG, el.dataset.configHref);
    if (value !== undefined) {
      el.setAttribute('href', value);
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
      if (CONFIG.address.street) {
        data.address.streetAddress = CONFIG.address.street;
      }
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
    } catch (_err) {
      // Leave the static JSON-LD in place if parsing or update fails.
    }
  }
}

/**
 * Focusable elements inside the mobile nav for focus-trap use.
 */
function getFocusableNavElements(nav) {
  return Array.from(
    nav.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])')
  ).filter(function (el) {
    return !el.hasAttribute('disabled');
  });
}

function initMobileNavigation() {
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  if (!toggle || !nav) return;

  function openMenu() {
    nav.dataset.open = 'true';
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Zatvori navigaciju');
    document.body.style.overflow = 'hidden';

    // Move focus into the nav for keyboard users
    var firstFocusable = getFocusableNavElements(nav)[0];
    if (firstFocusable) {
      firstFocusable.focus();
    }
  }

  function closeMenu() {
    nav.dataset.open = 'false';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Otvori navigaciju');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', function () {
    if (nav.dataset.open === 'true') {
      closeMenu();
      toggle.focus();
    } else {
      openMenu();
    }
  });

  // Close when a nav link is clicked
  nav.addEventListener('click', function (event) {
    if (event.target.matches('.site-nav__link')) {
      closeMenu();
    }
  });

  // Escape key closes
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.dataset.open === 'true') {
      closeMenu();
      toggle.focus();
    }
  });

  // Focus trap within the open mobile nav
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || nav.dataset.open !== 'true') return;

    var focusable = getFocusableNavElements(nav);
    if (focusable.length === 0) return;

    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function initScrollReveal() {
  var targets = document.querySelectorAll('.reveal, .reveal-image');
  if (!targets.length) return;

  // Reveal immediately for reduced-motion or no IntersectionObserver support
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
    { threshold: 0.12 }
  );

  targets.forEach(function (target) {
    observer.observe(target);
  });
}

function initParallax() {
  if (prefersReducedMotion()) return;

  var heroMedia = document.querySelector('.hero__media');
  if (!heroMedia) return;

  var heroSection = heroMedia.closest('.hero');
  var ticking = false;

  function applyParallax() {
    var scrollY = window.scrollY;
    if (heroSection && scrollY > heroSection.offsetHeight) {
      ticking = false;
      return;
    }
    heroMedia.style.transform = 'translateY(' + (scrollY * 0.18) + 'px)';
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(applyParallax);
      ticking = true;
    }
  }, { passive: true });
}

/**
 * Wires up all WhatsApp links by reading data-wa-message attributes and
 * constructing the correct wa.me URL with an encoded pre-filled message.
 */
function initWhatsApp() {
  document.querySelectorAll('[data-wa-message]').forEach(function (el) {
    var type = el.dataset.waMessage;
    if (type === 'booking') {
      el.href = booking();
    } else if (type === 'general') {
      el.href = general();
    }
  });
}

function initBookingForm() {
  var form = document.getElementById('booking-form');
  if (!form) return;

  // Prevent past-date selection
  var dateInput = document.getElementById('booking-date');
  if (dateInput) {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1).padStart(2, '0');
    var dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = yyyy + '-' + mm + '-' + dd;
  }

  function showError(id, show) {
    var el = document.getElementById(id);
    if (el) { el.hidden = !show; }
  }

  // Format date as "dd. mm. yyyy." for Croatian WhatsApp message
  function formatDate(dateStr) {
    var parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return parts[2] + '. ' + parts[1] + '. ' + parts[0] + '.';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // Clear previous error / success state
    showError('error-name',    false);
    showError('error-service', false);
    showError('error-date',    false);
    showError('error-phone',   false);
    showError('booking-success', false);

    var nameInput     = document.getElementById('booking-name');
    var serviceSelect = document.getElementById('booking-service');
    var bookingDate   = document.getElementById('booking-date');
    var phoneInput    = document.getElementById('booking-phone');

    var valid = true;
    var firstInvalid = null;

    if (!nameInput || !nameInput.value.trim()) {
      showError('error-name', true);
      valid = false;
      firstInvalid = firstInvalid || nameInput;
    }
    if (!serviceSelect || !serviceSelect.value) {
      showError('error-service', true);
      valid = false;
      firstInvalid = firstInvalid || serviceSelect;
    }
    if (!bookingDate || !bookingDate.value) {
      showError('error-date', true);
      valid = false;
      firstInvalid = firstInvalid || bookingDate;
    }
    if (!phoneInput || !phoneInput.value.trim()) {
      showError('error-phone', true);
      valid = false;
      firstInvalid = firstInvalid || phoneInput;
    }

    if (!valid) {
      if (firstInvalid) { firstInvalid.focus(); }
      return;
    }

    var serviceName = serviceSelect.options[serviceSelect.selectedIndex].text;
    var message = createBookingMessage({
      fullName:      nameInput.value.trim(),
      service:       serviceName,
      preferredDate: formatDate(bookingDate.value),
      phone:         phoneInput.value.trim()
    });

    window.open(createWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
    showError('booking-success', true);
  });
}

/**
 * Warn in the browser console when config.js still contains placeholder
 * values so they cannot be silently published.
 */
function warnIfPlaceholders() {
  var PLACEHOLDER = /XXXXXXXX|TODO:|example\.com/;
  if (PLACEHOLDER.test(JSON.stringify(CONFIG))) {
    console.warn(
      '[Capelli] config.js contains placeholder values (phone, email, or social links).\n' +
      'Update src/js/config.js before publishing.'
    );
  }
}

document.addEventListener('DOMContentLoaded', function () {
  applyBusinessConfig();
  warnIfPlaceholders();
  initMobileNavigation();
  initScrollReveal();
  initWhatsApp();
  initBookingForm();
  initParallax();
});
