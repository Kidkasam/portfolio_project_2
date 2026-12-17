document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ----------------------------------------------------------------------
    // 1. Mobile Navigation Hamburger Toggle
    // ----------------------------------------------------------------------
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isActive = hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', String(isActive));
        });

        document.querySelectorAll('.nav-links li a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // ----------------------------------------------------------------------
    // 2. Magnetic Micro-Pull Buttons
    // ----------------------------------------------------------------------
    const hero = document.querySelector('.hero');

    // Subtle magnetic button pull
    if (!prefersReducedMotion) {
        document.querySelectorAll('.magnetic-btn').forEach(btn => {
            btn.addEventListener('pointermove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
                const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
            });

            btn.addEventListener('pointerleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ----------------------------------------------------------------------
    // 3. Scroll Progress, Sticky Shutter Spy & Back-to-Top (Zero Layout Reads)
    // ----------------------------------------------------------------------
    const aboutSection = document.querySelector('#about');
    const contentSections = Array.from(document.querySelectorAll('section[id]'));
    const navItems = document.querySelectorAll('.nav-links li a');
    const nav = document.querySelector('.navbar');
    const scrollTopBtn = document.querySelector('#scrollTopBtn');
    const scrollProgress = document.querySelector('#scroll-progress');
    const heroInner = document.querySelector('#hero-inner');

    let cachedDocHeight = 1;
    let cachedHeroHeight = window.innerHeight || 1;
    let sectionOffsets = [];
    let lastActiveNavId = '';
    let heroWasHidden = false;

    const measureScrollMetrics = () => {
        cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        cachedHeroHeight = hero ? (hero.offsetHeight || window.innerHeight || 1) : (window.innerHeight || 1);
        sectionOffsets = contentSections.map((sec) => ({
            id: sec.getAttribute('id'),
            top: sec.getBoundingClientRect().top + window.scrollY
        }));
    };

    measureScrollMetrics();
    window.addEventListener('resize', measureScrollMetrics);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(measureScrollMetrics);
    }

    const handleScroll = () => {
        const scrollPosition = window.scrollY;

        if (scrollProgress) {
            const pct = Math.min(1, Math.max(0, scrollPosition / cachedDocHeight));
            scrollProgress.style.transform = `scaleX(${pct})`;
        }

        if (heroInner && !prefersReducedMotion) {
            const ratio = Math.min(1, Math.max(0, scrollPosition / cachedHeroHeight));
            if (ratio < 1 || !heroWasHidden) {
                const scale = 1 - ratio * 0.03;
                const opacity = 1 - ratio * 0.5;
                heroInner.style.transform = `scale(${scale.toFixed(4)})`;
                heroInner.style.opacity = opacity.toFixed(3);
                heroWasHidden = ratio >= 1;
            }
        }

        if (nav) {
            nav.classList.toggle('scrolled', scrollPosition > 24);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('show', scrollPosition > 350);
        }

        let currentSectionId = 'home';
        const aboutOffset = sectionOffsets.length ? sectionOffsets[0].top : cachedHeroHeight;
        if (scrollPosition >= aboutOffset - 160) {
            for (let i = 0; i < sectionOffsets.length; i++) {
                if (scrollPosition >= sectionOffsets[i].top - 180) {
                    currentSectionId = sectionOffsets[i].id;
                }
            }
        }

        if (currentSectionId !== lastActiveNavId) {
            lastActiveNavId = currentSectionId;
            navItems.forEach(item => {
                item.classList.toggle('active', item.getAttribute('href') === `#${currentSectionId}`);
            });
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Ensure sticky #home anchor links always scroll cleanly back to top
    document.querySelectorAll('a[href="#home"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            history.replaceState(null, '', '#home');
        });
    });

    // ----------------------------------------------------------------------
    // 6. Scroll Reveal Observer
    // ----------------------------------------------------------------------
    const revealEls = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    // ----------------------------------------------------------------------
    // 7. Theme Toggle (Dark Default / Optional Architectural Light)
    // ----------------------------------------------------------------------
    const themeToggle = document.querySelector('#theme-toggle');
    const savedTheme = localStorage.getItem('theme');
    document.documentElement.setAttribute('data-theme', savedTheme || 'dark');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const targetTheme = current === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', targetTheme);
            localStorage.setItem('theme', targetTheme);
        });
    }

    // ----------------------------------------------------------------------
    // 8. Project Data, Sticky Viewport Sync & Modal Logic
    // ----------------------------------------------------------------------
    const projectData = {
        'maed': {
            index: '01',
            category: 'LOCAL DISCOVERY & GEO',
            title: "Ma'ed — Local Discovery",
            image: 'maed_discovery.jpg',
            tags: ['Laravel 12', 'PHP', 'React 18', 'PostGIS', 'Redis', 'Docker'],
            description: "A full-stack Ethiopian dining and local business discovery platform (Ma'ed / ማዕድ) for finding restaurants, cafés, bakeries, and local spots with GPS proximity search, Mapbox maps, deals, and owner verification.",
            specs: [
                { label: 'Role', value: 'Full-Stack Engineer' },
                { label: 'System', value: 'Modular Laravel API (Discovery, Identity, Place, Review, Social) + Playwright scraper pipeline' },
                { label: 'Stack', value: 'React 18 · Tailwind → Laravel 12 (PHP) → PostgreSQL/PostGIS · Redis · Docker' }
            ],
            live: 'https://maed-plum.vercel.app/',
            repo: 'https://github.com/eyyuf/local_BIZ_discovery'
        },
        'hotel-reservation': {
            index: '02',
            category: 'MULTI-PROPERTY SYSTEM',
            title: 'Hotel Reservation System',
            image: 'hotel_reservation.png',
            tags: ['React', 'Full-Stack', 'Multi-Hotel Management', 'Tailwind CSS'],
            description: 'A comprehensive full-stack hotel reservation management system (ADAR Hotels) that allows multiple hotels to seamlessly manage room inventories, guest reservations, booking calendars, pricing, and daily hotel operations from a single centralized web platform.',
            specs: [
                { label: 'Role', value: 'Full-Stack Developer' },
                { label: 'System', value: 'Multi-property room inventory, booking calendar, and operations dashboard' },
                { label: 'Stack', value: 'React frontend with REST API reservation workflows' }
            ],
            live: 'https://adar-hotels.vercel.app/reservation',
            repo: 'https://github.com/eyyuf/hotel_reservation'
        },
        'edgeforge': {
            index: '03',
            category: 'ANALYTICS & TRADING',
            title: 'EdgeForge',
            image: 'Screenshot 2026-04-27 184549.png',
            tags: ['React', 'Django', 'PostgreSQL', 'Analytics'],
            description: 'A full-stack trade journal platform built with React and Django. Designed for active financial traders to track, analyze, and refine trading performance with deep analytical insights into execution patterns and risk management.',
            specs: [
                { label: 'Role', value: 'Sole Full-Stack Engineer' },
                { label: 'System', value: 'Execution logging, risk/reward metrics, and performance analytics' },
                { label: 'Stack', value: 'React → Django REST API → PostgreSQL' }
            ],
            live: 'https://edgeforge-nu.vercel.app/',
            repo: 'https://github.com/Kidkasam/edgeforge'
        },
        'kfits': {
            index: '04',
            category: 'E-COMMERCE',
            title: 'Kfits',
            image: 'Screenshot 2026-04-27 185310.png',
            tags: ['React', 'Django', 'E-Commerce', 'Responsive'],
            description: 'A premium menswear and sustainable fashion store developed using React and Django. Delivers a modern, fast, and high-converting shopping experience with seamless product catalog exploration and checkout flow.',
            specs: [
                { label: 'Role', value: 'Full-Stack Developer' },
                { label: 'System', value: 'Product catalog filtering, cart state, and order checkout flow' },
                { label: 'Stack', value: 'React storefront → Django backend API' }
            ],
            live: '#',
            repo: 'https://github.com/Kidkasam/ecommerce'
        }
    };

    const projectRows = document.querySelectorAll('.project-row');
    const stageImageWrap = document.querySelector('.stage-image-wrap');
    const stageImage = document.querySelector('#stage-image');
    const stageIndex = document.querySelector('#stage-index');
    const stageCategory = document.querySelector('#stage-category');
    const stageTitle = document.querySelector('#stage-title');
    const stageInspectBtn = document.querySelector('#stage-inspect-btn');

    let activeProjectId = 'maed';

    const setActiveProject = (projectId) => {
        const data = projectData[projectId];
        if (!data || activeProjectId === projectId) return;
        activeProjectId = projectId;

        projectRows.forEach(row => {
            row.classList.toggle('active', row.getAttribute('data-project') === projectId);
        });

        if (stageIndex) stageIndex.textContent = data.index;
        if (stageCategory) stageCategory.textContent = data.category;
        if (stageTitle) stageTitle.textContent = data.title;

        if (stageImage && stageImageWrap) {
            stageImageWrap.classList.add('is-swapping');
            setTimeout(() => {
                stageImage.src = data.image;
                stageImage.alt = `${data.title} Preview`;
                stageImageWrap.classList.remove('is-swapping');
            }, 130);
        }
    };

    const modal = document.querySelector('#project-modal');
    const closeModalBtn = document.querySelector('.close-modal');

    const openModal = (projectId) => {
        const data = projectData[projectId];
        if (!data || !modal) return;

        const modalEyebrow = document.querySelector('#modal-eyebrow');
        const modalTitle = document.querySelector('#modal-title');
        const modalImg = document.querySelector('#modal-image');
        const modalDesc = document.querySelector('#modal-description');
        const liveBtn = document.querySelector('#modal-live-link');
        const repoBtn = document.querySelector('#modal-repo-link');
        const tagsContainer = document.querySelector('#modal-tags');
        const specsContainer = document.querySelector('#modal-specs');

        if (modalEyebrow) modalEyebrow.textContent = `${data.index} — ${data.category}`;
        modalTitle.textContent = data.title;
        modalImg.src = data.image;
        modalImg.alt = `${data.title} Mockup`;
        modalDesc.textContent = data.description;

        if (specsContainer) {
            specsContainer.innerHTML = '';
            (data.specs || []).forEach(spec => {
                const row = document.createElement('div');
                row.className = 'modal-spec-row';

                const label = document.createElement('span');
                label.className = 'mono-tag';
                label.textContent = spec.label;

                const val = document.createElement('span');
                val.className = 'modal-spec-val';
                val.textContent = spec.value;

                row.appendChild(label);
                row.appendChild(val);
                specsContainer.appendChild(row);
            });
        }

        if (data.live && data.live !== '#') {
            liveBtn.style.display = 'inline-flex';
            liveBtn.href = data.live;
        } else {
            liveBtn.style.display = 'none';
        }

        if (data.repo && data.repo !== '#') {
            repoBtn.style.display = 'inline-flex';
            repoBtn.href = data.repo;
        } else {
            repoBtn.style.display = 'none';
        }

        tagsContainer.innerHTML = '';
        data.tags.forEach(tag => {
            const span = document.createElement('span');
            span.className = 'modal-tag';
            span.textContent = tag;
            tagsContainer.appendChild(span);
        });

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    projectRows.forEach(row => {
        const projectId = row.getAttribute('data-project');

        row.addEventListener('pointerenter', () => setActiveProject(projectId));
        row.addEventListener('focusin', () => setActiveProject(projectId));

        row.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            setActiveProject(projectId);
            openModal(projectId);
        });

        row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveProject(projectId);
                openModal(projectId);
            }
        });
    });

    if (stageInspectBtn) {
        stageInspectBtn.addEventListener('click', () => openModal(activeProjectId));
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // ----------------------------------------------------------------------
    // 9. About Discipline <-> Stack Ledger Highlight
    // ----------------------------------------------------------------------
    const disciplineCells = document.querySelectorAll('.discipline-cell');
    const stackLedger = document.querySelector('#stack-ledger');
    const ledgerRows = document.querySelectorAll('.ledger-row');

    if (disciplineCells.length && stackLedger && ledgerRows.length) {
        const setStackHighlight = (group) => {
            if (!group) {
                stackLedger.classList.remove('has-highlight');
                ledgerRows.forEach(row => row.classList.remove('is-highlighted'));
                disciplineCells.forEach(cell => cell.classList.remove('is-highlighted'));
                return;
            }
            stackLedger.classList.add('has-highlight');
            ledgerRows.forEach(row => {
                row.classList.toggle('is-highlighted', row.getAttribute('data-stack-group') === group);
            });
            disciplineCells.forEach(cell => {
                cell.classList.toggle('is-highlighted', cell.getAttribute('data-stack-group') === group);
            });
        };

        disciplineCells.forEach(cell => {
            const group = cell.getAttribute('data-stack-group');
            cell.addEventListener('pointerenter', () => setStackHighlight(group));
            cell.addEventListener('pointerleave', () => setStackHighlight(null));
        });
    }

    // ----------------------------------------------------------------------
    // 10. Toast Notification, Copy Email & Real Contact Form Delivery
    // ----------------------------------------------------------------------
    const showToast = (message, type = 'success') => {
        const toast = document.querySelector('#toast');
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.className = 'toast';
        }, 4200);
    };

    const copyEmailBtn = document.querySelector('#copy-email-btn');
    const EMAIL_ADDRESS = 'kidus6135@gmail.com';

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            let copied = false;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(EMAIL_ADDRESS);
                    copied = true;
                }
            } catch {
                copied = false;
            }

            if (!copied) {
                const tempInput = document.createElement('input');
                tempInput.value = EMAIL_ADDRESS;
                document.body.appendChild(tempInput);
                tempInput.select();
                copied = document.execCommand('copy');
                document.body.removeChild(tempInput);
            }

            if (copied) {
                copyEmailBtn.textContent = 'Copied';
                copyEmailBtn.classList.add('copied');
                showToast(`Copied ${EMAIL_ADDRESS}`);
                setTimeout(() => {
                    copyEmailBtn.textContent = 'Copy';
                    copyEmailBtn.classList.remove('copied');
                }, 2000);
            } else {
                showToast(`Email: ${EMAIL_ADDRESS}`);
            }
        });
    }

    // Direct static-site delivery endpoint (FormSubmit -> kidus6135@gmail.com).
    // Swap CONTACT_ENDPOINT with a Web3Forms or Formspree URL anytime if preferred.
    const CONTACT_ENDPOINT = 'https://formsubmit.co/ajax/kidus6135@gmail.com';
    const contactForm = document.querySelector('#contact-form');
    const formStatus = document.querySelector('#form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(contactForm);
            if (formData.get('_honey')) return;

            const submitBtn = document.querySelector('#submit-btn');
            const originalText = submitBtn ? submitBtn.textContent : 'Send Message';
            const name = String(formData.get('name') || '').trim();
            const email = String(formData.get('email') || '').trim();
            const message = String(formData.get('message') || '').trim();

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }
            if (formStatus) {
                formStatus.textContent = '';
                formStatus.className = 'form-status';
            }

            try {
                const response = await fetch(CONTACT_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        message,
                        _replyto: email,
                        _subject: `Portfolio Inquiry from ${name || 'Visitor'}`,
                        _template: 'table'
                    })
                });

                const result = await response.json().catch(() => ({}));
                if (!response.ok || result.success === false || result.success === 'false') {
                    throw new Error(result.message || 'Unable to send message right now.');
                }

                const successMsg = `Message delivered, ${name || 'thank you'}.`;
                showToast(successMsg);
                if (formStatus) {
                    formStatus.textContent = successMsg;
                    formStatus.className = 'form-status is-success';
                }
                contactForm.reset();
            } catch (err) {
                const errorMsg = `Delivery failed. Please email ${EMAIL_ADDRESS} directly.`;
                showToast(errorMsg, 'error');
                if (formStatus) {
                    formStatus.textContent = errorMsg;
                    formStatus.className = 'form-status is-error';
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        });
    }
});
