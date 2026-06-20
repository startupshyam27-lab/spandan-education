/* ==========================================================================
   SPANDAN EDUCATION - FUTURE MAKER
   Main Interactions Script (Vanilla JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 1. LOADER SCREEN REMOVAL
    const loader = document.getElementById('loader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (loader) {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
            }
        }, 500); // 500ms pleasant delay
    });

    // Fallback if window load doesn't fire immediately
    setTimeout(() => {
        if (loader && loader.style.visibility !== 'hidden') {
            loader.style.opacity = '0';
            loader.style.visibility = 'hidden';
        }
    }, 2500);


    // 2. SCROLLED NAVBAR & FLOATING CONTACT BAR
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });


    // 3. MOBILE MENU TOGGLE
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link, .nav-btn-mobile');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on any link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }


    // 4. SCROLL REVEAL (INTERSECTION OBSERVER)
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add delay if specified
                const delay = entry.target.getAttribute('data-delay');
                if (delay) {
                    setTimeout(() => {
                        entry.target.classList.add('active');
                    }, parseInt(delay));
                } else {
                    entry.target.classList.add('active');
                }
                // Stop observing after activation
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before element appears fully
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });


    // 5. NAV LINK ACTIVE STATE TRACKER
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 200; // Offset for header height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });


    // 6. ANIMATED COUNTERS
    const counters = document.querySelectorAll('.counter-number');
    let countersStarted = false;

    const startCounters = () => {
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            let current = 0;
            const duration = 2000; // 2 seconds counting animation
            const stepTime = Math.max(Math.floor(duration / target), 15);
            
            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = current;
                }
            }, stepTime);
        });
    };

    const achievementsSection = document.getElementById('achievements');
    if (achievementsSection) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    startCounters();
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        counterObserver.observe(achievementsSection);
    }


    // 7. TESTIMONIAL SLIDER
    const slider = document.getElementById('testimonialSlider');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const dotsContainer = document.getElementById('sliderDots');
    
    let currentSlide = 0;
    const slideCount = slides.length;
    let sliderInterval;

    if (slider && slides.length > 0) {
        // Initialize dots if empty
        if (dotsContainer && dotsContainer.children.length === 0) {
            for (let i = 0; i < slideCount; i++) {
                const dot = document.createElement('span');
                dot.classList.add('slider-dot');
                if (i === 0) dot.classList.add('active');
                dot.setAttribute('data-index', i);
                dotsContainer.appendChild(dot);
            }
        }

        const dots = document.querySelectorAll('.slider-dot');

        const updateSlider = (index) => {
            // Bounds check
            if (index < 0) currentSlide = slideCount - 1;
            else if (index >= slideCount) currentSlide = 0;
            else currentSlide = index;

            // Slide translation
            slider.style.transform = `translateX(-${currentSlide * 100}%)`;

            // Active classes update
            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (i === currentSlide) slide.classList.add('active');
            });

            if (dots.length > 0) {
                dots.forEach((dot, i) => {
                    dot.classList.remove('active');
                    if (i === currentSlide) dot.classList.add('active');
                });
            }
        };

        const nextSlide = () => {
            updateSlider(currentSlide + 1);
        };

        const prevSlide = () => {
            updateSlider(currentSlide - 1);
        };

        // Navigation clicks
        if (nextBtn) nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoplay();
        });

        if (prevBtn) prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoplay();
        });

        // Dots clicks
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'));
                updateSlider(index);
                resetAutoplay();
            });
        });

        // Swipe Gesture Support
        let startX = 0;
        let endX = 0;
        
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
        }, { passive: true });

        const handleSwipe = () => {
            const swipeThreshold = 50;
            if (startX - endX > swipeThreshold) {
                nextSlide();
                resetAutoplay();
            } else if (endX - startX > swipeThreshold) {
                prevSlide();
                resetAutoplay();
            }
        };

        // Autoplay loop
        const startAutoplay = () => {
            sliderInterval = setInterval(nextSlide, 5000); // Transition every 5 seconds
        };

        const resetAutoplay = () => {
            clearInterval(sliderInterval);
            startAutoplay();
        };

        startAutoplay();

        // Pause on mouseover
        slider.addEventListener('mouseenter', () => clearInterval(sliderInterval));
        slider.addEventListener('mouseleave', startAutoplay);
    }


    // 8. PHOTO GALLERY LIGHTBOX
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    if (galleryItems.length > 0 && lightbox && lightboxImg) {
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('.gallery-img');
                const captionText = item.querySelector('.gallery-caption').textContent;
                
                lightboxImg.src = img.src;
                lightboxCaption.textContent = captionText;
                lightbox.style.display = 'block';
                document.body.style.overflow = 'hidden'; // Stop background scrolling
            });
        });

        const closeLightbox = () => {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto'; // Re-enable scroll
        };

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        // Close on background click
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target === lightbox.querySelector('.lightbox-content-wrapper')) {
                closeLightbox();
            }
        });

        // Close on Esc key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.style.display === 'block') {
                closeLightbox();
            }
        });
    }


    // 9. COURSE SELECTION AUTO-FILL LINKAGE
    const courseCtaBtns = document.querySelectorAll('.course-cta-btn');
    const classSelect = document.getElementById('classSelect');

    courseCtaBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const chosenClass = btn.getAttribute('data-class');
            if (classSelect && chosenClass) {
                classSelect.value = chosenClass;
            }
        });
    });


    // 10. FORM VALIDATION & WHATSAPP REDIRECTION INTEGRATION
    const form = document.getElementById('admissionForm');
    const successModal = document.getElementById('successModal');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');

    if (form) {
        // Form field targets
        const nameInput = document.getElementById('studentName');
        const parentInput = document.getElementById('parentName');
        const phoneInput = document.getElementById('mobileNumber');
        const standardSelect = document.getElementById('classSelect');

        // Form error containers
        const nameError = document.getElementById('studentNameError');
        const parentError = document.getElementById('parentNameError');
        const phoneError = document.getElementById('mobileNumberError');
        const standardError = document.getElementById('classSelectError');

        // Clean error helper
        const clearErrors = () => {
            document.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('has-error'));
        };

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            clearErrors();
            
            let hasError = false;

            // Name checks
            if (!nameInput.value.trim()) {
                nameInput.parentElement.classList.add('has-error');
                hasError = true;
            }
            if (!parentInput.value.trim()) {
                parentInput.parentElement.classList.add('has-error');
                hasError = true;
            }

            // Phone checks (10-digit number)
            const phonePattern = /^[0-9]{10}$/;
            if (!phoneInput.value.trim() || !phonePattern.test(phoneInput.value.trim())) {
                phoneInput.parentElement.parentElement.classList.add('has-error');
                hasError = true;
            }

            // Standard check
            if (!standardSelect.value) {
                standardSelect.parentElement.classList.add('has-error');
                hasError = true;
            }

            if (hasError) {
                // Focus first error element
                const firstError = document.querySelector('.has-error input, .has-error select');
                if (firstError) firstError.focus();
                return;
            }

            // Retrieve fields for compilation
            const studentName = nameInput.value.trim();
            const parentName = parentInput.value.trim();
            const mobileNumber = phoneInput.value.trim();
            const selectedClass = standardSelect.value;
            const selectedMedium = document.querySelector('input[name="mediumSelect"]:checked').value;
            const message = document.getElementById('messageText').value.trim() || 'No message provided.';

            // WhatsApp Message Compilation
            const greeting = "Hello Spandan Education Gota, I would like to submit an admission inquiry.";
            const compiledMsg = `${greeting}\n\n*INQUIRY DETAILS*\n------------------------\n*Student Name:* ${studentName}\n*Parent Name:* ${parentName}\n*Mobile Number:* +91 ${mobileNumber}\n*Class / Std:* ${selectedClass}\n*Preferred Medium:* ${selectedMedium}\n*Message:* ${message}`;
            
            const encodedText = encodeURIComponent(compiledMsg);
            const whatsappUrl = `https://wa.me/916355251521?text=${encodedText}`;

            // Trigger Success Modal Popup
            if (successModal) {
                successModal.style.display = 'flex';
            }

            // Helper function to trigger redirection
            const triggerRedirection = () => {
                successModal.style.display = 'none';
                form.reset();
                window.open(whatsappUrl, '_blank');
            };

            // Setup close button on success modal
            if (closeSuccessBtn) {
                closeSuccessBtn.onclick = triggerRedirection;
            }

            // Fallback: Auto redirect after 3 seconds if button is not clicked
            setTimeout(() => {
                if (successModal.style.display === 'flex') {
                    triggerRedirection();
                }
            }, 3000);
        });
    }

});
