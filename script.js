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
    // 2. Hero Cursor Grid Spotlight & Magnetic Micro-Pull
    // ----------------------------------------------------------------------
    const hero = document.querySelector('.hero');
    if (hero && !prefersReducedMotion) {
        let targetX = hero.clientWidth * 0.5;
        let targetY = hero.clientHeight * 0.35;
        let currentX = targetX;
        let currentY = targetY;
        let rafId = null;

        const updateSpotlight = () => {
            currentX += (targetX - currentX) * 0.16;
            currentY += (targetY - currentY) * 0.16;
            hero.style.setProperty('--mx', `${currentX}px`);
            hero.style.setProperty('--my', `${currentY}px`);

            if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
                rafId = requestAnimationFrame(updateSpotlight);
            } else {
                rafId = null;
            }
        };

        hero.addEventListener('pointermove', (e) => {
            const rect = hero.getBoundingClientRect();
            targetX = e.clientX - rect.left;
            targetY = e.clientY - rect.top;
            if (!rafId) {
                rafId = requestAnimationFrame(updateSpotlight);
            }
        });
    }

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
    // 3. Interactive Hero Stack Overview Tabs
    // ----------------------------------------------------------------------
    const specContent = {
        frontend: {
            detail: 'Component-driven interfaces with predictable state and fast rendering.'
        },
        backend: {
            detail: 'RESTful APIs, JWT authentication, and server architecture with Django, Laravel, PHP, and Python.'
        },
        infra: {
            detail: 'Relational modeling in PostgreSQL and MySQL, caching with Redis, and Dockerized environments.'
        }
    };

    const specTabs = document.querySelectorAll('.spec-tab');
    const specDetail = document.querySelector('#spec-detail');

    specTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const key = tab.getAttribute('data-spec');
            const info = specContent[key];
            if (!info) return;

            specTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            if (specDetail) {
                specDetail.style.opacity = '0';
                setTimeout(() => {
                    specDetail.textContent = info.detail;
                    specDetail.style.opacity = '1';
                }, 110);
            }
        });
    });

    // ----------------------------------------------------------------------
    // 5. Scroll Progress, Hero Unfold, Spy & Back-to-Top
    // ----------------------------------------------------------------------
    const sections = document.querySelectorAll('section, header');
    const navItems = document.querySelectorAll('.nav-links li a');
    const nav = document.querySelector('.navbar');
    const scrollTopBtn = document.querySelector('#scrollTopBtn');
    const scrollProgress = document.querySelector('#scroll-progress');
    const heroInner = document.querySelector('#hero-inner');

    const handleScroll = () => {
        const scrollPosition = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (scrollProgress && docHeight > 0) {
            const pct = Math.min(1, Math.max(0, scrollPosition / docHeight));
            scrollProgress.style.transform = `scaleX(${pct})`;
        }

        if (hero && heroInner && !prefersReducedMotion) {
            const heroHeight = hero.offsetHeight || 1;
            const ratio = Math.min(1, Math.max(0, scrollPosition / heroHeight));
            const scale = 1 - ratio * 0.035;
            const opacity = 1 - ratio * 0.65;
            heroInner.style.transform = `scale(${scale.toFixed(4)})`;
            heroInner.style.opacity = opacity.toFixed(3);
        }

        if (nav) {
            nav.classList.toggle('scrolled', scrollPosition > 24);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('show', scrollPosition > 350);
        }

        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 130;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${currentSectionId}`) {
                item.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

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
        'hotel-reservation': {
            index: '01',
            category: 'MULTI-PROPERTY SYSTEM',
            title: 'Hotel Reservation System',
            image: 'hotel_reservation.png',
            tags: ['React', 'Full-Stack', 'Multi-Hotel Management', 'Tailwind CSS'],
            description: 'A comprehensive full-stack hotel reservation management system (ADAR Hotels) that allows multiple hotels to seamlessly manage room inventories, guest reservations, booking calendars, pricing, and daily hotel operations from a single centralized web platform.',
            live: 'https://adar-hotels.vercel.app/reservation',
            repo: 'https://github.com/eyyuf/hotel_reservation'
        },
        'edgeforge': {
            index: '02',
            category: 'ANALYTICS & TRADING',
            title: 'EdgeForge',
            image: 'Screenshot 2026-04-27 184549.png',
            tags: ['React', 'Django', 'PostgreSQL', 'Analytics'],
            description: 'A full-stack trade journal platform built with React and Django. Designed for active financial traders to track, analyze, and refine trading performance with deep analytical insights into execution patterns and risk management.',
            live: 'https://edgeforge-nu.vercel.app/',
            repo: 'https://github.com/Kidkasam/edgeforge'
        },
        'kfits': {
            index: '03',
            category: 'E-COMMERCE',
            title: 'Kfits',
            image: 'Screenshot 2026-04-27 185310.png',
            tags: ['React', 'Django', 'E-Commerce', 'Responsive'],
            description: 'A premium menswear and sustainable fashion store developed using React and Django. Delivers a modern, fast, and high-converting shopping experience with seamless product catalog exploration and checkout flow.',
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

    let activeProjectId = 'hotel-reservation';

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

        if (modalEyebrow) modalEyebrow.textContent = `${data.index} — ${data.category}`;
        modalTitle.textContent = data.title;
        modalImg.src = data.image;
        modalImg.alt = `${data.title} Mockup`;
        modalDesc.textContent = data.description;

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
