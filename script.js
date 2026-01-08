/**
 * Bilingual Language Switcher with RTL Support
 * Handles English/Arabic language switching and text direction changes
 */

(function() {
    'use strict';

    // Language state management
    const LanguageManager = {
        currentLang: 'en',
        storageKey: 'itqan-tech-lang',

        init: function() {
            // Load saved language preference or default to Arabic
            const savedLang = localStorage.getItem(this.storageKey);
            if (savedLang && (savedLang === 'en' || savedLang === 'ar')) {
                this.currentLang = savedLang;
            } else {
                this.currentLang = 'ar';
            }
            
            this.applyLanguage(this.currentLang);
            this.setupToggleButton();
            this.updateProgressAnimations();
        },

        setupToggleButton: function() {
            const toggle = document.getElementById('langToggle');
            if (!toggle) return;

            toggle.addEventListener('click', () => {
                this.toggleLanguage();
            });

            this.updateToggleButton();
        },

        toggleLanguage: function() {
            this.currentLang = this.currentLang === 'en' ? 'ar' : 'en';
            this.applyLanguage(this.currentLang);
            this.updateToggleButton();
            this.saveLanguagePreference();
        },

        applyLanguage: function(lang) {
            const html = document.documentElement;
            const body = document.body;

            // Set language and direction
            html.setAttribute('lang', lang);
            html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
            body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

            // Update all bilingual text elements
            const bilingualElements = document.querySelectorAll('[data-en][data-ar]');
            bilingualElements.forEach(element => {
                const text = element.getAttribute(`data-${lang}`);
                if (text) {
                    // Preserve inner HTML structure if needed
                    if (element.children.length > 0) {
                        // For elements with children, update only text nodes
                        this.updateElementText(element, text);
                    } else {
                        element.textContent = text;
                    }
                }
            });

            // Trigger a resize event to recalculate any layout-dependent elements
            window.dispatchEvent(new Event('resize'));
        },

        updateElementText: function(element, text) {
            // Simple approach: replace all text content
            // This preserves the structure but updates the text
            const walker = document.createTreeWalker(
                element,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );

            let textNode = walker.nextNode();
            if (textNode) {
                textNode.textContent = text;
                // Remove any other text nodes
                while (textNode = walker.nextNode()) {
                    textNode.parentNode.removeChild(textNode);
                }
            } else {
                element.textContent = text;
            }
        },

        updateToggleButton: function() {
            const toggle = document.getElementById('langToggle');
            if (!toggle) return;

            const activeSpan = toggle.querySelector('.lang-active');
            const inactiveSpan = toggle.querySelector('.lang-inactive');

            if (activeSpan && inactiveSpan) {
                if (this.currentLang === 'en') {
                    activeSpan.textContent = 'EN';
                    inactiveSpan.textContent = 'AR';
                    activeSpan.classList.add('lang-active');
                    inactiveSpan.classList.remove('lang-active');
                    inactiveSpan.classList.add('lang-inactive');
                } else {
                    activeSpan.textContent = 'AR';
                    inactiveSpan.textContent = 'EN';
                    activeSpan.classList.add('lang-active');
                    inactiveSpan.classList.remove('lang-inactive');
                }
            }
        },

        saveLanguagePreference: function() {
            try {
                localStorage.setItem(this.storageKey, this.currentLang);
            } catch (e) {
                console.warn('Could not save language preference:', e);
            }
        },

        updateProgressAnimations: function() {
            // Animate progress bars on load
            setTimeout(() => {
                const progressBars = document.querySelectorAll('[data-progress]');
                progressBars.forEach(bar => {
                    const progress = parseInt(bar.getAttribute('data-progress')) || 0;
                    const circumference = 2 * Math.PI * 45; // radius = 45
                    const offset = circumference - (progress / 100) * circumference;
                    bar.style.strokeDashoffset = offset;
                });
            }, 100);
        }
    };

    // Progress Circle Animation Helper
    const ProgressAnimation = {
        init: function() {
            this.animateProgressCircles();
            this.animateProgressBars();
        },

        animateProgressCircles: function() {
            const circles = document.querySelectorAll('.progress-bar, .progress-bar-small');
            
            const observerOptions = {
                threshold: 0.5,
                rootMargin: '0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCircle(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            circles.forEach(circle => {
                observer.observe(circle);
            });
        },

        animateCircle: function(circle) {
            const progress = parseInt(circle.getAttribute('data-progress')) || 0;
            const radius = circle.classList.contains('progress-bar-small') ? 17 : 45;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (progress / 100) * circumference;

            // Set initial state
            circle.style.strokeDasharray = circumference;
            circle.style.strokeDashoffset = circumference;

            // Animate to final state
            setTimeout(() => {
                circle.style.transition = 'stroke-dashoffset 1.5s ease-out';
                circle.style.strokeDashoffset = offset;
            }, 50);
        },

        animateProgressBars: function() {
            const bars = document.querySelectorAll('.progress-fill');
            
            const observerOptions = {
                threshold: 0.5,
                rootMargin: '0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const width = entry.target.style.width;
                        const progress = parseInt(width) || 0;
                        entry.target.style.width = '0%';
                        setTimeout(() => {
                            entry.target.style.transition = 'width 1.5s ease-out';
                            entry.target.style.width = width || `${progress}%`;
                        }, 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            bars.forEach(bar => {
                observer.observe(bar);
            });
        }
    };

    // Smooth Scroll for Anchor Links
    const SmoothScroll = {
        init: function() {
            const links = document.querySelectorAll('a[href^="#"]');
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    if (href === '#' || href === '#contact') {
                        e.preventDefault();
                        // Scroll to CTA section
                        const ctaSection = document.getElementById('cta');
                        if (ctaSection) {
                            ctaSection.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start'
                            });
                        }
                    }
                });
            });
        }
    };

    // Card Hover Effects Enhancement
    const CardEffects = {
        init: function() {
            const cards = document.querySelectorAll('.status-card, .transparency-card, .overview-card');
            
            cards.forEach(card => {
                card.addEventListener('mouseenter', function() {
                    this.style.transition = 'all 0.3s ease-out';
                });
            });
        }
    };

    // Initialize everything when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            LanguageManager.init();
            ProgressAnimation.init();
            SmoothScroll.init();
            CardEffects.init();
        });
    } else {
        // DOM already loaded
        LanguageManager.init();
        ProgressAnimation.init();
        SmoothScroll.init();
        CardEffects.init();
    }

    // Expose LanguageManager for external use if needed
    window.LanguageManager = LanguageManager;

})();

