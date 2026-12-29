import {
    EMAIL_ADDRESS,
    CONTACT_ENDPOINT,
    EXPERIENCE_DATA,
    PROJECT_DATA,
    BLENDER_WORKS,
    classifyContactResponse,
    validateContactPayload
} from './portfolio-utils.mjs';

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ----------------------------------------------------------------------
    // 1. Render Verified Experience Timeline
    // ----------------------------------------------------------------------
    const experienceList = document.querySelector('#experience-list');
    if (experienceList) {
        EXPERIENCE_DATA.forEach((entry) => {
            const item = document.createElement('article');
            item.className = 'timeline-item scroll-reveal';

            const meta = document.createElement('div');
            meta.className = 'timeline-meta';

            const period = document.createElement('span');
            period.className = 'mono-tag timeline-period';
            period.textContent = entry.period;

            const loc = document.createElement('span');
            loc.className = 'mono-tag';
            loc.textContent = entry.location;

            meta.append(period, loc);

            const body = document.createElement('div');
            body.className = 'timeline-body';

            const role = document.createElement('h3');
            role.textContent = entry.role;

            const org = document.createElement('p');
            org.className = 'timeline-org';
            org.textContent = entry.org;

            const ul = document.createElement('ul');
            ul.className = 'timeline-bullets';
            entry.highlights.forEach((text) => {
                const li = document.createElement('li');
                li.textContent = text;
                ul.appendChild(li);
            });

            body.append(role, org, ul);

            if (Array.isArray(entry.tags) && entry.tags.length) {
                const tagRow = document.createElement('div');
                tagRow.className = 'card-tags timeline-tags';
                entry.tags.forEach((tag) => {
                    const span = document.createElement('span');
                    span.className = 'card-tag';
                    span.textContent = tag;
                    tagRow.appendChild(span);
                });
                body.appendChild(tagRow);
            }

            item.append(meta, body);
            experienceList.appendChild(item);
        });
    }

    // ----------------------------------------------------------------------
    // 1b. Render 3D & Blender Showcase + Accessible Media Lightbox
    // ----------------------------------------------------------------------
    const blenderGrid = document.querySelector('#blender-grid');
    const lightbox = document.querySelector('#media-lightbox');
    const closeLightboxBtn = document.querySelector('#close-lightbox-btn');
    const lightboxImg = document.querySelector('#lightbox-image');
    const lightboxTitle = document.querySelector('#lightbox-title');
    const lightboxCaption = document.querySelector('#lightbox-caption');
    const lightboxDownload = document.querySelector('#lightbox-download');
    let lastLightboxTrigger = null;

    const openLightbox = (work, view, triggerEl) => {
        if (!lightbox || !lightboxImg) return;
        lastLightboxTrigger = triggerEl || document.activeElement;
        lightboxImg.src = view.src;
        lightboxImg.alt = view.alt;
        lightboxImg.width = view.width;
        lightboxImg.height = view.height;
        if (lightboxTitle) lightboxTitle.textContent = work.title;
        if (lightboxCaption) lightboxCaption.textContent = `${view.label} · ${work.stats.join(' · ')}`;
        if (lightboxDownload) {
            lightboxDownload.href = work.blendFile;
            lightboxDownload.setAttribute('download', work.blendName);
            lightboxDownload.textContent = `Download ${work.blendName} (${work.blendSize}) ↓`;
        }
        lightbox.hidden = false;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (closeLightboxBtn) closeLightboxBtn.focus();
    };

    const closeLightbox = () => {
        if (!lightbox || lightbox.hidden) return;
        lightbox.classList.remove('active');
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
            lastLightboxTrigger.focus();
        }
        lastLightboxTrigger = null;
    };

    if (closeLightboxBtn) {
        closeLightboxBtn.addEventListener('click', closeLightbox);
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
            e.preventDefault();
            closeLightbox();
        }
    });

    if (blenderGrid) {
        BLENDER_WORKS.forEach((work) => {
            const card = document.createElement('article');
            card.className = 'blender-card scroll-reveal';

            let activeView = work.views[0];

            const mediaBtn = document.createElement('button');
            mediaBtn.type = 'button';
            mediaBtn.className = 'blender-media-btn';
            mediaBtn.setAttribute('aria-label', `Inspect full preview of ${work.title}`);

            const img = document.createElement('img');
            img.src = activeView.src;
            img.alt = activeView.alt;
            img.width = activeView.width;
            img.height = activeView.height;
            img.loading = 'lazy';
            img.decoding = 'async';
            mediaBtn.appendChild(img);
            mediaBtn.addEventListener('click', () => openLightbox(work, activeView, mediaBtn));
            card.appendChild(mediaBtn);

            if (work.views.length > 1) {
                const tabRow = document.createElement('div');
                tabRow.className = 'blender-view-tabs';
                tabRow.setAttribute('role', 'tablist');
                tabRow.setAttribute('aria-label', `${work.title} preview mode`);

                const btns = work.views.map((view, idx) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = `blender-view-tab${idx === 0 ? ' active' : ''}`;
                    b.setAttribute('role', 'tab');
                    b.setAttribute('aria-selected', String(idx === 0));
                    b.textContent = view.label;
                    b.addEventListener('click', () => {
                        activeView = view;
                        img.src = view.src;
                        img.alt = view.alt;
                        img.width = view.width;
                        img.height = view.height;
                        btns.forEach((other, j) => {
                            const sel = j === idx;
                            other.classList.toggle('active', sel);
                            other.setAttribute('aria-selected', String(sel));
                        });
                    });
                    return b;
                });

                btns.forEach((b) => tabRow.appendChild(b));
                card.appendChild(tabRow);
            }

            const body = document.createElement('div');
            body.className = 'blender-card-body';

            const top = document.createElement('div');
            top.className = 'blender-card-top';
            const num = document.createElement('span');
            num.className = 'mono-tag';
            num.textContent = work.index;
            const cat = document.createElement('span');
            cat.className = 'mono-tag';
            cat.textContent = work.category;
            top.append(num, cat);

            const title = document.createElement('h3');
            title.textContent = work.title;

            const desc = document.createElement('p');
            desc.textContent = work.description;

            const tags = document.createElement('div');
            tags.className = 'card-tags';
            work.stats.forEach((s) => {
                const span = document.createElement('span');
                span.className = 'card-tag';
                span.textContent = s;
                tags.appendChild(span);
            });

            const footer = document.createElement('div');
            footer.className = 'blender-card-footer';

            const inspectBtn = document.createElement('button');
            inspectBtn.type = 'button';
            inspectBtn.className = 'btn-inline';
            inspectBtn.textContent = 'View Full';
            inspectBtn.addEventListener('click', () => openLightbox(work, activeView, inspectBtn));

            const dl = document.createElement('a');
            dl.className = 'btn primary-btn blender-download-btn';
            dl.href = work.blendFile;
            dl.setAttribute('download', work.blendName);
            dl.textContent = `Download .blend (${work.blendSize}) ↓`;

            footer.append(inspectBtn, dl);
            body.append(top, title, desc, tags, footer);
            card.appendChild(body);
            blenderGrid.appendChild(card);
        });
    }

    // ----------------------------------------------------------------------
    // 2. Accessible Mobile Navigation Drawer
    // ----------------------------------------------------------------------
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    const closeMobileMenu = (restoreFocus = false) => {
        if (!hamburger || !navLinks) return;
        const wasOpen = navLinks.classList.contains('active');
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open menu');
        if (restoreFocus && wasOpen) hamburger.focus();
    };

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isActive = hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', String(isActive));
            hamburger.setAttribute('aria-label', isActive ? 'Close menu' : 'Open menu');
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => closeMobileMenu(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMobileMenu(true);
            }
        });
    }

    // ----------------------------------------------------------------------
    // 3. Lightweight Hero Spotlight & Magnetic Micro-Pull Buttons
    // ----------------------------------------------------------------------
    const hero = document.querySelector('.hero');
    if (hero && !prefersReducedMotion) {
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            hero.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
            hero.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
        }, { passive: true });
    }

    if (!prefersReducedMotion) {
        document.querySelectorAll('.magnetic-btn').forEach((btn) => {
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
    // 4. Scroll Progress, Active Nav Spy & Back-to-Top (Zero Layout Reads)
    // ----------------------------------------------------------------------
    const contentSections = Array.from(document.querySelectorAll('section[id]'));
    const navItems = document.querySelectorAll('.nav-links li a');
    const nav = document.querySelector('.navbar');
    const scrollTopBtn = document.querySelector('#scrollTopBtn');
    const scrollProgress = document.querySelector('#scroll-progress');

    let cachedDocHeight = 1;
    let cachedHeroHeight = window.innerHeight || 1;
    let sectionOffsets = [];
    let lastActiveNavId = '';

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

        if (nav) {
            nav.classList.toggle('scrolled', scrollPosition > 24);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('show', scrollPosition > 350);
        }

        let currentSectionId = 'home';
        const firstOffset = sectionOffsets.length ? sectionOffsets[0].top : cachedHeroHeight;
        if (scrollPosition >= firstOffset - 160) {
            for (let i = 0; i < sectionOffsets.length; i++) {
                if (scrollPosition >= sectionOffsets[i].top - 180) {
                    currentSectionId = sectionOffsets[i].id;
                }
            }
        }

        if (currentSectionId !== lastActiveNavId) {
            lastActiveNavId = currentSectionId;
            navItems.forEach((item) => {
                item.classList.toggle('active', item.getAttribute('href') === `#${currentSectionId}`);
            });
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    document.querySelectorAll('a[href="#home"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            history.replaceState(null, '', '#home');
        });
    });

    // ----------------------------------------------------------------------
    // 5. Scroll Reveal Observer
    // ----------------------------------------------------------------------
    const revealEls = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // ----------------------------------------------------------------------
    // 6. Theme Toggle (Dark Default / Architectural Light)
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
    // 7. Accessible About Capability Tabs <-> Stack Ledger Highlight
    // ----------------------------------------------------------------------
    const disciplineTabs = Array.from(document.querySelectorAll('.discipline-cell'));
    const stackLedger = document.querySelector('#stack-ledger');
    const ledgerRows = Array.from(document.querySelectorAll('.ledger-row'));

    if (disciplineTabs.length && stackLedger && ledgerRows.length) {
        let selectedGroup = 'frontend';

        const applyStackHighlight = (activeGroup, lockSelection = false) => {
            if (lockSelection) selectedGroup = activeGroup;

            disciplineTabs.forEach((tab) => {
                const grp = tab.getAttribute('data-stack-group');
                const isSel = grp === selectedGroup;
                tab.classList.toggle('is-selected', isSel);
                tab.setAttribute('aria-selected', String(isSel));
                tab.setAttribute('tabindex', isSel ? '0' : '-1');
                tab.classList.toggle('is-highlighted', activeGroup !== null && grp === activeGroup);
            });

            const focusGrp = activeGroup || selectedGroup;
            stackLedger.classList.toggle('has-highlight', Boolean(focusGrp));
            ledgerRows.forEach((row) => {
                row.classList.toggle('is-highlighted', row.getAttribute('data-stack-group') === focusGrp);
            });
        };

        applyStackHighlight(null, false);

        disciplineTabs.forEach((tab, idx) => {
            const grp = tab.getAttribute('data-stack-group');

            tab.addEventListener('pointerenter', () => applyStackHighlight(grp, false));
            tab.addEventListener('pointerleave', () => applyStackHighlight(null, false));
            tab.addEventListener('click', () => applyStackHighlight(grp, true));

            tab.addEventListener('keydown', (e) => {
                let nextIdx = idx;
                if (e.key === 'ArrowRight') nextIdx = (idx + 1) % disciplineTabs.length;
                else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + disciplineTabs.length) % disciplineTabs.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = disciplineTabs.length - 1;
                else return;

                e.preventDefault();
                const targetTab = disciplineTabs[nextIdx];
                applyStackHighlight(targetTab.getAttribute('data-stack-group'), true);
                targetTab.focus();
            });
        });
    }

    // ----------------------------------------------------------------------
    // 8. Project Sticky Stage + Accessible Case Study Modal (Focus Trap, Tabs, Iframe Fallback)
    // ----------------------------------------------------------------------
    const projectRows = document.querySelectorAll('.project-row');
    const stageImageWrap = document.querySelector('.stage-image-wrap');
    const stageImage = document.querySelector('#stage-image');
    const stageIndex = document.querySelector('#stage-index');
    const stageCategory = document.querySelector('#stage-category');
    const stageTitle = document.querySelector('#stage-title');
    const stageInspectBtn = document.querySelector('#stage-inspect-btn');

    const projectKeys = Object.keys(PROJECT_DATA);
    let activeProjectId = 'maed';

    const setActiveProject = (projectId) => {
        const data = PROJECT_DATA[projectId];
        if (!data || activeProjectId === projectId) return;
        activeProjectId = projectId;

        projectRows.forEach((row) => {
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
                stageImage.width = data.width;
                stageImage.height = data.height;
                stageImageWrap.classList.remove('is-swapping');
            }, prefersReducedMotion ? 0 : 120);
        }
    };

    // Keyboard shortcuts 1–4 to switch projects quickly when modal/inputs are closed
    document.addEventListener('keydown', (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (modal && !modal.hidden) return;
        const num = Number(e.key);
        if (num >= 1 && num <= projectKeys.length) {
            setActiveProject(projectKeys[num - 1]);
        }
    });

    const modal = document.querySelector('#project-modal');
    const closeModalBtn = document.querySelector('#close-modal-btn');
    const mediaBar = document.querySelector('#modal-media-bar');
    const mediaTabShot = document.querySelector('#media-tab-shot');
    const mediaTabLive = document.querySelector('#media-tab-live');
    const mediaOpenLink = document.querySelector('#modal-media-open');
    const shotPane = document.querySelector('#modal-shot-pane');
    const livePane = document.querySelector('#modal-live-pane');
    const liveIframe = document.querySelector('#modal-live-iframe');
    const iframeFallback = document.querySelector('#iframe-fallback');
    const iframeFallbackLink = document.querySelector('#iframe-fallback-link');
    const modalTabs = Array.from(document.querySelectorAll('.modal-tab'));
    const modalPanels = Array.from(document.querySelectorAll('.modal-panel'));

    let lastTriggerEl = null;
    let currentModalLiveUrl = '';
    let iframeTimeoutId = null;

    const clearIframeTimer = () => {
        if (iframeTimeoutId !== null) {
            clearTimeout(iframeTimeoutId);
            iframeTimeoutId = null;
        }
    };

    const setMediaMode = (mode) => {
        const showLive = mode === 'live' && Boolean(currentModalLiveUrl);

        if (mediaTabShot && mediaTabLive) {
            mediaTabShot.classList.toggle('active', !showLive);
            mediaTabShot.setAttribute('aria-selected', String(!showLive));
            mediaTabShot.setAttribute('tabindex', !showLive ? '0' : '-1');

            mediaTabLive.classList.toggle('active', showLive);
            mediaTabLive.setAttribute('aria-selected', String(showLive));
            mediaTabLive.setAttribute('tabindex', showLive ? '0' : '-1');
        }

        if (shotPane) shotPane.hidden = showLive;
        if (livePane) livePane.hidden = !showLive;

        clearIframeTimer();

        if (showLive && liveIframe && iframeFallback) {
            iframeFallback.hidden = true;
            if (liveIframe.getAttribute('src') !== currentModalLiveUrl) {
                liveIframe.setAttribute('src', currentModalLiveUrl);
            }
            if (iframeFallbackLink) iframeFallbackLink.href = currentModalLiveUrl;

            iframeTimeoutId = setTimeout(() => {
                // Show fallback action bar after timeout in case framing is blocked or slow
                iframeFallback.hidden = false;
            }, 6000);
        } else if (liveIframe) {
            liveIframe.removeAttribute('src');
        }
    };

    if (liveIframe) {
        liveIframe.addEventListener('load', () => {
            if (!liveIframe.getAttribute('src')) return;
            clearIframeTimer();
        });
        liveIframe.addEventListener('error', () => {
            clearIframeTimer();
            if (iframeFallback) iframeFallback.hidden = false;
        });
    }

    if (mediaTabShot && mediaTabLive) {
        const mTabs = [mediaTabShot, mediaTabLive];
        mediaTabShot.addEventListener('click', () => setMediaMode('shot'));
        mediaTabLive.addEventListener('click', () => setMediaMode('live'));
        mTabs.forEach((tab, idx) => {
            tab.addEventListener('keydown', (e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const next = mTabs[(idx + 1) % mTabs.length];
                if (!next.hidden) {
                    setMediaMode(next === mediaTabLive ? 'live' : 'shot');
                    next.focus();
                }
            });
        });
    }

    const setModalTab = (index) => {
        modalTabs.forEach((tab, i) => {
            const active = i === index;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
            tab.setAttribute('tabindex', active ? '0' : '-1');
        });
        modalPanels.forEach((panel, i) => {
            panel.hidden = i !== index;
        });
    };

    modalTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => setModalTab(idx));
        tab.addEventListener('keydown', (e) => {
            let nextIdx = idx;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % modalTabs.length;
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + modalTabs.length) % modalTabs.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = modalTabs.length - 1;
            else return;
            e.preventDefault();
            setModalTab(nextIdx);
            modalTabs[nextIdx].focus();
        });
    });

    const getFocusableInModal = () => {
        if (!modal) return [];
        return Array.from(
            modal.querySelectorAll('a[href], button:not([disabled]), iframe, input, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.hidden && el.offsetParent !== null && !el.closest('[hidden]'));
    };

    const fillList = (container, items) => {
        if (!container) return;
        container.innerHTML = '';
        (items || []).forEach((text) => {
            const li = document.createElement('li');
            li.textContent = text;
            container.appendChild(li);
        });
    };

    const openModal = (projectId, triggerEl = null) => {
        const data = PROJECT_DATA[projectId];
        if (!data || !modal) return;

        lastTriggerEl = triggerEl || document.activeElement;
        currentModalLiveUrl = data.live || '';

        const modalEyebrow = document.querySelector('#modal-eyebrow');
        const modalStatusTag = document.querySelector('#modal-status-tag');
        const modalTitle = document.querySelector('#modal-title');
        const modalImg = document.querySelector('#modal-image');
        const modalDesc = document.querySelector('#modal-description');
        const modalArchFlow = document.querySelector('#modal-arch-flow');
        const modalArchNotes = document.querySelector('#modal-arch-notes');
        const modalOwnerRole = document.querySelector('#modal-ownership-role');
        const modalOwnerItems = document.querySelector('#modal-ownership-items');
        const specsContainer = document.querySelector('#modal-specs');
        const tagsContainer = document.querySelector('#modal-tags');
        const liveBtn = document.querySelector('#modal-live-link');
        const repoBtn = document.querySelector('#modal-repo-link');

        if (modalEyebrow) modalEyebrow.textContent = `${data.index} — ${data.category}`;
        if (modalStatusTag) modalStatusTag.textContent = data.statusLabel;
        if (modalTitle) modalTitle.textContent = data.title;
        if (modalImg) {
            modalImg.src = data.image;
            modalImg.alt = `${data.title} Mockup`;
            modalImg.width = data.width;
            modalImg.height = data.height;
        }
        if (modalDesc) modalDesc.textContent = data.description;
        if (modalArchFlow) modalArchFlow.textContent = data.architectureFlow;
        fillList(modalArchNotes, data.architectureNotes);
        if (modalOwnerRole) modalOwnerRole.textContent = data.ownershipRole;
        fillList(modalOwnerItems, data.ownershipItems);

        if (specsContainer) {
            specsContainer.innerHTML = '';
            data.specs.forEach((spec) => {
                const row = document.createElement('div');
                row.className = 'modal-spec-row';
                const label = document.createElement('span');
                label.className = 'mono-tag';
                label.textContent = spec.label;
                const val = document.createElement('span');
                val.className = 'modal-spec-val';
                val.textContent = spec.value;
                row.append(label, val);
                specsContainer.appendChild(row);
            });
        }

        if (tagsContainer) {
            tagsContainer.innerHTML = '';
            data.tags.forEach((tag) => {
                const span = document.createElement('span');
                span.className = 'modal-tag';
                span.textContent = tag;
                tagsContainer.appendChild(span);
            });
        }

        const hasLive = Boolean(currentModalLiveUrl);
        if (mediaBar) mediaBar.hidden = !hasLive;
        if (mediaOpenLink && hasLive) mediaOpenLink.href = currentModalLiveUrl;

        if (liveBtn) {
            liveBtn.style.display = hasLive ? 'inline-flex' : 'none';
            if (hasLive) liveBtn.href = currentModalLiveUrl;
        }
        if (repoBtn) {
            repoBtn.style.display = data.repo ? 'inline-flex' : 'none';
            if (data.repo) repoBtn.href = data.repo;
        }

        setMediaMode('shot');
        setModalTab(0);

        modal.hidden = false;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        if (closeModalBtn) closeModalBtn.focus();
    };

    const closeModal = () => {
        if (!modal || modal.hidden) return;
        clearIframeTimer();
        if (liveIframe) liveIframe.removeAttribute('src');
        modal.classList.remove('active');
        modal.hidden = true;
        document.body.style.overflow = '';

        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus();
        }
        lastTriggerEl = null;
    };

    projectRows.forEach((row) => {
        const projectId = row.getAttribute('data-project');
        const openBtn = row.querySelector('.open-modal');

        row.addEventListener('pointerenter', () => setActiveProject(projectId));
        row.addEventListener('focusin', () => setActiveProject(projectId));

        row.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            setActiveProject(projectId);
            openModal(projectId, openBtn || row);
        });

        row.addEventListener('keydown', (e) => {
            if (e.target !== row) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveProject(projectId);
                openModal(projectId, openBtn || row);
            }
        });
    });

    if (stageInspectBtn) {
        stageInspectBtn.addEventListener('click', () => openModal(activeProjectId, stageInspectBtn));
    }
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (!modal || modal.hidden) return;

        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
            return;
        }

        if (e.key === 'Tab') {
            const focusable = getFocusableInModal();
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // ----------------------------------------------------------------------
    // 9. Toast Notification, Copy Email & Validated Contact Delivery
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

    const attachCopyEmail = (btn, defaultLabel) => {
        if (!btn) return;
        btn.addEventListener('click', async () => {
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
                btn.textContent = 'Copied';
                btn.classList.add('copied');
                showToast(`Copied ${EMAIL_ADDRESS}`);
                setTimeout(() => {
                    btn.textContent = defaultLabel;
                    btn.classList.remove('copied');
                }, 2000);
            } else {
                showToast(`Email: ${EMAIL_ADDRESS}`);
            }
        });
    };

    attachCopyEmail(document.querySelector('#copy-email-btn'), 'Copy');

    const contactForm = document.querySelector('#contact-form');
    const formStatus = document.querySelector('#form-status');

    const clearFieldErrors = () => {
        ['name', 'email', 'message'].forEach((field) => {
            const input = document.querySelector(`#${field}`);
            const errEl = document.querySelector(`#error-${field}`);
            if (input) input.removeAttribute('aria-invalid');
            if (errEl) errEl.textContent = '';
        });
    };

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearFieldErrors();

            const formData = new FormData(contactForm);
            const validation = validateContactPayload({
                name: formData.get('name'),
                email: formData.get('email'),
                message: formData.get('message'),
                honey: formData.get('_honey')
            });

            if (validation.isBot) return;

            if (!validation.valid) {
                Object.entries(validation.fieldErrors).forEach(([field, msg]) => {
                    const input = document.querySelector(`#${field}`);
                    const errEl = document.querySelector(`#error-${field}`);
                    if (input) input.setAttribute('aria-invalid', 'true');
                    if (errEl) errEl.textContent = msg;
                });
                if (formStatus) {
                    formStatus.textContent = validation.error;
                    formStatus.className = 'form-status is-error';
                }
                const firstBad = Object.keys(validation.fieldErrors)[0];
                if (firstBad) document.querySelector(`#${firstBad}`)?.focus();
                return;
            }

            const submitBtn = document.querySelector('#submit-btn');
            const originalText = submitBtn ? submitBtn.textContent : 'Send Message';
            const { name, email, message } = validation.cleaned;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }
            if (formStatus) {
                formStatus.textContent = '';
                formStatus.className = 'form-status';
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 12000);

            try {
                const payload = new FormData();
                payload.append('name', name);
                payload.append('email', email);
                payload.append('message', message);
                payload.append('_replyto', email);
                payload.append('_subject', `Portfolio Inquiry from ${name}`);
                payload.append('_template', 'table');
                payload.append('_captcha', 'false');

                const response = await fetch(CONTACT_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json'
                    },
                    body: payload,
                    signal: controller.signal
                });

                const result = await response.json().catch(() => ({}));
                const outcome = classifyContactResponse(response.ok, result);

                if (outcome.status === 'success') {
                    const successMsg = `Sent. Thanks, ${name}.`;
                    showToast(successMsg);
                    if (formStatus) {
                        formStatus.textContent = successMsg;
                        formStatus.className = 'form-status is-success';
                    }
                    contactForm.reset();
                } else if (outcome.status === 'activation') {
                    showToast('Activation needed — check inbox.', 'error');
                    if (formStatus) {
                        formStatus.textContent = outcome.message;
                        formStatus.className = 'form-status is-warning';
                    }
                } else {
                    showToast(outcome.message, 'error');
                    if (formStatus) {
                        formStatus.textContent = outcome.message;
                        formStatus.className = 'form-status is-error';
                    }
                }
            } catch (err) {
                const mailto = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(`Portfolio Inquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`)}`;
                const isTimeout = err && err.name === 'AbortError';
                const errorMsg = isTimeout
                    ? `Mail server timed out. Email ${EMAIL_ADDRESS} directly:`
                    : `Network error. Email ${EMAIL_ADDRESS} directly:`;
                showToast(errorMsg.replace(/:$/, '.'), 'error');
                if (formStatus) {
                    formStatus.className = 'form-status is-error';
                    formStatus.textContent = `${errorMsg} `;
                    const link = document.createElement('a');
                    link.href = mailto;
                    link.textContent = 'Open mail draft ↗';
                    link.style.textDecoration = 'underline';
                    formStatus.appendChild(link);
                }
            } finally {
                clearTimeout(timeoutId);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        });
    }
});
