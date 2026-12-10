(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var EMAIL = 'billi2k11@gmail.com';

    /* Theme -------------------------------------------------------------- */
    var themeToggle = document.getElementById('themeToggle');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
    }

    applyTheme(root.getAttribute('data-theme') || 'dark');

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
        });
    }

    /* Cover intro: start only once the portrait is decoded, so it never pops in mid-animation */
    var cover = document.querySelector('.cover');
    var coverImg = cover && cover.querySelector('.cover-portrait img');

    if (cover) {
        var started = false;
        var startIntro = function () {
            if (started) return;
            started = true;
            requestAnimationFrame(function () { cover.classList.add('is-ready'); });
        };

        if (coverImg && coverImg.decode) {
            coverImg.decode().then(startIntro, startIntro);
        } else {
            startIntro();
        }
        // On a slow connection, play the intro anyway rather than keep the cover empty
        setTimeout(startIntro, 2500);
    }

    /* Underline shaped like a 7, sized to the name ------------------------- */
    var seven = document.querySelector('.cover-seven');

    function drawSeven() {
        var name = seven.parentNode;
        var size = parseFloat(getComputedStyle(name).fontSize);
        var w = name.clientWidth;
        var stroke = Math.max(3, size * 0.022);
        var tail = size * 0.9;          // how far the tail drops
        var slant = tail * 0.3;         // how far it leans back, like the stem of a 7
        var h = tail + stroke;
        var start = size * 0.04;        // the name is pulled left by 0.04em; start under the B itself
        var path = seven.querySelector('path');

        seven.setAttribute('width', w);
        seven.setAttribute('height', h);
        seven.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        path.setAttribute('stroke-width', stroke.toFixed(1));
        path.setAttribute('d',
            'M' + start + ' ' + (stroke / 2) +
            ' H' + (w - stroke / 2) +
            ' L' + (w - stroke / 2 - slant) + ' ' + h);
    }

    if (seven) {
        drawSeven();
        if ('ResizeObserver' in window) {
            new ResizeObserver(drawSeven).observe(seven.parentNode);
        } else {
            window.addEventListener('resize', drawSeven);
        }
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

    /* Cover dateline: today in the Gregorian and Ethiopian calendars ------ */
    var gregEl = document.getElementById('gregDate');
    var ethEl = document.getElementById('ethDate');

    var ETH_MONTHS = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit',
        'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];

    // Gregorian date to Julian day number
    function toJdn(y, m, d) {
        var a = Math.floor((14 - m) / 12);
        var yy = y + 4800 - a;
        var mm = m + 12 * a - 3;
        return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) -
            Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    }

    // Julian day number to the Ethiopian calendar (13 months: 12 of 30 days, Pagume of 5 or 6)
    function toEthiopian(jdn) {
        var EPOCH = 1723856;
        var r = (jdn - EPOCH) % 1461;
        var n = (r % 365) + 365 * Math.floor(r / 1460);
        return {
            year: 4 * Math.floor((jdn - EPOCH) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
            month: Math.floor(n / 30) + 1,
            day: (n % 30) + 1
        };
    }

    if (gregEl && ethEl && window.Intl && Intl.DateTimeFormat.prototype.formatToParts) {
        var now = new Date();
        var parts = {};
        new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Africa/Addis_Ababa', year: 'numeric', month: 'numeric', day: 'numeric'
        }).formatToParts(now).forEach(function (p) { parts[p.type] = parseInt(p.value, 10); });

        var eth = toEthiopian(toJdn(parts.year, parts.month, parts.day));

        gregEl.textContent = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Africa/Addis_Ababa', day: 'numeric', month: 'long', year: 'numeric'
        }).format(now);
        gregEl.setAttribute('datetime', parts.year + '-' + String(parts.month).padStart(2, '0') + '-' + String(parts.day).padStart(2, '0'));
        ethEl.textContent = ETH_MONTHS[eth.month - 1] + ' ' + eth.day + ', ' + eth.year + ' EC';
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
