// components.js
// Builds and injects the shared navigation and footer into every page.
// Each HTML page only needs <div id="nav-root"></div> and <div id="footer-root"></div>.

(function () {
    'use strict';

    /** Pages shown in the main navigation */
    const NAV_PAGES = [
        { href: 'index.html',    label: 'Startseite' },
        { href: 'projekte.html', label: 'Projekte'   },
        { href: 'kontakt.html',  label: 'Kontakt'    },
    ];

    /** Derive the current filename from the URL path */
    function getCurrentPage() {
        const filename = window.location.pathname.split('/').pop();
        // Return 'index.html' for root paths like "/" or ""
        return filename || 'index.html';
    }

    /** Build a list of <li><a> items, marking the active page */
    function buildLinks(pages, currentPage) {
        return pages.map(({ href, label }) => {
            const active = href === currentPage ? ' class="active"' : '';
            return `<li><a href="${href}"${active}>${label}</a></li>`;
        }).join('\n                    ');
    }

    function buildNav(currentPage) {
        const desktopLinks = buildLinks(NAV_PAGES, currentPage);
        const mobileLinks  = buildLinks(
            [...NAV_PAGES, { href: 'impressum.html', label: 'Impressum' }],
            currentPage
        );

        return `
    <header class="app-bar" id="appBar">
        <div class="container app-bar-content">
            <div class="logo">
                <a href="index.html">
                    <img src="images/logo-icon.jpeg" alt="3D-Nobbi Logo" class="logo-img" fetchpriority="high">
                </a>
            </div>
            <nav class="desktop-nav">
                <ul>
                    ${desktopLinks}
                </ul>
            </nav>
            <div style="display: flex; align-items: center; gap: 8px;">
                <button class="theme-toggle" id="themeToggle" aria-label="Dunkelmodus umschalten">
                    <span class="material-icons" id="themeToggleIcon">dark_mode</span>
                </button>
                <button class="menu-toggle" id="menuToggle" aria-label="Menü öffnen">
                    <span class="material-icons">menu</span>
                </button>
            </div>
        </div>
    </header>
    <nav class="mobile-nav" id="mobileNav">
        <ul>
            ${mobileLinks}
        </ul>
    </nav>
    <div class="backdrop" id="navBackdrop"></div>`;
    }

    function buildFooter() {
        return `
    <footer class="footer">
        <div class="container footer-content">
            <div class="footer-brand">
                <img src="images/logo.png" alt="3D-Nobbi Logo" class="footer-logo" loading="lazy">
                <p class="footer-desc">Dein lokaler 3D-Druck Service für kreative und technische Lösungen.</p>
            </div>
            <div class="footer-links">
                <h4>Navigation</h4>
                <ul>
                    <li><a href="index.html">Startseite</a></li>
                    <li><a href="projekte.html">Projekte</a></li>
                    <li><a href="kontakt.html">Kontakt</a></li>
                </ul>
            </div>
            <div class="footer-legal">
                <h4>Rechtliches</h4>
                <ul>
                    <li><a href="impressum.html">Impressum / Datenschutz</a></li>
                </ul>
            </div>
        </div>
        <div class="footer-bottom">
            <div class="container">
                <p>&copy; <span id="year"></span> 3D-Nobbi. Alle Rechte vorbehalten.</p>
            </div>
        </div>
    </footer>`;
    }

    /** Theme Manager */
    function initTheme() {
        const themeToggle = document.getElementById('themeToggle');
        const themeToggleIcon = document.getElementById('themeToggleIcon');

        function getCurrentTheme() {
            const saved = localStorage.getItem('theme');
            if (saved) return saved;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        function updateUI(theme) {
            if (themeToggleIcon) {
                themeToggleIcon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
            }
            if (themeToggle) {
                themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Hellen Modus aktivieren' : 'Dunklen Modus aktivieren');
            }
        }

        const activeTheme = getCurrentTheme();
        updateUI(activeTheme);

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || getCurrentTheme();
                const next = current === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                localStorage.setItem('theme', next);
                updateUI(next);
            });
        }
    }

    // ── Inject components ─────────────────────────────────────────────────────
    // This script is loaded at the bottom of <body>, so all placeholder divs
    // already exist in the DOM when this runs – no async / DOMContentLoaded needed.

    const currentPage = getCurrentPage();

    const navRoot    = document.getElementById('nav-root');
    const footerRoot = document.getElementById('footer-root');

    if (navRoot)    navRoot.innerHTML    = buildNav(currentPage);
    if (footerRoot) footerRoot.innerHTML = buildFooter();

    initTheme();

})();
