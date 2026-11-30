/**
 * Bright Minds Computing - Main JavaScript
 * Handles language toggling with localStorage persistence,
 * phone number copy / selection fallback, and mobile menu.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'bmc_language';
  var DEFAULT_LANG = 'si';

  // DOM Elements
  var htmlEl = document.documentElement;
  var langToggleBtn = document.getElementById('lang-toggle');
  var menuToggleBtn = document.getElementById('menu-toggle');
  var siteNav = document.getElementById('site-nav');
  var copyBtn = document.getElementById('btn-copy');
  var phoneEl = document.getElementById('phone-number');
  var copyTextEl = document.getElementById('copy-text');

  /**
   * Safe localStorage helper with try/catch
   */
  function getStoredLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Ignore write errors (e.g., private browsing mode quota)
    }
  }

  /**
   * Apply language to <html> tag
   * @param {string} lang - 'si' or 'en'
   */
  function setLanguage(lang) {
    if (lang !== 'si' && lang !== 'en') {
      lang = DEFAULT_LANG;
    }
    htmlEl.setAttribute('lang', lang);
    setStoredLang(lang);
  }

  /**
   * Initialize language preference
   */
  var initialLang = getStoredLang() || DEFAULT_LANG;
  setLanguage(initialLang);

  // Language toggle click handler
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', function () {
      var currentLang = htmlEl.getAttribute('lang') || DEFAULT_LANG;
      var newLang = currentLang === 'si' ? 'en' : 'si';
      setLanguage(newLang);
    });
  }

  /**
   * Mobile menu toggle
   */
  if (menuToggleBtn && siteNav) {
    menuToggleBtn.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      menuToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close menu when clicking nav link
    var navLinks = siteNav.querySelectorAll('.nav-link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        if (siteNav.classList.contains('is-open')) {
          siteNav.classList.remove('is-open');
          menuToggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (
        siteNav.classList.contains('is-open') &&
        !siteNav.contains(e.target) &&
        !menuToggleBtn.contains(e.target)
      ) {
        siteNav.classList.remove('is-open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        siteNav.classList.remove('is-open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
        menuToggleBtn.focus();
      }
    });
  }

  /**
   * Copy phone number functionality
   * Specification: "If copying fails, select the number"
   */
  if (copyBtn && phoneEl) {
    var copyTimeoutId = null;

    copyBtn.addEventListener('click', function () {
      var textToCopy = phoneEl.textContent.trim();

      function showFeedback() {
        var currentLang = htmlEl.getAttribute('lang') || DEFAULT_LANG;
        var feedbackMsg = currentLang === 'si' ? 'Copy සාර්ථකයි!' : 'Copied!';
        var originalHTML = copyTextEl ? copyTextEl.innerHTML : '';

        if (copyTextEl) {
          copyTextEl.textContent = feedbackMsg;
        }

        if (copyTimeoutId) {
          clearTimeout(copyTimeoutId);
        }

        copyTimeoutId = setTimeout(function () {
          if (copyTextEl) {
            copyTextEl.innerHTML = originalHTML;
          }
        }, 2200);
      }

      function selectFallback() {
        try {
          var range = document.createRange();
          range.selectNodeContents(phoneEl);
          var selection = window.getSelection();
          if (selection) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
        } catch (err) {
          // Fallback ignore
        }
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(textToCopy).then(
          function () {
            showFeedback();
          },
          function () {
            selectFallback();
          }
        );
      } else {
        selectFallback();
      }
    });
  }
})();
