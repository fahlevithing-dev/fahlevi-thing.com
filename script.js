// Load EmailJS SDK for handling emails without backend
// SECURITY NOTE: Ensure you configure "Allowed Origins" in your EmailJS dashboard 
// to restrict usage of these keys to your specific domain (e.g., fahlevithing.com).
(function() {
    var script = document.createElement('script');
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3.12.1/dist/email.min.js";
    script.integrity = "sha384-VDbnsk/qjpIVHPQMkJiROI+vW/7cw0k8TFYVLUabm7EWoLEDwcXh09XQ6gQ86Y0B";
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
})();

// === SECURITY & BUG MONITOR ===
// Detector layer for a static site: catches runtime JS errors, broken
// resources, CSP violations (blocked injection attempts), clickjacking
// frames, and XSS probes in the URL, then reports each one to Google
// Analytics as an event. Capped and deduplicated so a single broken
// page cannot flood the analytics property.
(function () {
    var reported = {};
    var reportCount = 0;
    var MAX_REPORTS = 10;

    function report(eventName, params) {
        if (reportCount >= MAX_REPORTS) return;
        var key = eventName + '|' + (params.description || '');
        if (reported[key]) return;
        reported[key] = true;
        reportCount++;
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    }

    // --- BUG DETECTOR: runtime JS errors and failed resources ---
    window.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t !== window && (t.tagName === 'IMG' || t.tagName === 'SCRIPT' || t.tagName === 'LINK')) {
            report('resource_error', {
                description: (t.tagName + ' failed: ' + (t.src || t.href || '')).slice(0, 150),
                page: location.pathname
            });
            return;
        }
        report('js_error', {
            description: String(e.message || 'unknown error').slice(0, 150),
            source: ((e.filename || '') + ':' + (e.lineno || 0)).slice(0, 100),
            page: location.pathname
        });
    }, true);

    // --- BUG DETECTOR: unhandled promise rejections ---
    window.addEventListener('unhandledrejection', function (e) {
        var msg = e.reason && e.reason.message ? e.reason.message : String(e.reason);
        report('js_error', {
            description: ('Unhandled promise: ' + msg).slice(0, 150),
            page: location.pathname
        });
    });

    // --- FIREWALL DETECTOR: CSP violations (blocked script/style injections) ---
    document.addEventListener('securitypolicyviolation', function (e) {
        report('security_violation', {
            description: ('CSP blocked ' + e.violatedDirective + ': ' + (e.blockedURI || 'inline')).slice(0, 150),
            page: location.pathname
        });
    });

    // --- FIREWALL DETECTOR: clickjacking (site loaded inside a foreign iframe) ---
    // X-Frame-Options already blocks this at the header level on Cloudflare;
    // this is a fallback that also records the attempt.
    try {
        if (window.top !== window.self) {
            report('security_violation', {
                description: ('Page framed by: ' + (document.referrer || 'unknown')).slice(0, 150),
                page: location.pathname
            });
            window.top.location = window.self.location;
        }
    } catch (err) { /* cross-origin parent refused access; header already blocks rendering */ }

    // --- FIREWALL DETECTOR: XSS probes in the URL ---
    try {
        var q = decodeURIComponent(location.search + location.hash);
        if (q.length > 1 && /<script|javascript:|onerror\s*=|onload\s*=|<img|<svg|<iframe/i.test(q)) {
            report('security_violation', {
                description: ('Suspicious URL payload: ' + q).slice(0, 150),
                page: location.pathname
            });
            history.replaceState(null, '', location.pathname);
        }
    } catch (err) { /* malformed URI; nothing to clean */ }

    // --- Self-XSS warning for anyone opening the console ---
    if (window.console && console.log) {
        console.log('%cSTOP!', 'color:#B5404F;font-size:40px;font-weight:900;');
        console.log('%cThis console is for developers. If someone told you to copy-paste something here, it is a scam that could hijack your session. Close this panel.', 'font-size:13px;');
    }
})();

