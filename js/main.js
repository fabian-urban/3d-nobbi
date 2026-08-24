// main.js

document.addEventListener('DOMContentLoaded', () => {

    // ── Footer: current year ──────────────────────────────────────────────────
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // ── BFCache fix: reset stuck button animations (Safari / Chrome back button) ──
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            if (document.activeElement) document.activeElement.blur();
            document.querySelectorAll('a.btn').forEach(btn => {
                btn.classList.remove('clicked');
                btn.style.transition = 'none';
                btn.style.transform  = 'none';
                requestAnimationFrame(() => {
                    btn.style.transition = '';
                    btn.style.transform  = '';
                });
            });
        }
    });

    // ── Navigation: scroll shadow & mobile menu ───────────────────────────────
    const appBar     = document.getElementById('appBar');
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav  = document.getElementById('mobileNav');
    const navBackdrop = document.getElementById('navBackdrop');

    if (appBar) {
        window.addEventListener('scroll', () => {
            appBar.classList.toggle('scrolled', window.scrollY > 0);
        }, { passive: true });
    }

    function toggleMenu() {
        mobileNav.classList.toggle('open');
        navBackdrop.classList.toggle('open');
    }

    if (menuToggle && mobileNav && navBackdrop) {
        menuToggle.addEventListener('click', toggleMenu);
        navBackdrop.addEventListener('click', toggleMenu);
    }

    // ── Animated button navigation (scale-press before page change) ───────────
    document.querySelectorAll('a.btn').forEach(button => {
        button.addEventListener('click', function (e) {
            const target = this.getAttribute('href');
            if (target && !target.startsWith('http') && !target.startsWith('mailto')) {
                e.preventDefault();
                this.classList.add('clicked');
                setTimeout(() => {
                    this.classList.remove('clicked');
                    setTimeout(() => {
                        this.style.transition = 'none';
                        this.style.transform  = 'scale(1)';
                        window.location.href  = target;
                        setTimeout(() => {
                            this.style.transition = '';
                            this.style.transform  = '';
                        }, 50);
                    }, 60);
                }, 60);
            }
        });
    });

    // ── Mini carousels (Projektliste) + enhanced Lightbox gallery ─────────────
    const lightbox      = document.getElementById('lightbox');
    const lightboxImg   = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev  = document.getElementById('lightboxPrev');
    const lightboxNext  = document.getElementById('lightboxNext');

    // Lightbox gallery state
    let lbImages = [];
    let lbIndex = 0;

    function updateLightboxImage() {
        if (!lightboxImg) return;
        lightboxImg.src = lbImages[lbIndex] || '';
    }

    function openLightboxGallery(images, startIndex = 0) {
        lbImages = images.slice();
        lbIndex = Math.max(0, Math.min(startIndex, lbImages.length - 1));
        updateLightboxImage();
        if (lightbox) {
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => { if (lightboxImg) lightboxImg.src = ''; }, 300);
    }

    function goLightbox(delta) {
        if (!lbImages.length) return;
        lbIndex = (lbIndex + delta + lbImages.length) % lbImages.length;
        updateLightboxImage();
    }

    // Wire lightbox controls if present
    if (lightbox && lightboxImg && lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); goLightbox(-1); });
        if (lightboxNext) lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); goLightbox(1); });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') goLightbox(-1);
            if (e.key === 'ArrowRight') goLightbox(1);
        });
    }

    // Initialize mini carousels inside project cards
    document.querySelectorAll('.mini-carousel').forEach(carousel => {
        const slidesWrap = carousel.querySelector('.mini-slides');
        const imgs = Array.from(carousel.querySelectorAll('.mini-slide img'));
        const prev = carousel.querySelector('.mini-prev');
        const next = carousel.querySelector('.mini-next');
        let idx = 0;

        function show(i) {
            if (!slidesWrap) return;
            idx = (i + imgs.length) % imgs.length;
            slidesWrap.style.transform = `translateX(-${idx * 100}%)`;
        }

        if (prev) prev.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
        if (next) next.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });

        // Click on carousel opens the lightbox with that project's images
        carousel.addEventListener('click', (e) => {
            if ((e.target.closest('button'))) return; // ignore clicks on nav buttons
            const imageSrcs = imgs.map(img => img.src).filter(Boolean);
            openLightboxGallery(imageSrcs, idx);
        });

        // ensure initial position
        show(0);
    });

    // ── Hero: parallax / blur / opacity on scroll ─────────────────────────────
    const heroBg = document.querySelector('.hero-bg-feature');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            const fromTop      = window.scrollY;
            const blurValue    = Math.min(10, fromTop / 50);
            const opacityValue = Math.max(0, 1 - ((fromTop / document.documentElement.scrollHeight) * 2));
            const scaleValue   = 1 + (fromTop / 2000);

            heroBg.style.transform = `scale(${scaleValue})`;
            heroBg.style.filter    = `blur(${blurValue}px)`;
            heroBg.style.opacity   = opacityValue.toString();
        }, { passive: true });
    }

    // ── Showcase carousel (Startseite) ────────────────────────────────────────
    const showcaseCarousel = document.getElementById('showcaseCarousel');
    const showcaseDots     = document.querySelectorAll('.showcase-dots button');
    const showcasePrevBtn  = document.getElementById('showcasePrev');
    const showcaseNextBtn  = document.getElementById('showcaseNext');

    if (showcaseCarousel && showcaseDots.length) {
        const cards = showcaseCarousel.querySelectorAll('.showcase-card');

        const setActiveDot = (index) => {
            showcaseDots.forEach((d, i) => d.classList.toggle('active', i === index));
        };

        const computeActiveIndex = () => {
            const center = showcaseCarousel.scrollLeft + showcaseCarousel.offsetWidth / 2;
            let active = 0;
            cards.forEach((card, i) => {
                const cardCenter = card.offsetLeft + card.offsetWidth / 2;
                if (Math.abs(cardCenter - center) < Math.abs((cards[active].offsetLeft + cards[active].offsetWidth / 2) - center)) {
                    active = i;
                }
            });
            return active;
        };

        // Sync dots on scroll
        let ticking = false;
        showcaseCarousel.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    setActiveDot(computeActiveIndex());
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        // Dot click → scroll to card
        showcaseDots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                const card = cards[i];
                if (card) {
                    showcaseCarousel.scrollTo({
                        left: card.offsetLeft - (showcaseCarousel.offsetWidth - card.offsetWidth) / 2,
                        behavior: 'smooth',
                    });
                }
            });
        });

        // Card click → center card
        cards.forEach(card => {
            card.addEventListener('click', () => {
                const center     = showcaseCarousel.scrollLeft + showcaseCarousel.offsetWidth / 2;
                const cardCenter = card.offsetLeft + card.offsetWidth / 2;
                if (Math.abs(cardCenter - center) > 10) {
                    showcaseCarousel.scrollTo({
                        left: card.offsetLeft - (showcaseCarousel.offsetWidth - card.offsetWidth) / 2,
                        behavior: 'smooth',
                    });
                }
            });
        });

        // Prev / Next buttons
        if (showcasePrevBtn && showcaseNextBtn) {
            const scrollToCard = (direction) => {
                const center = showcaseCarousel.scrollLeft + showcaseCarousel.offsetWidth / 2;
                let target   = null;

                if (direction === 'next') {
                    target = Array.from(cards).find(c => (c.offsetLeft + c.offsetWidth / 2) > center + 10);
                    if (!target) target = cards[0];
                } else {
                    for (let i = cards.length - 1; i >= 0; i--) {
                        if ((cards[i].offsetLeft + cards[i].offsetWidth / 2) < center - 10) {
                            target = cards[i];
                            break;
                        }
                    }
                    if (!target) target = cards[cards.length - 1];
                }

                if (target) {
                    showcaseCarousel.scrollTo({
                        left: target.offsetLeft - (showcaseCarousel.offsetWidth - target.offsetWidth) / 2,
                        behavior: 'smooth',
                    });
                }
            };

            showcasePrevBtn.addEventListener('click', () => scrollToCard('prev'));
            showcaseNextBtn.addEventListener('click', () => scrollToCard('next'));
        }

        // Initial dot sync
        setTimeout(() => setActiveDot(computeActiveIndex()), 50);
    }

    // ── Contact form submission ───────────────────────────────────────────────
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const submitBtn    = contactForm.querySelector('button[type="submit"]');
        const successEl    = document.getElementById('formSuccess');
        const errorEl      = document.getElementById('formError');
        const fileInput    = document.getElementById('attachment');
        const fileNameEl   = document.getElementById('fileName');
        const resetFormBtn = document.getElementById('resetFormBtn');
        const nextInput    = document.getElementById('_next');

        // Set dynamic redirect URL for FormSubmit so user returns to contact page with success state
        if (nextInput) {
            nextInput.value = window.location.href.split('?')[0] + '?success=true';
        }

        // Show success state if returning from submission redirect
        if (window.location.search.includes('success=true')) {
            contactForm.style.display = 'none';
            if (successEl) successEl.hidden = false;
        }

        const previewContainer = document.getElementById('filePreviewContainer');
        const previewList      = document.getElementById('filePreviewList');
        const fileSizeBar      = document.getElementById('fileSizeBar');
        const fileSizeText     = document.getElementById('fileSizeText');
        const MAX_TOTAL_SIZE   = 10 * 1024 * 1024; // 10 MB

        let selectedFiles = [];

        function syncFileInputAndRender() {
            // Re-populate fileInput.files using DataTransfer API
            if (window.DataTransfer && fileInput) {
                const dt = new DataTransfer();
                selectedFiles.forEach(file => dt.items.add(file));
                fileInput.files = dt.files;
            }

            if (!previewContainer || !previewList) return;

            if (selectedFiles.length === 0) {
                previewContainer.hidden = true;
                previewList.innerHTML = '';
                if (fileNameEl) fileNameEl.textContent = 'Dateien anheften (STL, 3MF, STEP, PNG, max. 10MB)';
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            previewContainer.hidden = false;
            previewList.innerHTML = '';

            let totalBytes = 0;

            selectedFiles.forEach((file, index) => {
                totalBytes += file.size;

                const item = document.createElement('div');
                item.className = 'file-preview-item';
                item.title = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

                // X Remove button
                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'file-preview-remove';
                removeBtn.innerHTML = '<span class="material-icons">close</span>';
                removeBtn.title = 'Datei entfernen';
                removeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectedFiles.splice(index, 1);
                    syncFileInputAndRender();
                });
                item.appendChild(removeBtn);

                const ext = file.name.split('.').pop().toLowerCase();
                const isImage = file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);

                if (isImage) {
                    const img = document.createElement('img');
                    img.src = URL.createObjectURL(file);
                    img.alt = file.name;
                    item.appendChild(img);
                } else {
                    let iconName = 'insert_drive_file';
                    if (['stl', '3mf', 'step', 'stp', 'obj', 'ply'].includes(ext)) {
                        iconName = '3d_rotation';
                    } else if (ext === 'pdf') {
                        iconName = 'picture_as_pdf';
                    } else if (['zip', 'rar', '7z'].includes(ext)) {
                        iconName = 'folder_zip';
                    }

                    const iconContainer = document.createElement('div');
                    iconContainer.className = 'file-preview-icon';
                    iconContainer.innerHTML = `
                        <span class="material-icons">${iconName}</span>
                        <span class="file-preview-ext">.${ext}</span>
                    `;
                    item.appendChild(iconContainer);
                }

                previewList.appendChild(item);
            });

            // Update size bar and text
            const sizeInMB = (totalBytes / (1024 * 1024)).toFixed(1);
            const percentage = Math.min(100, (totalBytes / MAX_TOTAL_SIZE) * 100);

            if (fileSizeBar) {
                fileSizeBar.style.width = `${percentage}%`;
                fileSizeBar.classList.toggle('error', totalBytes > MAX_TOTAL_SIZE);
            }

            if (fileSizeText) {
                if (totalBytes > MAX_TOTAL_SIZE) {
                    fileSizeText.textContent = `${sizeInMB} MB / 10 MB (Zu groß!)`;
                    fileSizeText.classList.add('error');
                    if (submitBtn) submitBtn.disabled = true;
                } else {
                    fileSizeText.textContent = `${sizeInMB} MB / 10 MB genutzt`;
                    fileSizeText.classList.remove('error');
                    if (submitBtn) submitBtn.disabled = false;
                }
            }

            if (fileNameEl) {
                fileNameEl.textContent = selectedFiles.length === 1 
                    ? `1 Datei angeheftet (weitere hinzufügen)` 
                    : `${selectedFiles.length} Dateien angeheftet (weitere hinzufügen)`;
            }
        }

        // File selection handler
        if (fileInput) {
            fileInput.addEventListener('change', () => {
                if (fileInput.files) {
                    for (const file of Array.from(fileInput.files)) {
                        // Prevent duplicates by checking name & size
                        if (!selectedFiles.some(f => f.name === file.name && f.size === file.size)) {
                            selectedFiles.push(file);
                        }
                    }
                }
                syncFileInputAndRender();
            });
        }

        // Reset form to send another message
        if (resetFormBtn) {
            resetFormBtn.addEventListener('click', () => {
                if (successEl) successEl.hidden = true;
                contactForm.style.display = 'block';
                contactForm.reset();
                selectedFiles = [];
                syncFileInputAndRender();
                if (window.history.replaceState) {
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
            });
        }

        contactForm.addEventListener('submit', () => {
            submitBtn.disabled    = true;
            submitBtn.textContent = 'Wird gesendet …';
            if (errorEl) errorEl.hidden = true;
            if (successEl) successEl.hidden = true;
            // Native form submit proceeds to FormSubmit which streams files and redirects to _next
        });
    }

});
