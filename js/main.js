/*
 * Bitway.ae — site scripts
 * Handles: mobile menu, smooth anchor scrolling, FAQ accordion,
 * testimonials/highlights carousel, news category filter and the
 * contact form. No external dependencies.
 */
(function () {
  'use strict';

  /* ---------------- Mobile menu ---------------- */
  function initMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var overlay = document.querySelector('.site-menu-overlay');
    if (!toggle || !overlay) return;

    function setOpen(open) {
      toggle.classList.toggle('is-open', open);
      overlay.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      setOpen(!overlay.classList.contains('is-open'));
    });

    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ---------------- Smooth anchor scrolling ---------------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  function initFaq() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var header = item.querySelector('.faq-question');
      if (!header) return;
      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('aria-expanded', 'false');

      function toggleItem() {
        var open = item.classList.toggle('is-open');
        header.setAttribute('aria-expanded', open ? 'true' : 'false');
      }

      header.addEventListener('click', toggleItem);
      header.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleItem();
        }
      });
    });
  }

  /* ---------------- Carousel (Testimonials / highlights) ---------------- */
  function initCarousel() {
    var section = document.querySelector('section[aria-label="Testimonials section"]');
    if (!section) return;
    var track = section.querySelector('.carousel-track');
    if (!track) return;
    var items = track.querySelectorAll('.carousel-item');
    if (!items.length) return;

    var index = 0;
    var startX = 0;
    var currentOffset = 0;
    var dragging = false;

    var prev = section.querySelector('button[aria-label="Previous"]');
    var next = section.querySelector('button[aria-label="Next"]');
    var progress = section.querySelector('[data-carousel-progress]');

    function itemStep() {
      var rect = items[0].getBoundingClientRect();
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap) || 16;
      return rect.width + gap;
    }

    function maxIndex() {
      var visible = Math.max(1, Math.round(track.parentElement.clientWidth / itemStep()));
      return Math.max(0, items.length - visible);
    }

    function goTo(i) {
      var max = maxIndex();
      index = Math.min(Math.max(i, 0), max);
      currentOffset = -index * itemStep();
      track.style.transform = 'translate3d(' + currentOffset + 'px, 0, 0)';
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === max;
      if (progress) {
        var pct = max === 0 ? 100 : (index / max) * 100;
        progress.style.transform = 'translate3d(' + pct + '%, 0, 0)';
      }
    }

    if (prev) prev.addEventListener('click', function () { goTo(index - 1); });
    if (next) next.addEventListener('click', function () { goTo(index + 1); });
    goTo(0);

    track.addEventListener('pointerdown', function (e) {
      dragging = true;
      startX = e.clientX;
      track.classList.add('is-dragging');
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var delta = e.clientX - startX;
      track.style.transform = 'translate3d(' + (currentOffset + delta) + 'px, 0, 0)';
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      var delta = e.clientX - startX;
      if (Math.abs(delta) > 40) {
        goTo(delta < 0 ? index + 1 : index - 1);
      } else {
        goTo(index);
      }
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    window.addEventListener('resize', function () { goTo(index); });
  }

  /* ---------------- News filter ---------------- */
  function initNewsFilter() {
    var buttons = document.querySelectorAll('.filter-btn');
    var items = document.querySelectorAll('.news-item');
    if (!buttons.length || !items.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var category = btn.getAttribute('data-filter');
        items.forEach(function (item) {
          var match = category === 'all' || item.getAttribute('data-category') === category;
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ---------------- Contact form ---------------- */
  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    var status = document.getElementById('form-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#cf-name');
      var email = form.querySelector('#cf-email');
      var message = form.querySelector('#cf-message');

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      if (!name.value.trim() || !emailOk || !message.value.trim()) {
        showStatus('Please fill in all fields with a valid email address.', 'error');
        return;
      }

      var subject = encodeURIComponent('Website enquiry from ' + name.value.trim());
      var bodyText = encodeURIComponent(message.value.trim() + '\n\nFrom: ' + name.value.trim() + ' <' + email.value.trim() + '>');
      window.location.href = 'mailto:support@bitway.ae?subject=' + subject + '&body=' + bodyText;
      showStatus('Your email client should open with the message pre-filled. If it does not, please send your message to support@bitway.ae directly.', 'success');
    });

    function showStatus(text, type) {
      if (!status) return;
      status.textContent = text;
      status.className = 'form-status is-visible ' + type;
    }
  }

  /* ---------------- Footer year ---------------- */
  function initYear() {
    var el = document.getElementById('footer-year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initSmoothScroll();
    initFaq();
    initCarousel();
    initNewsFilter();
    initContactForm();
    initYear();
  });
})();