document.addEventListener('DOMContentLoaded', () => {

    // --- ACCESSIBILITY: SKIP TO CONTENT ---
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-to-content';
    skipLink.textContent = 'Skip to main content';
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Add id to main content area
    const mainContent = document.querySelector('main.content-area');
    if (mainContent) mainContent.id = 'main-content';

    // --- ACCESSIBILITY: ARIA LANDMARKS ---
    const header = document.querySelector('header.main-header');
    if (header) header.setAttribute('role', 'banner');

    const nav = document.querySelector('nav.navbar');
    if (nav) {
        nav.setAttribute('role', 'navigation');
        nav.setAttribute('aria-label', 'Main navigation');
    }

    const aside = document.querySelector('aside.sidebar-area');
    if (aside) {
        aside.setAttribute('role', 'complementary');
        aside.setAttribute('aria-label', 'Sidebar');
    }

    const footer = document.querySelector('footer');
    if (footer) footer.setAttribute('role', 'contentinfo');

    const searchForm = document.querySelector('.search-box form');
    if (searchForm) {
        searchForm.setAttribute('role', 'search');
        searchForm.setAttribute('aria-label', 'Search articles');
        const searchInput = searchForm.querySelector('input[type="text"]');
        if (searchInput) searchInput.setAttribute('aria-label', 'Search');
    }

    // --- ACCESSIBILITY: ARIA-EXPANDED ON HAMBURGER ---
    const hamburgerBtn = document.querySelector('.hamburger');
    if (hamburgerBtn) {
        hamburgerBtn.setAttribute('role', 'button');
        hamburgerBtn.setAttribute('aria-label', 'Open navigation menu');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        hamburgerBtn.setAttribute('aria-controls', 'nav-links');
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) navLinks.id = 'nav-links';

        // ARIA state is managed by the toggle handler below
    }

    // --- SECURITY: FRAME BUSTING (Prevent Clickjacking) ---
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }
    
    // --- DYNAMIC TEXT UPDATE: Change "My Portfolio" to "Portfolio" ---
    const portfolioNavLink = document.getElementById('portfolio-nav');
    if (portfolioNavLink) {
        // Iterate through child nodes to replace only the text content,
        // preserving any potential icons within the link.
        for (const node of portfolioNavLink.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().toLowerCase() === 'my portfolio') {
                node.textContent = 'Portfolio';
                break; // Exit loop once text is replaced
            }
        }
    }

    // --- HEADER PRE-TITLE INJECTION ---
    const brandName = document.querySelector('.brand-name');
    if (brandName) {
        const preTitle = document.createElement('div');
        preTitle.className = 'pre-title';
        preTitle.textContent = 'you know nothing, reza?';
        brandName.parentNode.insertBefore(preTitle, brandName);

    }

    // --- DARK MODE TOGGLE ---
    const navWrapper = document.querySelector('.nav-wrapper');
    if (navWrapper) {
        // Create Toggle Button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'theme-toggle';
        toggleBtn.setAttribute('aria-label', 'Toggle Dark Mode');
        toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        
        // Insert before hamburger or search box
        const hamburger = document.querySelector('.hamburger');
        if (hamburger) {
            navWrapper.insertBefore(toggleBtn, hamburger);
        } else {
            navWrapper.appendChild(toggleBtn);
        }

        // Default: light. Night mode = dark.
        const currentTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (currentTheme === 'dark' || (!currentTheme && prefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        }

        // Toggle Logic
        toggleBtn.addEventListener('click', () => {
            document.documentElement.classList.add('theme-transition');
            
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (isDark) {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
            }
            
            setTimeout(() => {
                document.documentElement.classList.remove('theme-transition');
            }, 500);
        });
    }

    // --- HEADER SCROLL EFFECT ---
    const mainHeader = document.querySelector('.main-header');
    const _preTitle = document.querySelector('.pre-title');
    if (mainHeader) {
        let _scrollTicking = false;
        let _headerScrolled = false;
        window.addEventListener('scroll', () => {
            if (!_scrollTicking) {
                requestAnimationFrame(() => {
                    const y = window.scrollY;
                    // Hysteresis: add scrolled at 80px, remove only below 40px
                    // prevents rapid toggling when hovering near threshold
                    if (!_headerScrolled && y > 80) {
                        _headerScrolled = true;
                        mainHeader.classList.add('scrolled');
                    } else if (_headerScrolled && y < 40) {
                        _headerScrolled = false;
                        mainHeader.classList.remove('scrolled');
                    }
                    if (_preTitle) _preTitle.classList.toggle('hidden', y > 20);
                    _scrollTicking = false;
                });
                _scrollTicking = true;
            }
        }, { passive: true });
    }

    // --- EMAILJS CONFIGURATION ---
    // Register at https://www.emailjs.com/ to get these keys.
    // Create a Service (e.g., Gmail) and two Templates (one for Contact, one for Subscription).
    const EMAIL_PUBLIC_KEY = "lfs3BUQP3cUUT5ir6"; 
    const EMAIL_SERVICE_ID = "service_ner42la"; 
    // Menggunakan template subscription yang sudah aktif karena template contact sebelumnya tidak ditemukan
    const EMAIL_TEMPLATE_CONTACT = "template_uvo492o"; 
    const EMAIL_TEMPLATE_SUB = "template_uvo492o"; 

    const sendEmail = (templateId, params, btnElement) => {
        if (!window.emailjs) {
            alert("Email service is loading. Please try again in a few seconds.");
            return Promise.reject("EmailJS not loaded");
        }
        const originalText = btnElement.innerText;
        btnElement.innerText = "Sending...";
        btnElement.disabled = true;

        // Explicitly initialize EmailJS to ensure Public Key is recognized
        emailjs.init(EMAIL_PUBLIC_KEY);
        return emailjs.send(EMAIL_SERVICE_ID, templateId, params)
            .finally(() => {
                btnElement.innerText = originalText;
                btnElement.disabled = false;
            });
    };

    // --- FULLSCREEN OVERLAY MENU ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    const _fmT = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
    const _fmPlaceholder = (_fmT && _fmT.searchPlaceholder) || 'Search...';
    const _fmNavHtml = navLinks ? navLinks.innerHTML : '';

    const fullscreenMenu = document.createElement('div');
    fullscreenMenu.className = 'fullscreen-menu';
    fullscreenMenu.setAttribute('role', 'dialog');
    fullscreenMenu.setAttribute('aria-modal', 'true');
    fullscreenMenu.setAttribute('aria-label', 'Navigation menu');
    fullscreenMenu.innerHTML = `
        <button class="fm-close" aria-label="Close menu"><i class="fas fa-times"></i></button>
        <nav class="fm-nav">
            <ul>${_fmNavHtml}</ul>
        </nav>
        <div class="fm-search">
            <form role="search" aria-label="Search articles">
                <input type="text" placeholder="${_fmPlaceholder}" aria-label="Search articles">
                <button type="submit" aria-label="Submit search"><i class="fa-solid fa-magnifying-glass"></i></button>
            </form>
        </div>`;
    document.body.appendChild(fullscreenMenu);

    const fmForm = fullscreenMenu.querySelector('form');
    if (fmForm) {
        fmForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = fmForm.querySelector('input').value.trim();
            if (q) window.location.href = `/search?q=${encodeURIComponent(q.toLowerCase())}`;
        });
    }

    function openMenu() {
        fullscreenMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
        const icon = hamburger && hamburger.querySelector('i');
        if (icon) { icon.classList.remove('fa-bars'); icon.classList.add('fa-times'); }
        if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
        setTimeout(() => { const inp = fullscreenMenu.querySelector('input'); if (inp) inp.focus(); }, 350);
    }

    function closeMenu() {
        fullscreenMenu.classList.remove('active');
        document.body.style.overflow = '';
        if (mainHeader) mainHeader.classList.remove('menu-open');
        const icon = hamburger && hamburger.querySelector('i');
        if (icon) { icon.classList.add('fa-bars'); icon.classList.remove('fa-times'); }
        if (hamburger) {
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-label', 'Open navigation menu');
        }
    }

    const fmClose = fullscreenMenu.querySelector('.fm-close');
    if (fmClose) fmClose.addEventListener('click', closeMenu);

    if (hamburger) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            fullscreenMenu.classList.contains('active') ? closeMenu() : openMenu();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && fullscreenMenu.classList.contains('active')) closeMenu();
    });

    fullscreenMenu.addEventListener('click', (e) => {
        const portfolioLink = e.target.closest('a[href="/#show-portfolio"]');
        if (portfolioLink) {
            e.preventDefault();
            closeMenu();
            const overlay = document.querySelector('.portfolio-overlay');
            if (overlay) overlay.classList.add('active');
            else window.location.href = '/#show-portfolio';
            return;
        }
        const navLink = e.target.closest('.fm-nav a');
        if (navLink) closeMenu();
    });

   // --- SEARCH FUNCTIONALITY ---
    const searchForms = document.querySelectorAll('.search-box form');
    searchForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input');
            const query = input.value.trim();
            if (query) {
                window.location.href = `/search?q=${encodeURIComponent(query.toLowerCase())}`;
            }
        });
    });

    // --- LIVE SEARCH AUTOCOMPLETE ---
    (function () {
        var escH = function(s) {
            return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        };
        var escRe = function(s) { return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); };
        var hi = function(text, q) {
            return escH(text).replace(new RegExp(escRe(escH(q)),'gi'), function(m){ return '<mark>'+m+'</mark>'; });
        };

        document.querySelectorAll('.search-box').forEach(function(box) {
            var sug = document.createElement('div');
            sug.className = 'search-suggestions';
            sug.hidden = true;
            box.appendChild(sug);

            var input = box.querySelector('input[type="text"]');
            if (!input) return;
            var timer;

            function show(q) {
                var lower = q.toLowerCase();
                var posts = window.allPosts || [];
                var hits = posts.filter(function(p) {
                    return p.title.toLowerCase().includes(lower) ||
                           p.category.toLowerCase().includes(lower) ||
                           p.excerpt.toLowerCase().includes(lower);
                }).slice(0, 6);

                if (!hits.length) {
                    sug.innerHTML = '<div class="sug-empty">No results for &ldquo;<strong>' + escH(q) + '</strong>&rdquo;</div>';
                } else {
                    sug.innerHTML = hits.map(function(p) {
                        return '<a class="sug-item" href="/' + p.url + '"><span class="sug-cat">' +
                               escH(p.category) + '</span><span class="sug-title">' +
                               hi(p.title, lower) + '</span></a>';
                    }).join('') +
                    '<a class="sug-all" href="/search?q=' + encodeURIComponent(q) +
                    '"><i class="fa-solid fa-magnifying-glass"></i>&ensp;See all results for &ldquo;<strong>' +
                    escH(q) + '</strong>&rdquo;</a>';
                }
                sug.hidden = false;
            }

            input.addEventListener('input', function() {
                clearTimeout(timer);
                var q = input.value.trim();
                if (q.length < 2) { sug.hidden = true; return; }
                timer = setTimeout(function(){ show(q); }, 150);
            });

            input.addEventListener('focus', function() {
                if (input.value.trim().length >= 2) show(input.value.trim());
            });

            input.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') { sug.hidden = true; }
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    var first = sug.querySelector('.sug-item, .sug-all');
                    if (first) first.focus();
                }
            });

            sug.addEventListener('keydown', function(e) {
                var items = Array.from(sug.querySelectorAll('.sug-item, .sug-all'));
                var i = items.indexOf(document.activeElement);
                if (e.key === 'ArrowDown' && i < items.length - 1) { e.preventDefault(); items[i+1].focus(); }
                if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) items[i-1].focus(); else input.focus(); }
                if (e.key === 'Escape') { sug.hidden = true; input.focus(); }
            });

            document.addEventListener('click', function(e) {
                if (!box.contains(e.target)) sug.hidden = true;
            });
        });
    }());

    // --- PORTFOLIO OVERLAY LOGIC ---
    // Inject Overlay HTML
    const overlayHTML = `
        <div id="portfolio-overlay" class="portfolio-overlay">
            <div class="close-overlay">&times;</div>
            <div class="overlay-content">
                <h2 class="overlay-title">Portfolio</h2>
                <div class="overlay-divider"></div>
                <div class="portfolio-grid">
                    <a href="bbca-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">BBCA</span>
                            <span class="stock-cat">Banking</span>
                        </span>
                        <span class="stock-name">Bank Central Asia</span>
                    </a>
                    <a href="pwon-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">PWON</span>
                            <span class="stock-cat">Property Developer</span>
                        </span>
                        <span class="stock-name">Pakuwon Jati</span>
                    </a>
                    <a href="dkft-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">DKFT</span>
                            <span class="stock-cat">Nickel Mining</span>
                        </span>
                        <span class="stock-name">Central Omega</span>
                    </a>
                    <a href="sril-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">SRIL</span>
                            <span class="stock-cat">Textile & Garment</span>
                        </span>
                        <span class="stock-name">Sri Rejeki Isman</span>
                    </a>
                    <a href="adro-admr-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">ADRO &amp; ADMR</span>
                            <span class="stock-cat">Energy & Minerals</span>
                        </span>
                        <span class="stock-name">Adaro Group</span>
                    </a>
                    <a href="cita-analysis.html" class="portfolio-card">
                        <span class="stock-code-row">
                            <span class="stock-code">CITA</span>
                            <span class="stock-cat">Bauxite Mining</span>
                        </span>
                        <span class="stock-name">Cita Mineral</span>
                    </a>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', overlayHTML);

    const portfolioNav = document.getElementById('portfolio-nav');
    const overlay = document.getElementById('portfolio-overlay');
    const closeBtn = document.querySelector('.close-overlay');
    const overlayLinks = document.querySelectorAll('.overlay-content a');
 
    if (portfolioNav && overlay && closeBtn) {
        const openPortfolioOverlay = () => overlay.classList.add('active');
        const closePortfolioOverlay = () => {
            overlay.classList.remove('active');
            // Membersihkan hash dari URL setelah overlay ditutup untuk UX yang lebih baik
            if (window.location.hash === '#show-portfolio') {
                history.pushState("", document.title, window.location.pathname + window.location.search);
            }
        };
 
        // 1. Logika saat link navigasi portfolio diklik
        portfolioNav.addEventListener('click', (e) => {
            // Jika sudah di homepage, jangan navigasi, cukup buka overlay.
            const isHomePage = window.location.pathname.endsWith('/') || window.location.pathname.toLowerCase().endsWith('index.html');
            if (isHomePage) {
                e.preventDefault();
                openPortfolioOverlay();
            }
            // Jika di halaman lain, biarkan link mengarahkan ke index.html#show-portfolio
        });
 
        // 2. Logika untuk menutup overlay
        closeBtn.addEventListener('click', closePortfolioOverlay);
        overlayLinks.forEach(link => {
            link.addEventListener('click', closePortfolioOverlay);
        });
 
        // 3. Cek URL saat halaman dimuat untuk membuka overlay jika ada hash
        if (window.location.hash === '#show-portfolio') {
            openPortfolioOverlay();
        }
    }

    // --- FOOTER QUOTE ---
    const footerSocials = document.querySelector('.footer-socials');
    if (footerSocials) {
        const quoteEl = document.createElement('div');
        quoteEl.className = 'footer-quote';
        quoteEl.innerHTML = `<span class="footer-quote-phrase">we know nothing.</span><span class="footer-quote-text">"what we know is a drop, what we don't know is an ocean"</span><span class="footer-quote-author">- often attributed to Isaac Newton</span>`;
        footerSocials.parentNode.insertBefore(quoteEl, footerSocials);
    }

    // --- DYNAMIC POSTS & PAGINATION LOGIC ---
    
    // 1. Centralized Post Data
    const allPosts = [
        {
            title: "Size Is Not Depth: MSCI, Rating Agencies and the Trust Gap (Part 2 of 2)",
            url: "size-is-not-depth-msci-trust-gap",
            category: "POLITICAL ECONOMY",
            date: "November 1, 2026",
            excerpt: "The US equity market is about 70 times the size of Indonesia's. Part 2 of 2: how deep each market really is, how MSCI decides where a market belongs, and why October 2026 became a trust crisis for Indonesia's exchange.",
            image: "images/idx-building.jpg"
        },
        {
            title: "Born Under a Tree, Born in a Colony (Part 1 of 2)",
            url: "born-under-a-tree-born-in-a-colony",
            category: "POLITICAL ECONOMY",
            date: "November 1, 2026",
            excerpt: "Wall Street was born from a crisis of trust in 1792. The Indonesia Stock Exchange was born from a colonial plantation economy in 1912. Part 1 of 2: how the two exchanges actually came to be, checked against primary sources.",
            image: "images/charging-bull.jpg"
        },
        {
            title: "From a Diner Booth to Trillions: How Venture Capital Built Nvidia",
            url: "from-a-diner-booth-to-trillions",
            category: "INVESTMENT",
            date: "October 31, 2026",
            excerpt: "Three engineers, a Denny's booth, and $40,000. How Nvidia nearly went bankrupt twice before venture capital, a Sega bailout, and a bet on AI turned it into one of the most valuable companies in history.",
            image: "images/nvidia.jpg"
        },
        {
            title: "Whalers, Generals, and Broadway Angels: The Curious Birth of Startup Investing",
            url: "whalers-generals-and-broadway-angels",
            category: "INVESTMENT",
            date: "October 30, 2026",
            excerpt: "From a queen's gamble on Columbus to whaling ships, a French general, and a Broadway word for angels: the 500-year history behind the venture capital industry that built Apple, Google, and Nvidia.",
            image: "images/anglelvc.jpeg"
        },
        {
            title: "When Developed Nations Struggle: The Cost-of-Living Protests and What They Mean for Us",
            url: "when-developed-nations-struggle",
            category: "POLITICAL ECONOMY",
            date: "October 25, 2026",
            excerpt: "Europe's cost-of-living protests just drew crowds across five countries in one weekend. Why interest rates and AI are the same warning sign developing countries like Indonesia cannot afford to ignore.",
            image: "images/riots.webp"
        },
        {
            title: "When the Watchdog Waits for a Foreign Whistle",
            url: "watchdog-waits-for-foreign-whistle",
            category: "POLITICAL ECONOMY",
            date: "October 18, 2026",
            excerpt: "OJK fined DSSA, BREN and CUAN Rp2.1 trillion less than a day after MSCI proposed demoting Indonesia to Standalone status. The order of events, and the two years OJK sat on the same evidence, say the pressure came from New York, not Jakarta.",
            image: "images/bei.jpeg"
        },
        {
            title: "Five Times Cheaper Is Not the Same as Cheap: Haji Isam's Rp2,588 Bet on Bayan Resources (BYAN)",
            url: "byan-analysis",
            category: "STOCK ANALYSIS",
            date: "October 12, 2026",
            excerpt: "Haji Isam paid Rp2,588 a share for 30.25% of Bayan Resources (BYAN), a steep discount to the Rp13,000 screen price. A look at why that discount is misleading, and what the deal price really implies.",
            image: "images/coal.jpg"
        },
        {
            title: "Kelong Country: Malaysia, Singapore and the Long Shadow of Match-Fixing",
            url: "kelong-country",
            category: "SUKASUKA",
            date: "October 2, 2026",
            excerpt: "Malaysia beat Singapore 6-0 in the FIFA ASEAN Cup, and the old word kelong came to mind at once. A personal, honest look at why the suspicion is there, why the evidence is still thin, and why only FIFA could actually settle it.",
            image: "images/malaysg.webp"
        },
        {
            title: "Redeemed from the Pawnshop: How the Hartonos Trusted Mirwan Suwarso to Build Como",
            url: "redeemed-from-the-pawnshop",
            category: "INVESTMENT",
            date: "September 19, 2026",
            excerpt: "The Hartono family paid under Rp5 billion for a bankrupt Italian club and reached the Champions League within seven years, not by outspending anyone, but by trusting one person to run it and staying out of the way.",
            image: "images/como.jpg"
        },
        {
            title: "Yellow Bourbon, and Coldplay",
            url: "yellow-bourbon-and-coldplay",
            category: "SUKASUKA",
            date: "September 12, 2026",
            excerpt: "A cup of Sukahurip Yellow Bourbon, Coldplay's Yellow playing in the background, and the pattern the two share: what lasts is rarely what was loudest at the start.",
            image: "images/yellow.jpeg"
        },
        {
            title: "The Bank That Came Back: BCA and the Long Road from May 1998",
            url: "bbca-analysis",
            category: "STOCK ANALYSIS",
            date: "September 6, 2026",
            excerpt: "BCA survived a 1998 bank run and state takeover to become Indonesia's largest listed company, built on the cheapest, stickiest deposit base in the market. A look at the quality, and the price now attached to it.",
            image: "images/bbca.png"
        },
        {
            title: "What the Fuck Is Love",
            url: "what-the-fuck-is-love",
            category: "SELF REFLECTION",
            date: "September 4, 2026",
            excerpt: "On the kind of love you cannot explain, and would not want to. A reflection on gratitude, gift, and letting love be what it is.",
            image: "images/love.jpeg"
        },
        {
            title: "Broken Paper of Me",
            url: "broken-paper-of-me",
            category: "SELF REFLECTION",
            date: "September 4, 2026",
            excerpt: "A reflection on looking for someone made of the same recycled, textured paper, not a perfect canvas.",
            image: ""
        },
        {
            title: "I Was Never a Blank Page",
            url: "i-was-never-a-blank-page",
            category: "SELF REFLECTION",
            date: "September 4, 2026",
            excerpt: "A lesson learned on being shredded and remade. Not a blank page, but paper that gets to be made twice.",
            image: ""
        },
        {
            title: "Bitcoin: When Scarcity Becomes a Mathematical Claim",
            url: "bitcoin-mathematical-scarcity",
            category: "INVESTMENT",
            date: "August 23, 2026",
            excerpt: "Bitcoin's 21 million cap and gold's geological scarcity earn trust the same way, but the trust itself is relocated, not eliminated. Warren Buffett's rat poison squared and $25 quotes fact-checked against CNBC.",
            image: "images/bitcoin.png"
        },
        {
            title: "The Currency We Use and the Metal We Bury",
            url: "gold-vs-currency-trust",
            category: "INVESTMENT",
            date: "August 22, 2026",
            excerpt: "Paper money and gold earn trust from opposite qualities: one from circulation, the other from staying inert. Why Warren Buffett refuses to own gold, fact-checked against his 2011 Berkshire letter and the real origin of his famous Mars quote.",
            image: "images/money.jpeg"
        },
        {
            title: "Independence Is a Structure, Not a Signature",
            url: "central-bank-independence",
            category: "POLITICAL ECONOMY",
            date: "July 27, 2026",
            excerpt: "Turkey fired its central bank governor and paid with 85 percent inflation. Argentina turned its central bank into a printing press. America's Fed held. What actually protects central bank independence is not a signature; it is a structure.",
            image: "images/bi.jpeg"
        },
        {
            title: "The 30-Day Fix: Can Indonesia's Free Meals Program Reform Itself?",
            url: "mbg-30-day-fix",
            category: "MACRO-ECONOMICS",
            date: "July 22, 2026",
            excerpt: "Eighteen months into Indonesia's most ambitious social program, President Prabowo has given BGN thirty days to overhaul MBG's governance. What happens in that window will determine whether the program survives as a credible investment in human capital.",
            image: "images/masbahlilganteng.avif"
        },
        {
            title: "Money That Outlives Its Source: The Quiet Logic of Sovereign Wealth Funds",
            url: "danantara",
            category: "INVESTMENT",
            date: "July 2, 2026",
            excerpt: "Most of Norway's sovereign wealth was never under the seabed; it was created by markets, by capital planted early and left alone to grow. That fact is the entire argument for sovereign wealth funds, and the right lens for judging Danantara.",
            image: "images/danantara.jpeg",
            featured: true
        },
        {
            title: "The Tesla Playbook",
            url: "tesla-playbook",
            category: "INVESTMENT",
            date: "June 13, 2026",
            excerpt: "Tesla is worth $1.5 trillion on shrinking profits. This is the playbook (older than GoTo, older than Uber, written first by Amazon) that lets a company command a valuation priced years ahead of its earnings.",
            image: "images/tesla.jpeg"
        },
        {
            title: "Is SpaceX Following Gojek's Playbook?",
            url: "spacex-gojek-playbook",
            category: "INVESTMENT",
            date: "June 12, 2026",
            excerpt: "SpaceX raised $75 billion at a $1.77 trillion valuation while disclosing a $4.9 billion loss. Indonesia watched a strikingly similar playbook with GoTo in 2022. The two stories rhyme, but they diverge in ways that matter.",
            image: "images/spacex.jpg"
        },
        {
            title: "How Gojek Got Big by Selling the Next Round, Not the Next Profit",
            url: "how-gojek-got-big",
            category: "INVESTMENT",
            date: "June 10, 2026",
            excerpt: "Gojek lost money almost every year yet grew from a $1.3B valuation to $31B at IPO. Here is how a startup sells the next round, not the next profit, and what Amazon's story actually teaches.",
            image: "images/gojek.png"
        },
        {
            title: "Why Do Employees Need a Pension Fund If They Can Build One Themselves?",
            url: "pension-fund-diy",
            category: "INVESTMENT",
            date: "May 30, 2026",
            excerpt: "When it comes to investment returns, a disciplined employee today can get remarkably close to what a professional pension fund delivers, and sometimes do better. But matching its certainty is the part that's genuinely difficult.",
            image: "images/pensionfunds.jpeg"
        },
        {
            title: "Echoes Beneath the Thames: How a 3.2-mile experiment in 1890 London built the operating system of the modern city",
            url: "echoes-beneath-the-thames",
            category: "URBAN HISTORY",
            date: "May 23, 2026",
            excerpt: "On 4 November 1890, the City & South London Railway became the first deep-level electric tube railway in the world. Within a century, more than two hundred cities on six continents would be built around its logic.",
            image: "images/thethames.jpeg",
            thumbPosition: "center 40%"
        },
        {
            title: "Echoes of the New Order: Why Indonesia's New Export Body Stirs Old Anxieties in the Capital Market",
            url: "echoes-of-the-new-order",
            category: "POLITICAL ECONOMY",
            date: "May 22, 2026",
            excerpt: "On 20 May 2026, President Prabowo Subianto used his state-of-the-economy address to the House (DPR) to unveil a new Government Regulation on the Governance of Natural-Resource Exports.",
            image: "images/bppc.png",
            thumbPosition: "50% 10%"
        },
        {
            title: "Executive Summary: Indonesia's Macroeconomic Positioning in the G20 (Q1 2026)",
            url: "indonesia-macroeconomic-g20-2026",
            category: "MACRO-ECONOMICS",
            date: "May 17, 2026",
            excerpt: "Indonesia opened 2026 with solid first-quarter results: year-on-year (YoY) GDP growth reached 5.61%, inflation remained well-contained, and Foreign Direct Investment (FDI) inflows held strong.",
            image: "images/ihsg5thn.jpeg"
        },
        {
            title: "Part 3 of 3: The Age of Levers, How FC Barcelona Mortgaged Its Future",
            url: "fcb-part-3",
            category: "POLITICAL ECONOMY",
            date: "April 3, 2026",
            excerpt: "In the summer of 2021, Joan Laporta returned to the FC Barcelona presidency with a mandate that would have seemed almost paradoxical to the club's founders: to save a democratic, member-owned institution by deploying the financial instruments of Wall Street.",
            image: "images/fcbpart3.jpeg"
        },
        {
            title: "Part 2 of 3: From the Blank Jersey to Qatar Airways, Commercial Pivot",
            url: "fcb-part-2",
            category: "POLITICAL ECONOMY",
            date: "April 3, 2026",
            excerpt: "In the spring of 2009, FC Barcelona played football that many who witnessed it still struggle to describe in purely sporting terms. The club was at the apex of a philosophy: tiki-taka possession, pressed with geometric precision...",
            image: "images/fcbpart2.png"
        },
        {
            title: "Part 1 of 3: \"More Than a Club\", How FC Barcelona Was Built as a Democratic Institution",
            url: "fcb-part-1",
            category: "POLITICAL ECONOMY",
            date: "April 3, 2026",
            excerpt: "There is a phrase in Catalan, Més que un club, that FC Barcelona has carried for over half a century. Translated, it means \"More than a club.\" But what does that actually mean? How does a football club transcend the sport itself...",
            image: "images/fcbpart1.jpg"
        },
        {
            title: "The WIFI Chronicles: A Journey of Conviction, Caution, and Market Timing",
            url: "wifi-chronicles",
            category: "STOCK ANALYSIS",
            date: "March 30, 2026",
            excerpt: "My journey with WIFI (PT Solusi Sinergi Digital Tbk.) began with a simple quantitative screen on Stockbit. I was searching for undervalued gems, and WIFI caught my eye with its low PBV and PE ratios...",
            image: "images/wifi.png"
        },
        {
            title: "MBG Part 5: The Grand Vision & Long-Term Impacts",
            url: "mbg-part-5",
            category: "MACRO-ECONOMICS",
            date: "March 18, 2026",
            excerpt: "If Indonesia successfully navigates the current implementation hurdles and achieves a 'zero mistake' operational state, the MBG program transforms into a powerful engine for national restructuring...",
            image: "images/mbg.jpg" 
        },
        {
            title: "MBG Part 4: Safety, Quality, and the \"Zero Mistake\" Mandate",
            url: "mbg-part-4",
            category: "MACRO-ECONOMICS",
            date: "March 18, 2026",
            excerpt: "As Indonesia moves toward its ambitious goal of serving over 82.9 million beneficiaries by 2029, the National Nutrition Agency (BGN) has had to confront immediate systemic failures...",
            image: "images/mbg.jpg" 
        },
        {
            title: "MBG Part 3: Navigating the Implementation Minefield",
            url: "mbg-part-3",
            category: "MACRO-ECONOMICS",
            date: "March 18, 2026",
            excerpt: "While the vision of a universal school meal program is theoretically 'genius,' the transition from policy paper to a child’s plate is fraught with systemic obstacles...",
            image: "images/mbg.jpg" 
        },
        {
            title: "MBG Part 2: The Nutritional Gap & Per Capita Consumption",
            url: "mbg-part-2",
            category: "MACRO-ECONOMICS",
            date: "March 18, 2026",
            excerpt: "To understand why a national school meal program is hailed as a 'genius' intervention, one must examine the empirical data regarding what actually reaches the plates of citizens...",
            image: "images/mbg.jpg" 
        },
        {
            title: "Program Makan Bergizi Gratis (MBG): The “Genius” Initiative Facing Implementation Challenges",
            url: "mbg-genius-initiative",
            category: "MACRO-ECONOMICS",
            date: "March 18, 2026",
            excerpt: "School nutrition policies have evolved from simple public health interventions into strategic pillars for human capital development and geopolitical stability. Globally, providing school meals is no longer just an act of philanthropy...",
            image: "images/mbg.jpg" 
        },
        {
            title: "The Glitch in the Archive",
            url: "glitch-in-the-archive",
            category: "POETRY",
            date: "February 10, 2026",
            excerpt: "The archive grows heavier by the hour. New lines of code, fresh paragraphs, Another article was pushed to the live server. The index page scrolls endlessly down, A monument of sudden, manic focus.",
            image: "" 
        },
         {
            title: "The Portfolio War – A Deep Dive into Hajj Fund Strategies (Malaysia vs. Indonesia)",
            url: "hajj-fund-portfolio-war",
            category: "POLITICAL ECONOMY",
            date: "February 8, 2026",
            excerpt: "While Part 1 explored institutional structures, Part 2 dissects balance sheets. Malaysia’s TH operates as a diversified multi-asset endowment, while Indonesia’s BPKH functions closer to a sovereign debt accumulator.",
            image: "" 
        },
        {
            title: "Pilgrimage and Political Economy: A Comparative Analysis of Hajj Fund Management in Malaysia and Indonesia",
            url: "hajj-fund-management",
            category: "POLITICAL ECONOMY",
            date: "February 8, 2026",
            excerpt: "First-Mover Advantage: Malaysia’s Tabung Haji (TH) has a 50-year head start, allowing it to build a vertically integrated ecosystem. Indonesia’s BPKH is currently shifting from a passive 'saver' strategy to an active 'investor' strategy.",
            image: "" 
        },
        {
            title: "Beyond Survival: Why IKN (Nusantara) is Not Just an Option, It is an Evolution",
            url: "nusantara-evolution",
            category: "MACRO-ECONOMICS",
            date: "February 7, 2026",
            excerpt: "Viewing the Capital City of Nusantara (IKN) solely as a political project is a missed analysis. From a macroeconomic perspective, this project represents a massive national 'Capital Expenditure' (CapEx) designed to lower the 'operational costs' of a Jakarta-centric economy.",
            image: ""
        },
        {
            title: "The Archipelago’s Black Gold: A Narrative of Character Over Quantity",
            url: "archipelago-black-gold",
            category: "INVESTMENT",
            date: "February 1, 2026",
            excerpt: "This is the story of the \"Black Gold\" from the Nusantara. A story proving that in the vast world of coffee, Indonesia does not chase quantity; it chases character.",
            image: "images/fore.jpeg" 
        },
        {
            title: "Gold as the Harbinger: A Century of Commodity Cycles (1928–2026)",
            url: "gold-harbinger",
            category: "INVESTMENT",
            date: "January 31, 2026",
            excerpt: "History reveals a persistent pattern in macro-finance: Gold is rarely just a shiny rock; it is the \"canary in the coal mine.\" Since 1928, major upward revaluations in Gold have almost invariably preceded a broader secular bull market in commodities.",
            image: "images/goldprice.jpeg"
        },
        {
            title: "Investment Insight: PT Cita Mineral Investindo Tbk (CITA) – Beyond Bauxite Mining",
            url: "cita-analysis",
            category: "STOCK ANALYSIS",
            date: "January 30, 2026",
            excerpt: "As global aluminum prices reached a 4-year high in January 2026, CITA is positioned as a unique play in the metals sector. While often categorized solely as an upstream bauxite miner, CITA’s true profitability is now driven by its downstream \"money machines\" through associate entities (WHW and KAI), rather than just raw ore sales.",
            image: "images/citathumbnail.jpeg"
        },
        {
            title: "Understanding Today’s Sharp IHSG Decline: A Rational Guide for Investors",
            url: "ihsg-decline",
            category: "MARKET UPDATE",
            date: "January 28, 2026",
            excerpt: "Today’s sharp decline in the IHSG may feel unsettling, especially for new investors still adapting to market fluctuations. Seeing a portfolio turn red simultaneously often raises concern. However, understanding the actual mechanics behind this drop is the first step toward becoming a confident and disciplined investor.",
            image: "images/ihsgthumbnail.jpeg"
        },
        {
            title: "The Miracle of the \"Modest\" 20 Percent",
            url: "miracle-of-20-percent",
            category: "INVESTMENT",
            date: "January 27, 2026",
            excerpt: "Historically (from 1965 to 2023), Berkshire Hathaway has achieved a Compound Annual Growth Rate (CAGR) of approximately 19.8%. While this figure may seem modest compared to the \"anomalies\" of short-term trading gains, it is extraordinary for the following three reasons...",
            image: "images/buffet.jpeg"
        },
        {
            title: "How China Could Win Against The US",
            url: "china-ai-race",
            category: "TECHNOLOGY",
            date: "January 15, 2026",
            excerpt: "The global narrative on Artificial Intelligence is often hyper-focused on who has the smartest chatbot or the fastest chip. However, this perspective mistakes the frosting for the cake. For seasoned observers, AI is best understood as a five-layer industrial system consisting of: Energy, Chips, Infrastructure, Models, and Applications.",
            image: "images/howchina.jpeg"
        },
        {
            title: "DKFT Analysis: Turnaround Story & Nickel Outlook",
            url: "dkft-analysis",
            category: "STOCK ANALYSIS",
            date: "January 6, 2026",
            excerpt: "I started paying attention to DKFT shares when the price was still around IDR 180 per share. The company operates as a nickel ore miner and has begun a turnaround after years of persistent losses...",
            image: ""
        },
        {
            title: "The Rise and Fall of Sritex (SRIL): A Tale of Ignored Red Flags",
            url: "sril-analysis",
            category: "STOCK ANALYSIS",
            date: "January 6, 2026",
            excerpt: "Sri Rejeki Isman Tbk (SRIL), widely known as Sritex, was once the largest integrated textile manufacturer in Southeast Asia. Its golden era began in 1994 when it secured prestigious contracts...",
            image: ""
        },
        {
            title: "ADRO & ADMR Analysis: Strategic Shift & Green Energy Transition",
            url: "adro-admr-analysis",
            category: "STOCK ANALYSIS",
            date: "January 6, 2026",
            excerpt: "I have been observing Adaro Energy (ADRO) for a long time, as it is one of Indonesia’s coal mining companies with relatively stable financial performance despite the cyclical fluctuations in coal prices...",
            image: "images/alamtriminerals.jpg"
        },
        {
            title: "Why Pakuwon Jati (PWON) Remains a Top-Tier Resilient Property Stock",
            url: "pwon-analysis",
            category: "STOCK ANALYSIS",
            date: "January 6, 2026",
            excerpt: "PT Pakuwon Jati Tbk (PWON) stands out as one of the most structurally defensive property developers in Indonesia. Its business model, emphasizing high recurring income, conservative financial management...",
            image: "images/pwongedung.jpg"
        },
        {
            title: "Plaza Indonesia Realty & Pakuwon Jati",
            url: "property-analysis",
            category: "STOCK ANALYSIS",
            date: "December 26, 2025",
            excerpt: "As of 31 December 2024, Plaza Indonesia Realty Tbk (PLIN) owns and manages three core property portfolios. Meanwhile, Pakuwon Jati Tbk (PWON) stands out as one of the most structurally defensive property developers in Indonesia. A deep dive into their balance sheets and cash flow strategies...",
            image: "images/grand-hyatt-jakarta-p202-new-exterior.16x9.webp"
        },
        {
            title: "How I Got Into The World of Investing?",
            url: "investment-journey",
            category: "INVESTMENT",
            date: "December 26, 2025",
            excerpt: "Me, Reza Fahlevi. I would like to begin my first post by sharing my personal introduction to the world of stock market investing. I was first exposed to investment concepts during my university years, when I studied Economics with a major in Accounting at Syiah Kuala University in Banda Aceh...",
            image: ""
        }
    ];

    // Expose for search.html
    window.allPosts = allPosts;

    window._rerenderMap = window._rerenderMap || {};

    // 2. Pagination Function
    function renderPagination(posts, containerId, itemsPerPage) {
        const container = document.getElementById(containerId);
        if (!container) return;

        let currentPage = 1;

        function getLang() {
            return (window.LANG && window.LANG.current) || 'en';
        }
        function getT() {
            return (window.LANG && window.LANG.ui) ? (window.LANG.ui[getLang()] || {}) : {};
        }

        function displayList(page) {
            const lang = getLang();
            const T = getT();
            container.innerHTML = "";
            const start = (page - 1) * itemsPerPage;
            const end = start + itemsPerPage;
            const paginatedItems = posts.slice(start, end);

            paginatedItems.forEach(item => {
                const postTr = window.LANG && window.LANG.posts && window.LANG.posts[item.url];
                const title = lang === 'id' && postTr && postTr.titleId ? postTr.titleId : item.title;
                const excerpt = lang === 'id' && postTr && postTr.excerptId ? postTr.excerptId : item.excerpt;
                const catKey = (item.category || '').toUpperCase();
                const catDisplay = (T.categories && T.categories[catKey]) ? T.categories[catKey] : item.category;
                const readMoreTxt = T.readMore || 'Read More';

                const thumbHTML = item.image ? `<div class="post-thumb"><img src="${item.image}" alt="${item.title}" loading="lazy" decoding="async"${item.thumbPosition ? ` style="object-position:${item.thumbPosition}"` : ""}></div>` : "";
                const articleHTML = `
                    <article class="post-item">
                        ${thumbHTML}
                        <div class="post-details">
                            <div class="meta-cat">${catDisplay} • <span class="meta-date">${item.date}</span></div>
                            <h2><a href="${item.url}">${title}</a></h2>
                            <div class="excerpt"><p>${excerpt}</p></div>
                            <a href="${item.url}" class="read-more">${readMoreTxt}</a>
                        </div>
                    </article>
                `;
                container.insertAdjacentHTML('beforeend', articleHTML);
            });

            // Pagination Controls Wrapper
            const paginationWrapper = document.createElement('div');
            paginationWrapper.style.textAlign = 'center';
            paginationWrapper.style.marginTop = '30px';
            paginationWrapper.style.display = 'flex';
            paginationWrapper.style.justifyContent = 'center';
            paginationWrapper.style.gap = '20px';

            // Previous Page Button
            if (page > 1) {
                const prevBtn = document.createElement('button');
                prevBtn.textContent = getT().prevPage || '← Previous Page';
                prevBtn.className = 'read-more';
                prevBtn.style.background = 'none';
                prevBtn.style.border = 'none';
                prevBtn.style.cursor = 'pointer';
                prevBtn.style.fontSize = '1rem';
                prevBtn.addEventListener('click', () => {
                    currentPage--;
                    displayList(currentPage);
                    container.scrollIntoView({ behavior: 'smooth' });
                });
                paginationWrapper.appendChild(prevBtn);
            }

            // Next Page Button
            if (end < posts.length) {
                const nextBtn = document.createElement('button');
                nextBtn.textContent = getT().nextPage || 'Next Page →';
                nextBtn.className = 'read-more';
                nextBtn.style.background = 'none';
                nextBtn.style.border = 'none';
                nextBtn.style.cursor = 'pointer';
                nextBtn.style.fontSize = '1rem';
                nextBtn.addEventListener('click', () => {
                    currentPage++;
                    displayList(currentPage);
                    container.scrollIntoView({ behavior: 'smooth' });
                });
                paginationWrapper.appendChild(nextBtn);
            }

            if (paginationWrapper.hasChildNodes()) {
                container.appendChild(paginationWrapper);
            }
        }

        window._rerenderMap[containerId] = function () { displayList(currentPage); };
        displayList(currentPage);
    }

    // 3. Initialize Pagination
    // For Home: featured posts also appear in Recent Posts (duplication is intended).
    renderPagination(allPosts, 'home-posts-container', 8);

    // For Insights: Exclude specific portfolio/personal posts
    const insightsExcludedUrls = [
        "pwon-analysis",
        "dkft-analysis",
        "sril-analysis",
        "adro-admr-analysis",
        "cita-analysis"
    ];
    const insightsPosts = allPosts.filter(p => !insightsExcludedUrls.includes(p.url));
    renderPagination(insightsPosts, 'insights-posts-container', 8);

    // --- CATEGORY FILTER (insights page) ---
    const catFilter = document.getElementById('category-filter');
    if (catFilter) {
        catFilter.addEventListener('click', (e) => {
            const btn = e.target.closest('.cat-btn');
            if (!btn) return;
            catFilter.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.cat;
            const filtered = cat === 'ALL' ? insightsPosts : insightsPosts.filter(p => p.category === cat);
            renderPagination(filtered, 'insights-posts-container', 8);
        });
    }

    // --- RELATED POSTS LOGIC ---
    const relatedContainer = document.getElementById('related-posts-container');
    if (relatedContainer) {
        // Get current filename
        const path = window.location.pathname;
        const currentFilename = (path.substring(path.lastIndexOf('/') + 1) || 'index.html').toLowerCase();
        
        // Filter: All posts that are NOT the current page.
        const postsToShow = allPosts.filter(p =>
            p.url !== currentFilename
        );

        // --- LOAD MORE LOGIC ---
        let visibleCount = 0;
        const itemsPerBatch = 4; // Show 4 posts at a time

        // Create "Load More" Button Wrapper
        const btnWrapper = document.createElement('div');
        btnWrapper.id = 'related-load-more-wrapper';
        btnWrapper.style.textAlign = 'center';
        btnWrapper.style.marginTop = '40px';
        btnWrapper.style.display = 'none'; // Hidden by default

        const loadMoreBtn = document.createElement('button');
        loadMoreBtn.textContent = (window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'] && window.LANG.ui[window.LANG.current || 'en'].loadMore) || 'Load More Articles';
        // Styling
        loadMoreBtn.style.padding = '12px 30px';
        loadMoreBtn.style.backgroundColor = 'transparent';
        loadMoreBtn.style.color = 'var(--text-heading)';
        loadMoreBtn.style.border = '1px solid var(--accent-blue)';
        loadMoreBtn.style.borderRadius = '50px';
        loadMoreBtn.style.cursor = 'pointer';
        loadMoreBtn.style.fontFamily = 'var(--font-heading)';
        loadMoreBtn.style.fontWeight = '700';
        loadMoreBtn.style.fontSize = '0.9rem';
        loadMoreBtn.style.transition = 'all 0.3s ease';
        loadMoreBtn.style.textTransform = 'uppercase';
        loadMoreBtn.style.letterSpacing = '1px';

        // Hover Effects
        loadMoreBtn.addEventListener('mouseenter', () => {
            loadMoreBtn.style.backgroundColor = 'var(--accent-blue)';
            loadMoreBtn.style.color = '#fff';
            loadMoreBtn.style.transform = 'translateY(-2px)';
            loadMoreBtn.style.boxShadow = '0 5px 15px rgba(37, 132, 161, 0.3)';
        });
        loadMoreBtn.addEventListener('mouseleave', () => {
            loadMoreBtn.style.backgroundColor = 'transparent';
            loadMoreBtn.style.color = 'var(--text-heading)';
            loadMoreBtn.style.transform = 'translateY(0)';
            loadMoreBtn.style.boxShadow = 'none';
        });

        btnWrapper.appendChild(loadMoreBtn);
        // Insert button after the grid container
        relatedContainer.parentNode.insertBefore(btnWrapper, relatedContainer.nextSibling);

        window._rerenderMap['related-posts-container'] = function () {
            relatedContainer.innerHTML = '';
            visibleCount = 0;
            renderBatch();
        };

        const renderBatch = () => {
            const lang = (window.LANG && window.LANG.current) || 'en';
            const T = (window.LANG && window.LANG.ui) ? (window.LANG.ui[lang] || {}) : {};
            const nextBatch = postsToShow.slice(visibleCount, visibleCount + itemsPerBatch);

            nextBatch.forEach(item => {
                const postTr = window.LANG && window.LANG.posts && window.LANG.posts[item.url];
                const title = lang === 'id' && postTr && postTr.titleId ? postTr.titleId : item.title;
                const excerpt = lang === 'id' && postTr && postTr.excerptId ? postTr.excerptId : item.excerpt;
                const catKey = (item.category || '').toUpperCase();
                const catDisplay = (T.categories && T.categories[catKey]) ? T.categories[catKey] : item.category;
                const readMoreTxt = T.readMore || 'Read More';
                const thumbHTML = item.image ? `<div class="post-thumb"><img src="${item.image}" alt="${item.title}" loading="lazy" decoding="async"${item.thumbPosition ? ` style="object-position:${item.thumbPosition}"` : ""}></div>` : "";
                const articleHTML = `
                    <article class="post-item">
                        ${thumbHTML}
                        <div class="post-details">
                            <div class="meta-cat">${catDisplay} • <span class="meta-date">${item.date}</span></div>
                            <h2><a href="${item.url}">${title}</a></h2>
                            <div class="excerpt"><p>${excerpt}</p></div>
                            <a href="${item.url}" class="read-more">${readMoreTxt}</a>
                        </div>
                    </article>
                `;
                relatedContainer.insertAdjacentHTML('beforeend', articleHTML);
            });

            visibleCount += nextBatch.length;

            // Toggle Button Visibility
            if (visibleCount >= postsToShow.length) {
                btnWrapper.style.display = 'none';
            } else {
                btnWrapper.style.display = 'block';
            }
        };

        // Attach Click Event
        loadMoreBtn.addEventListener('click', renderBatch);

        // Initial Render (clear the static pre-render used for crawlers first)
        relatedContainer.innerHTML = '';
        renderBatch();
    }

    // --- COOKIE CONSENT LOGIC ---
    const cookieConsentKey = 'fahlevithing_cookie_consent';
    
    if (!localStorage.getItem(cookieConsentKey)) {
        const bannerHTML = `
            <div id="cookie-banner" class="cookie-banner">
                <div class="cookie-content">
                    <div class="cookie-text">
                        <p>We use cookies to improve your experience and analyze website traffic. You can accept or reject analytics and advertising cookies. <br><span style="font-size: 0.9em; color: #666;">Kami menggunakan cookie untuk meningkatkan pengalaman Anda. Anda bisa menyetujui atau menolak cookie analitik dan iklan.</span> <a href="privacy.html">Learn more / Selengkapnya</a>.</p>
                    </div>
                    <button id="reject-cookies" class="cookie-btn">Reject / Tolak</button>
                    <button id="accept-cookies" class="cookie-btn">Accept / Setuju</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', bannerHTML);

        // Trigger animation after a small delay
        setTimeout(() => {
            const banner = document.getElementById('cookie-banner');
            if (banner) banner.classList.add('show');
        }, 100);

        const rejectBtn = document.getElementById('reject-cookies');
        if (rejectBtn) {
            rejectBtn.addEventListener('click', () => {
                localStorage.setItem(cookieConsentKey, 'denied');
                document.getElementById('cookie-banner').remove();
            });
        }

        // Handle Accept Click
        const acceptBtn = document.getElementById('accept-cookies');
        if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
                localStorage.setItem(cookieConsentKey, 'true');
                
                // Update Google Analytics Consent to 'Granted'
                if (typeof gtag === 'function') {
                    gtag('consent', 'update', {
                        'ad_storage': 'granted',
                        'analytics_storage': 'granted',
                        'ad_user_data': 'granted',
                        'ad_personalization': 'granted'
                    });
                }

                const banner = document.getElementById('cookie-banner');
                banner.classList.remove('show');
                // Remove from DOM after transition
                setTimeout(() => {
                    banner.remove();
                }, 500);
            });
        }
    }

    // --- CONTACT FORM HANDLER ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const name = contactForm.querySelector('input[name="name"]').value;
            const email = contactForm.querySelector('input[name="email"]').value;

            // Ensure contact info is not empty or just whitespace
            if (!email || email.trim() === "") {
                alert("Please enter your email, contact, or social media.");
                return;
            }

            const message = contactForm.querySelector('textarea[name="message"]').value;
            
            const params = {
                // Menyesuaikan data agar terbaca di template subscription
                subscriber_email: email, // Email pengirim
                message: `Pesan Baru dari Website:\n\nNama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`,
                
                // Parameter standar
                to_email: "fahlevithing@gmail.com", 
                to_name: "Admin Fahlevi Thing",
                from_name: name,
                from_email: email,
                reply_to: email
            };

            sendEmail(EMAIL_TEMPLATE_CONTACT, params, submitBtn)
                .then(() => {
                    // Google Ads Conversion Event
                    if (typeof gtag === 'function') {
                        gtag('event', 'ads_conversion_Submit_lead_form_1', {});
                    }

                    alert("Message sent successfully! I will get back to you soon.");
                    contactForm.reset();
                })
                .catch((err) => {
                    console.error(err);
                    if (err.text && err.text.includes("recipients address is empty")) {
                        alert("Message could not be sent. Please email us directly.");
                    } else {
                        alert("Failed to send message: " + (err.text || JSON.stringify(err)));
                    }
                });
        });
    }

    // --- NEWSLETTER SUBSCRIPTION LOGIC ---
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const submitBtn = newsletterForm.querySelector('button[type="submit"]');
            
            if (emailInput && emailInput.value) {
                const params = {
                    // Data Subscriber
                    subscriber_email: emailInput.value,
                    message: "User dengan email " + emailInput.value + " telah subscribe.",
                    
                    // Parameter Standar EmailJS (Penting untuk mencegah error 'recipient empty')
                    to_email: "fahlevithing@gmail.com", 
                    to_name: "Admin Fahlevi Thing",
                    from_name: "New Subscriber",
                    from_email: emailInput.value,
                    reply_to: emailInput.value
                };

                sendEmail(EMAIL_TEMPLATE_SUB, params, submitBtn)
                    .then(() => {
                        alert('Thank you for subscribing! You will be notified when new posts are published.');
                        
                        // Check if on homepage to open overlay directly
                        const isHomePage = window.location.pathname.endsWith('/') || window.location.pathname.toLowerCase().endsWith('index.html');
                        const overlay = document.getElementById('portfolio-overlay');

                        if (isHomePage && overlay) {
                            overlay.classList.add('active');
                        } else {
                            window.location.href = 'index.html#show-portfolio';
                        }
                        
                        newsletterForm.reset();
                    })
                    .catch((err) => {
                        console.error(err);
                        if (err.text && err.text.includes("recipients address is empty")) {
                            alert("Message could not be sent. Please email us directly.");
                        } else {
                            alert("Subscription failed. Details: " + (err.text || JSON.stringify(err)));
                        }
                    });
            }
        });
    }

    // --- SHARE BUTTONS LOGIC ---
    const shareContainer = document.querySelector('.share-container');
    if (shareContainer) {
        const url = window.location.href;
        const title = document.title;
        const encodedUrl = encodeURIComponent(url);
        const encodedTitle = encodeURIComponent(title);
        
        // Structure with Pop-out Menu
        shareContainer.innerHTML = `
            <div class="share-wrapper">
                <div id="share-popup" class="share-popup">
                    <a href="https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-icon twitter" aria-label="Share on Twitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="https://www.threads.net/intent/post?text=${encodedTitle}%20${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-icon threads" aria-label="Share on Threads"><i class="fab fa-threads"></i></a>
                    <a href="https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-icon whatsapp" aria-label="Share on WhatsApp"><i class="fab fa-whatsapp"></i></a>
                    <a href="https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}" target="_blank" rel="noopener noreferrer" class="share-icon telegram" aria-label="Share on Telegram"><i class="fab fa-telegram"></i></a>
                    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-icon linkedin" aria-label="Share on LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                    <button id="share-instagram-btn" class="share-icon instagram" aria-label="Share on Instagram"><i class="fab fa-instagram"></i></button>
                    <button id="copy-link-btn" class="share-icon copy" aria-label="Copy Link"><i class="fas fa-link"></i></button>
                </div>
                <button id="web-share-btn" class="simple-share-btn">
                    SHARE
                </button>
            </div>
        `;

        // Inject Toast HTML jika belum ada
        if (!document.getElementById('toast-notification')) {
            const _tToast = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
            const toastHTML = `
                <div id="toast-notification" class="toast-notification">
                    <i class="fas fa-check-circle"></i> ${(_tToast && _tToast.linkCopied) || 'Link Copied to Clipboard'}
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', toastHTML);
        }

        const shareBtn = document.getElementById('web-share-btn');
        const sharePopup = document.getElementById('share-popup');
        const copyBtn = document.getElementById('copy-link-btn');
        const instaBtn = document.getElementById('share-instagram-btn');
        const toast = document.getElementById('toast-notification');

        if (shareBtn && sharePopup) {
            // Toggle Popup saat tombol SHARE diklik
            shareBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Mencegah event bubbling
                sharePopup.classList.toggle('active');
            });

            // Tutup popup jika klik di luar area
            document.addEventListener('click', (e) => {
                if (!shareContainer.contains(e.target)) {
                    sharePopup.classList.remove('active');
                }
            });
        }

        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(url).then(() => {
                    const _tC = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
                    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${(_tC && _tC.linkCopied) || 'Link Copied to Clipboard'}`;
                    // Tampilkan Toast
                    toast.classList.add('show');
                    
                    // Sembunyikan setelah 3 detik
                    setTimeout(() => {
                        toast.classList.remove('show');
                    }, 3000);
                    
                    // Tutup popup setelah copy
                    sharePopup.classList.remove('active');
                }).catch(err => console.error('Failed to copy:', err));
            });
        }

        if (instaBtn) {
            instaBtn.addEventListener('click', async () => {
                // 1. Copy Link Terlebih Dahulu (Agar user bisa paste di Stories)
                try {
                    await navigator.clipboard.writeText(url);
                    toast.innerHTML = '<i class="fas fa-check-circle"></i> Link Copied! Select Stories...';
                    toast.classList.add('show');
                    setTimeout(() => toast.classList.remove('show'), 3000);
                } catch (err) {
                    console.log('Clipboard failed:', err);
                }

                // 2. Cari Image Thumbnail (Prioritas: Data Post -> Meta Tag -> Default)
                let fileToShare = null;
                
                const path = window.location.pathname;
                const currentFilename = (path.substring(path.lastIndexOf('/') + 1) || 'index.html').toLowerCase();
                const currentPost = typeof allPosts !== 'undefined' ? allPosts.find(p => p.url === currentFilename) : null;
                
                let imageUrl = currentPost && currentPost.image ? currentPost.image : null;
                
                // Cari gambar dari konten artikel (DOM) jika tidak ada di allPosts
                if (!imageUrl) {
                    const postImg = document.querySelector('.post-thumb img, .excerpt img');
                    if (postImg) imageUrl = postImg.src;
                }

                if (!imageUrl) {
                    const ogImage = document.querySelector('meta[property="og:image"]');
                    if (ogImage) imageUrl = ogImage.content;
                }

                // Fallback ke Logo Fahlevi Thing jika sama sekali tidak ada gambar
                if (!imageUrl) {
                    const headerLogo = document.querySelector('.header-logo');
                    imageUrl = (headerLogo && headerLogo.src) ? headerLogo.src : 'images/logofahlevithing.jpeg';
                }

                if (imageUrl) {
                    try {
                        const response = await fetch(imageUrl);
                        const blob = await response.blob();
                        const type = blob.type || 'image/jpeg';
                        const ext = type.split('/')[1] || 'jpg';
                        fileToShare = new File([blob], `thumbnail.${ext}`, { type: type });
                    } catch (e) {
                        console.log('Failed to fetch image:', e);
                    }
                }

                // 3. Eksekusi Web Share API
                if (navigator.share) {
                    try {
                        let shareData = {};

                        // PENTING: Jika ada file, JANGAN sertakan text/url agar dianggap sebagai Image Share
                        // Image Share = Muncul opsi Stories & Feed
                        // Text/Link Share = Biasanya hanya muncul opsi DM (Direct Message)
                        if (fileToShare && navigator.canShare && navigator.canShare({ files: [fileToShare] })) {
                            shareData = {
                                files: [fileToShare],
                                title: title // Title opsional, tapi aman
                            };
                        } else {
                            // Fallback jika tidak ada gambar: Share Link biasa
                            shareData = {
                                title: title,
                                text: title,
                                url: url
                            };
                        }

                        await navigator.share(shareData);
                        sharePopup.classList.remove('active');
                        return;
                    } catch (err) {
                        if (err.name === 'AbortError') return;
                        console.log('Share API skipped:', err);
                    }
                }

                // Fallback Desktop (Jika Web Share API tidak ada)
                // Karena link sudah dicopy di langkah 1, kita tinggal buka Instagram
                sharePopup.classList.remove('active');
                setTimeout(() => window.open('https://www.instagram.com/', '_blank'), 500);
            });
        }

        // Animation on scroll (Fade-in)
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    shareContainer.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        observer.observe(shareContainer);
    }

    // --- PORTFOLIO UPDATE WIDGET ---
    // Injects a new widget below the existing Connect/Translate widget in the sidebar
    // (skipped on the homepage, which has no sidebar widgets at all)
    const isHomePageForWidgets = window.location.pathname.endsWith('/') || window.location.pathname.toLowerCase().endsWith('index.html');
    const sidebarArea = isHomePageForWidgets ? null : document.querySelector('.sidebar-area');
    if (sidebarArea) {
        const portfolioWidget = document.createElement('div');
        portfolioWidget.className = 'widget portfolio-update-widget';
        portfolioWidget.innerHTML = `
            <h3>Portfolio Update</h3>
            <ul class="portfolio-years">
                <li>
                    <div class="year-toggle">2026 <i class="fas fa-chevron-down"></i></div>
                    <ul class="quarters-list" style="display: none;">
                        <li><a href="portfolio-update-q1-2026.html">Q1 2026</a></li>
                        <li><a href="portfolio-update-q2-2026.html">Q2 2026</a></li>
                        <li><a href="portfolio-update-q3-2026.html">Q3 2026</a></li>
                        <li><a href="#">FY (Coming Soon)</a></li>
                    </ul>
                </li>
            </ul>
        `;
        sidebarArea.appendChild(portfolioWidget);

        const yearToggle = portfolioWidget.querySelector('.year-toggle');
        const quartersList = portfolioWidget.querySelector('.quarters-list');
        const icon = yearToggle.querySelector('i');

        yearToggle.addEventListener('click', () => {
            const isHidden = quartersList.style.display === 'none';
            quartersList.style.display = isHidden ? 'block' : 'none';
            icon.className = isHidden ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
        });
    }

    // --- BACK TO TOP BUTTON ---
    const backToTopBtn = document.createElement('button');
    backToTopBtn.id = 'back-to-top';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.setAttribute('aria-label', 'Back to Top');
    document.body.appendChild(backToTopBtn);

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    // --- TABLE OF CONTENTS GENERATOR ---
    function _buildToc(articleContent) {
        const headings = articleContent.querySelectorAll('h3, h4');
        if (headings.length < 3) return;

        const tocContainer = document.createElement('div');
        tocContainer.className = 'toc-container';

        const tocTitle = document.createElement('div');
        tocTitle.className = 'toc-title';
        const _tToc = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
        tocTitle.innerHTML = '<i class="fas fa-list-ul"></i> ' + ((_tToc && _tToc.tableOfContents) || 'Table of Contents');
        tocContainer.appendChild(tocTitle);

        const tocList = document.createElement('ul');
        tocList.className = 'toc-list';

        headings.forEach((heading, index) => {
            if (!heading.id) {
                const slug = heading.textContent
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)+/g, '');
                heading.id = slug || `heading-${index}`;
            }

            const listItem = document.createElement('li');
            if (heading.tagName.toLowerCase() === 'h4') {
                listItem.className = 'toc-h4';
            }

            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.textContent = heading.textContent;

            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(heading.id);
                const headerOffset = 100;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                history.pushState(null, null, `#${heading.id}`);
            });

            listItem.appendChild(link);
            tocList.appendChild(listItem);
        });

        tocContainer.appendChild(tocList);

        if (headings.length > 0) {
            headings[0].parentNode.insertBefore(tocContainer, headings[0]);
        }

        // --- TOC SCROLL SPY (ACTIVE HIGHLIGHT) ---
        window.addEventListener('scroll', () => {
            let current = '';
            const headerOffset = 120;
            headings.forEach(heading => {
                if (heading.getBoundingClientRect().top <= headerOffset) {
                    current = heading.id;
                }
            });
            tocList.querySelectorAll('a').forEach(link => {
                link.classList.remove('active');
                if (current && link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });
    }

    // Build one TOC per lang excerpt (bilingual articles), or single TOC for plain articles
    const _langExcerpts = document.querySelectorAll('.excerpt[lang]');
    if (_langExcerpts.length > 0) {
        _langExcerpts.forEach(_buildToc);
    } else {
        const _singleExcerpt = document.querySelector('.excerpt');
        if (_singleExcerpt) _buildToc(_singleExcerpt);
    }

    // --- READING TIME ESTIMATOR ---
    const postDetails = document.querySelector('.post-details');
    if (postDetails) {
        const readMore = postDetails.querySelector('.read-more');
        const excerpt = postDetails.querySelector('.excerpt[lang="en"]') || postDetails.querySelector('.excerpt');
        const metaCat = postDetails.querySelector('.meta-cat');

        // Only calculate for single post pages (no read-more link, has excerpt content).
        // Excludes the homepage outright: its Featured cards also lack a .read-more
        // link (by design, for the newspaper-style layout), which would otherwise
        // make this fire on whichever card happens to be first in the DOM.
        if (!readMore && excerpt && metaCat && !document.body.classList.contains('home-page')) {
            const text = excerpt.textContent;
            const wpm = 200;
            const words = text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length;
            const readingTime = Math.ceil(words / wpm);
            
            if (readingTime > 0) {
                const _tRt = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
                const _minReadSpan = document.createElement('span');
                _minReadSpan.className = 'min-read-label';
                _minReadSpan.textContent = (_tRt && _tRt.minRead) || 'min read';
                metaCat.appendChild(document.createTextNode(` • ${readingTime} `));
                metaCat.appendChild(_minReadSpan);
            }
        }
    }

    // --- DYNAMIC LAST UPDATED DATE ---
    if (postDetails) {
        const readMore = postDetails.querySelector('.read-more');
        const metaCat = postDetails.querySelector('.meta-cat');

        // Only add to single post pages (where there is no read-more link).
        // Same homepage exclusion as the reading-time block above.
        if (!readMore && metaCat && !document.body.classList.contains('home-page')) {
            let lastModifiedStr = null;

            // 1. Coba ambil dari meta tag HTML (opsional: <meta name="last-modified" content="2026-03-19">)
            const metaLastMod = document.querySelector('meta[name="last-modified"]');
            if (metaLastMod) {
                lastModifiedStr = metaLastMod.getAttribute('content');
            }

            // 2. Jika tidak ada, ambil dari schema JSON-LD (dateModified)
            if (!lastModifiedStr) {
                const jsonScripts = document.querySelectorAll('script[type="application/ld+json"]');
                for (let script of jsonScripts) {
                    try {
                        const data = JSON.parse(script.innerHTML);
                        if (data && data.dateModified) {
                            // Sembunyikan "Last Updated" jika tanggalnya sama persis dengan tanggal rilis
                            if (data.datePublished && data.dateModified === data.datePublished) {
                                break;
                            }
                            lastModifiedStr = data.dateModified;
                            break;
                        }
                    } catch (e) {
                        // Abaikan jika error saat membaca JSON
                    }
                }
            }

            // 3. Jika tanggal pembaruan (update) ditemukan, format dan tampilkan
            if (lastModifiedStr) {
                const lastModified = new Date(lastModifiedStr);
                if (!isNaN(lastModified.getTime())) {
                    const options = { year: 'numeric', month: 'long', day: 'numeric' };
                    const formattedDate = lastModified.toLocaleDateString('en-US', options);

                    const lastUpdatedDiv = document.createElement('div');
                    lastUpdatedDiv.style.fontSize = '0.85rem';
                    lastUpdatedDiv.style.color = 'var(--text-muted)';
                    lastUpdatedDiv.style.fontStyle = 'italic';
                    lastUpdatedDiv.style.marginTop = '5px';
                    const _tLu = window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
                    lastUpdatedDiv.innerHTML = `<i class="fas fa-history"></i> <span class="last-updated-label">${(_tLu && _tLu.lastUpdated) || 'Last Updated:'}</span> ${formattedDate}`;

                    // Masukkan ke bawah kategori tulisan
                    metaCat.parentNode.insertBefore(lastUpdatedDiv, metaCat.nextSibling);
                }
            }
        }
    }

    // --- COPY CODE BUTTON FOR ARTICLES ---
    const codeBlocks = document.querySelectorAll('pre');
    codeBlocks.forEach(block => {
        // Wrap pre in a relative container
        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';
        block.parentNode.insertBefore(wrapper, block);
        wrapper.appendChild(block);

        // Create button
        const button = document.createElement('button');
        button.className = 'copy-code-btn';
        const _tCopy = () => window.LANG && window.LANG.ui && window.LANG.ui[window.LANG.current || 'en'];
        button.innerHTML = `<i class="fas fa-copy"></i> ${(_tCopy() && _tCopy().copy) || 'Copy'}`;
        button.setAttribute('aria-label', 'Copy code');

        // Copy Logic
        button.addEventListener('click', () => {
            const code = block.querySelector('code') || block;
            const text = code.innerText;
            const _t = _tCopy();

            navigator.clipboard.writeText(text).then(() => {
                button.innerHTML = `<i class="fas fa-check"></i> ${(_t && _t.copied) || 'Copied!'}`;
                button.classList.add('copied');

                setTimeout(() => {
                    const _t2 = _tCopy();
                    button.innerHTML = `<i class="fas fa-copy"></i> ${(_t2 && _t2.copy) || 'Copy'}`;
                    button.classList.remove('copied');
                }, 2000);
            }).catch(err => console.error('Failed to copy:', err));
        });

        wrapper.appendChild(button);
    });
 // --- SCROLL PROGRESS BAR (ARTICLES ONLY) ---
    // Heuristic: Check if there is a direct article child in main (typical for single post pages)
    const isArticlePage = document.querySelector('main > article.post-item');
    
    if (isArticlePage) {
        const progressBarContainer = document.createElement('div');
        progressBarContainer.className = 'scroll-progress-container';
        
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress-bar';
        
        progressBarContainer.appendChild(progressBar);
        document.body.appendChild(progressBarContainer);

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (scrollTop / docHeight) * 100;
            progressBar.style.width = scrolled + '%';
        });
    }

    // --- READING MODE TOGGLE ---
    if (isArticlePage) {
        const readingBtn = document.createElement('button');
        readingBtn.className = 'reading-mode-btn';
        readingBtn.innerHTML = '<i class="fas fa-book-open"></i>';
        readingBtn.setAttribute('aria-label', 'Toggle Reading Mode');
        readingBtn.title = "Reading Mode";
        document.body.appendChild(readingBtn);

        readingBtn.addEventListener('click', () => {
            document.body.classList.toggle('reading-mode');
            const isReadingMode = document.body.classList.contains('reading-mode');
            
            readingBtn.innerHTML = isReadingMode ? '<i class="fas fa-times"></i>' : '<i class="fas fa-book-open"></i>';
            readingBtn.style.backgroundColor = isReadingMode ? 'var(--accent-blue)' : 'var(--text-main)';
            readingBtn.style.color = isReadingMode ? '#fff' : 'var(--bg-body)';
        });
    }

    // --- FLOATING BUTTONS VISIBILITY MANAGER (Auto-hide & Scroll logic) ---
    let activityTimeout;
    let cachedReadingBtn = null;
    let readingBtnChecked = false;
    let isHoveringButton = false;

    const manageFloatingButtons = () => {
        const isScrolled = window.scrollY > 300;
        
        if (!readingBtnChecked) {
            cachedReadingBtn = document.querySelector('.reading-mode-btn');
            readingBtnChecked = true;

            // Mencegah tombol hilang otomatis saat kursor berada di atas tombol
            const setHoverState = (state) => () => { 
                isHoveringButton = state; 
                manageFloatingButtons(); 
            };
            
            if (cachedReadingBtn) {
                cachedReadingBtn.addEventListener('mouseenter', setHoverState(true));
                cachedReadingBtn.addEventListener('mouseleave', setHoverState(false));
            }
            backToTopBtn.addEventListener('mouseenter', setHoverState(true));
            backToTopBtn.addEventListener('mouseleave', setHoverState(false));
        }
        
        if (isScrolled) {
            backToTopBtn.classList.add('visible');
            if (cachedReadingBtn) cachedReadingBtn.classList.add('visible');
            
            clearTimeout(activityTimeout);
            if (!isHoveringButton) {
                activityTimeout = setTimeout(() => {
                    backToTopBtn.classList.remove('visible');
                    if (cachedReadingBtn) cachedReadingBtn.classList.remove('visible');
                }, 500); // Menghilang dalam 0.5 detik jika tidak ada aktivitas
            }
        } else {
            backToTopBtn.classList.remove('visible');
            if (cachedReadingBtn) cachedReadingBtn.classList.remove('visible');
            clearTimeout(activityTimeout);
        }
    };

    window.addEventListener('scroll', manageFloatingButtons);
    window.addEventListener('mousemove', manageFloatingButtons);
    window.addEventListener('touchstart', manageFloatingButtons);
    manageFloatingButtons(); // Inisialisasi awal

    // --- SIDEBAR STICKY EFFECT ---
    const stickySidebar = document.querySelector('.sidebar-area');
    if (stickySidebar) {
        window.addEventListener('scroll', () => {
            // Check if sidebar is in sticky state (approx 120px from top)
            if (stickySidebar.getBoundingClientRect().top <= 121) {
                stickySidebar.classList.add('is-sticky');
            } else {
                stickySidebar.classList.remove('is-sticky');
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const slug = location.pathname.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
    const personal = ['what-the-fuck-is-love', 'broken-paper-of-me', 'i-was-never-a-blank-page',
        'glitch-in-the-archive', 'yellow-bourbon-and-coldplay'];
    const isPost = [...document.querySelectorAll('script[type="application/ld+json"]')]
        .some(s => s.textContent.includes('BlogPosting'));
    const article = document.querySelector('article');
    if (isPost && article && !personal.includes(slug)) {
        const box = document.createElement('div');
        box.className = 'site-disclaimer';
        box.innerHTML = '<p>The views here are my own and do not represent my employer or any institution. Nothing here is investment advice.</p>' +
            '<p lang="id">Tulisan ini adalah pandangan pribadi dan tidak mewakili instansi tempat saya bekerja atau lembaga mana pun. Isinya bukan nasihat investasi.</p>';
        article.appendChild(box);
    }
    const reset = document.getElementById('cookie-settings');
    if (reset) reset.addEventListener('click', () => {
        localStorage.removeItem('fahlevithing_cookie_consent');
        location.reload();
    });
});
