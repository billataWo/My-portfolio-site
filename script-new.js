(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var EMAIL = '12mastwal@gmail.com';

    /* Theme -------------------------------------------------------------- */
    var themeToggle = document.getElementById('themeToggle');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
    }

    applyTheme(root.getAttribute('data-theme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
        });
    }

    /* Local time in Addis Ababa ------------------------------------------ */
    var clock = document.getElementById('addisTime');

    if (clock && window.Intl) {
        var formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Africa/Addis_Ababa',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });

        var tick = function () {
            var now = new Date();
            clock.textContent = formatter.format(now);
            clock.setAttribute('datetime', now.toISOString());
        };

        tick();
        setInterval(tick, 15000);
    }

    /* Mobile menu -------------------------------------------------------- */
    var menuToggle = document.getElementById('menuToggle');
    var navMenu = document.getElementById('navMenu');

    function setMenu(open) {
        if (!menuToggle || !navMenu) return;
        navMenu.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function () {
            setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
        });

        navMenu.addEventListener('click', function (e) {
            if (e.target.closest('.nav-link')) setMenu(false);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                menuToggle.focus();
            }
        });

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.nav')) setMenu(false);
        });
    }

    /* Nav border once the page scrolls ----------------------------------- */
    var nav = document.getElementById('nav');

    function onScroll() {
        if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Current section in the nav ----------------------------------------- */
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var sections = links
        .map(function (link) { return document.querySelector(link.getAttribute('href')); })
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = '#' + entry.target.id;
                links.forEach(function (link) {
                    var active = link.getAttribute('href') === id;
                    link.classList.toggle('is-active', active);
                    if (active) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach(function (section) { spy.observe(section); });
    }

    /* Reveal on scroll --------------------------------------------------- */
    var reveals = document.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        reveals.forEach(function (el) { revealObserver.observe(el); });
    }

    /* Count-up for the About figures ------------------------------------- */
    var statsBlock = document.querySelector('.stats');
    var numbers = document.querySelectorAll('.stat-number');

    function countUp(el) {
        var target = parseInt(el.getAttribute('data-target'), 10) || 0;
        var duration = 900;
        var start = null;

        function frame(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }

    if (statsBlock && numbers.length && !reduceMotion && 'IntersectionObserver' in window) {
        numbers.forEach(function (el) { el.textContent = '0'; });

        var statsObserver = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            numbers.forEach(countUp);
            statsObserver.disconnect();
        }, { threshold: 0.6 });

        statsObserver.observe(statsBlock);
    }

    /* Contact form: compose an email ------------------------------------- */
    var form = document.getElementById('contactForm');
    var note = document.getElementById('formNote');
    var defaultNote = note ? note.textContent : '';

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var firstInvalid = null;
            Array.prototype.forEach.call(form.elements, function (field) {
                if (!field.name) return;
                var ok = field.checkValidity() && field.value.trim() !== '';
                field.setAttribute('aria-invalid', ok ? 'false' : 'true');
                if (!ok && !firstInvalid) firstInvalid = field;
            });

            if (firstInvalid) {
                if (note) {
                    note.textContent = firstInvalid.type === 'email' && firstInvalid.value
                        ? 'Check the email address'
                        : 'Fill in every field to send';
                    note.classList.add('is-error');
                }
                firstInvalid.focus();
                return;
            }

            var data = new FormData(form);
            var body = data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('email');
            var href = 'mailto:' + EMAIL +
                '?subject=' + encodeURIComponent(data.get('subject')) +
                '&body=' + encodeURIComponent(body);

            if (note) {
                note.textContent = 'Opening your email app';
                note.classList.remove('is-error');
            }

            window.location.href = href;
        });

        form.addEventListener('input', function (e) {
            if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
                e.target.setAttribute('aria-invalid', 'false');
            }
            if (note && note.classList.contains('is-error') && !form.querySelector('[aria-invalid="true"]')) {
                note.textContent = defaultNote;
                note.classList.remove('is-error');
            }
        });
    }

    /* Footer year -------------------------------------------------------- */
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
