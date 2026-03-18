// main.js

document.addEventListener('DOMContentLoaded', () => {
    
    // Set current year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Fix for stuck animations/focus on Safari when using the back button
    window.addEventListener('pageshow', (event) => {
        if (event.persisted && document.activeElement) {
            document.activeElement.blur();
        }
    });

    // --- Navigation (Mobile Menu & Scroll Shadow) ---
    const appBar = document.getElementById('appBar');
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    const navBackdrop = document.getElementById('navBackdrop');

    // Add shadow on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 0) {
            appBar.classList.add('scrolled');
        } else {
            appBar.classList.remove('scrolled');
        }
    });

    function toggleMenu() {
        mobileNav.classList.toggle('open');
        navBackdrop.classList.toggle('open');
    }

    if (menuToggle && mobileNav && navBackdrop) {
        menuToggle.addEventListener('click', toggleMenu);
        navBackdrop.addEventListener('click', toggleMenu);
    }

    // --- Delayed navigation for animated buttons ---
    const animatedButtons = document.querySelectorAll('a.btn');
    animatedButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const target = this.getAttribute('href');
            // If it's an internal link, prevent default and navigate after short delay
            if (target && !target.startsWith('http') && !target.startsWith('mailto')) {
                e.preventDefault();
                
                // Keep the button visually pressed down to enforce animation on fast clicks
                this.classList.add('clicked');
                
                // Release the button so it visually bounces back up
                setTimeout(() => {
                    this.classList.remove('clicked');
                    
                    // Wait for the bounce back transition to almost finish, then navigate
                    setTimeout(() => {
                        window.location.href = target;
                    }, 120); 
                }, 80); // Hold it compressed for a snappy 80ms
            }
        });
    });

    // --- Lightbox Image Viewer (Projekte Seite) ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const projectCards = document.querySelectorAll('.project-card');

    if (lightbox && lightboxImg && lightboxClose) {
        // Open lightbox
        projectCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const imgSrc = card.getAttribute('data-image');
                if (imgSrc) {
                    lightboxImg.src = imgSrc;
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden'; // disable background scroll
                }
            });
        });

        // Close lightbox function
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            setTimeout(() => {
                lightboxImg.src = ''; // Clear image after transition
            }, 300);
        };

        // Close on click close button
        lightboxClose.addEventListener('click', closeLightbox);

        // Close on click outside image
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }

    // --- Hero Scroll Effect (Parallax, Blur, Opacity) ---
    const heroBg = document.querySelector('.hero-bg-feature');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            const fromTop = window.scrollY;
            
            // Calculate blur
            const blurValue = Math.min(10, fromTop / 50); // cap max blur at 10px
            
            // Calculate opacity (fade out as we scroll down)
            const htmlHeight = document.documentElement.scrollHeight;
            const opacityValue = Math.max(0, 1 - ((fromTop / htmlHeight) * 2));
            
            // Calculate scale (zoom in slowly instead of background-size)
            // Example logic zoomed: size + fromTop/3 translates to roughly 1 + fromTop/3000
            const scaleValue = 1 + (fromTop / 2000);

            // Apply effect
            heroBg.style.transform = `scale(${scaleValue})`;
            heroBg.style.filter = `blur(${blurValue}px)`;
            heroBg.style.opacity = opacityValue.toString();
        }, { passive: true }); // Using passive listener for scrolling performance
    }
});
