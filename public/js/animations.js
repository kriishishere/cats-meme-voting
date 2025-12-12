// ============================================
// ANIMATIONS.JS - Premium Animation Controller
// Using GSAP for smooth, professional animations
// ============================================

console.log('[ANIMATIONS] 🎨 Animation system loading...');

// ============================================
// CONFIGURATION
// ============================================

const AnimConfig = {
    particleCount: 30,
    cursorTrailLength: 20,
    magnetStrength: 0.3,
    scrollAnimationThreshold: 0.1
};

// ============================================
// GSAP DEFAULTS
// ============================================

if (typeof gsap !== 'undefined') {
    gsap.defaults({
        ease: 'power3.out',
        duration: 0.8
    });
    console.log('[ANIMATIONS] ✅ GSAP detected and configured');
}

// ============================================
// PAGE LOAD ANIMATION SEQUENCE
// ============================================

function initPageLoadAnimations() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline();

    // Animate header
    tl.from('.header', {
        y: -100,
        opacity: 0,
        duration: 0.8,
        ease: 'power4.out'
    });

    // Animate hero section
    tl.from('.hero h1', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'back.out(1.7)'
    }, '-=0.4');

    tl.from('.hero p', {
        y: 30,
        opacity: 0,
        duration: 0.6
    }, '-=0.5');

    // Animate sections
    tl.from('.section-title', {
        x: -50,
        opacity: 0,
        stagger: 0.2,
        duration: 0.6
    }, '-=0.3');

    console.log('[ANIMATIONS] ✅ Page load animations initialized');
}

// ============================================
// SCROLL TRIGGERED ANIMATIONS
// ============================================

function initScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Meme cards stagger animation
    gsap.utils.toArray('.meme-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            y: 60,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.05,
            ease: 'power3.out'
        });
    });

    // Carousel section
    gsap.from('.carousel-container', {
        scrollTrigger: {
            trigger: '.carousel-container',
            start: 'top 80%'
        },
        scale: 0.9,
        opacity: 0,
        duration: 1,
        ease: 'power4.out'
    });

    console.log('[ANIMATIONS] ✅ Scroll animations initialized');
}

// ============================================
// MAGNETIC BUTTON EFFECT
// ============================================

function initMagneticButtons() {
    const magneticBtns = document.querySelectorAll('.btn, .vote-btn, .carousel-nav');

    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            if (typeof gsap !== 'undefined') {
                gsap.to(btn, {
                    x: x * AnimConfig.magnetStrength,
                    y: y * AnimConfig.magnetStrength,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });

        btn.addEventListener('mouseleave', () => {
            if (typeof gsap !== 'undefined') {
                gsap.to(btn, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'elastic.out(1, 0.3)'
                });
            }
        });
    });

    console.log('[ANIMATIONS] ✅ Magnetic buttons initialized');
}

// ============================================
// TILT EFFECT FOR CARDS
// ============================================

function initTiltEffect() {
    const cards = document.querySelectorAll('.meme-card, .meme-card-featured, .game-card, .stat-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });

    console.log('[ANIMATIONS] ✅ Tilt effect initialized');
}

// ============================================
// ENHANCED PARTICLE SYSTEM
// ============================================

class ParticleSystem {
    constructor(container) {
        this.container = container;
        this.particles = [];
        this.emojis = ['🐾', '🐱', '😺', '😸', '✨', '💫', '⭐'];
        this.init();
    }

    init() {
        // Create particles
        for (let i = 0; i < AnimConfig.particleCount; i++) {
            this.createParticle(i);
        }
    }

    createParticle(index) {
        const particle = document.createElement('div');
        particle.className = 'anim-particle';
        particle.textContent = this.emojis[Math.floor(Math.random() * this.emojis.length)];

        // Random properties
        const size = 15 + Math.random() * 20;
        const startX = Math.random() * 100;
        const duration = 15 + Math.random() * 15;
        const delay = index * 0.5;

        particle.style.cssText = `
            position: fixed;
            font-size: ${size}px;
            left: ${startX}%;
            bottom: -50px;
            opacity: 0;
            pointer-events: none;
            z-index: -1;
            animation: floatUp ${duration}s linear ${delay}s infinite;
        `;

        this.container.appendChild(particle);
        this.particles.push(particle);
    }
}

// ============================================
// RIPPLE EFFECT FOR BUTTONS
// ============================================

function initRippleEffect() {
    const buttons = document.querySelectorAll('.btn, .vote-btn');

    buttons.forEach(button => {
        button.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            ripple.style.cssText = `
                position: absolute;
                background: rgba(255, 255, 255, 0.4);
                border-radius: 50%;
                transform: scale(0);
                animation: rippleAnim 0.6s linear;
                left: ${x}px;
                top: ${y}px;
                width: 100px;
                height: 100px;
                margin-left: -50px;
                margin-top: -50px;
                pointer-events: none;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    console.log('[ANIMATIONS] ✅ Ripple effect initialized');
}

// ============================================
// CONFETTI EFFECT
// ============================================

function createConfetti(x, y, count = 30) {
    const colors = ['#6366f1', '#818cf8', '#4f46e5', '#22c55e', '#fbbf24', '#ec4899'];

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-particle';

        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 5 + Math.random() * 10;
        const angle = (Math.random() * 360) * (Math.PI / 180);
        const velocity = 5 + Math.random() * 10;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        confetti.style.cssText = `
            position: fixed;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
            z-index: 9999;
        `;

        document.body.appendChild(confetti);

        // Animate with GSAP or fallback
        if (typeof gsap !== 'undefined') {
            gsap.to(confetti, {
                x: vx * 30,
                y: vy * 30 + 100,
                rotation: Math.random() * 720,
                opacity: 0,
                duration: 1 + Math.random(),
                ease: 'power2.out',
                onComplete: () => confetti.remove()
            });
        } else {
            setTimeout(() => confetti.remove(), 1500);
        }
    }
}

// Export for use in voting
window.createConfetti = createConfetti;

// ============================================
// TEXT SPLIT ANIMATION
// ============================================

function animateText(element, type = 'chars') {
    if (!element || typeof gsap === 'undefined') return;

    const text = element.textContent;
    element.innerHTML = '';

    const chars = text.split('');
    chars.forEach((char, i) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.display = 'inline-block';
        span.style.opacity = '0';
        element.appendChild(span);
    });

    gsap.to(element.children, {
        opacity: 1,
        y: 0,
        stagger: 0.03,
        duration: 0.5,
        ease: 'power3.out'
    });
}

// ============================================
// SMOOTH NUMBER COUNTER
// ============================================

function animateCounter(element, endValue, duration = 1000) {
    if (!element) return;

    const startValue = parseInt(element.textContent) || 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out quad
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(startValue + (endValue - startValue) * easeProgress);

        element.textContent = currentValue;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

window.animateCounter = animateCounter;

// ============================================
// MOUSE PARALLAX BACKGROUND
// ============================================

function initMouseParallax() {
    const parallaxElements = document.querySelectorAll('.floating-paws .paw');

    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX - window.innerWidth / 2) / 50;
        const y = (e.clientY - window.innerHeight / 2) / 50;

        parallaxElements.forEach((el, i) => {
            const speed = (i + 1) * 0.5;
            el.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
    });

    console.log('[ANIMATIONS] ✅ Mouse parallax initialized');
}

// ============================================
// SIDEBAR ANIMATIONS
// ============================================

function initSidebarAnimations() {
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburgerBtn');

    if (!sidebar || !hamburger) return;

    // Create MutationObserver to watch for class changes
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'class') {
                if (sidebar.classList.contains('active') && typeof gsap !== 'undefined') {
                    // Get fresh reference to nav links
                    const navLinks = sidebar.querySelectorAll('.nav-link');

                    // Use fromTo to ensure proper end state
                    gsap.fromTo(navLinks,
                        { x: -20, opacity: 0.5 },
                        {
                            x: 0,
                            opacity: 1,
                            stagger: 0.05,
                            duration: 0.3,
                            ease: 'power2.out',
                            delay: 0.1,
                            clearProps: 'all' // Clear props after animation
                        }
                    );
                }
            }
        });
    });

    observer.observe(sidebar, { attributes: true });
    console.log('[ANIMATIONS] ✅ Sidebar animations initialized');
}

// ============================================
// MODAL ANIMATIONS
// ============================================

function initModalAnimations() {
    const modals = document.querySelectorAll('.modal-overlay');

    modals.forEach(modal => {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    const modalContent = modal.querySelector('.modal');
                    if (modal.classList.contains('active') && typeof gsap !== 'undefined' && modalContent) {
                        gsap.from(modalContent, {
                            scale: 0.8,
                            opacity: 0,
                            y: 50,
                            duration: 0.5,
                            ease: 'back.out(1.7)'
                        });
                    }
                }
            });
        });

        observer.observe(modal, { attributes: true });
    });

    console.log('[ANIMATIONS] ✅ Modal animations initialized');
}

// ============================================
// HOVER SOUND FEEDBACK (OPTIONAL)
// ============================================

function initHoverSounds() {
    // Create audio context for subtle hover sounds
    const buttons = document.querySelectorAll('.btn, .vote-btn, .nav-link');

    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            // Subtle visual feedback instead of sound
            btn.style.transition = 'transform 0.1s ease';
        });
    });
}

// ============================================
// CAROUSEL 3D EFFECT ENHANCEMENT
// ============================================

function enhanceCarousel() {
    const carousel = document.getElementById('carousel');
    if (!carousel) return;

    const slides = carousel.querySelectorAll('.carousel-slide');

    slides.forEach((slide, index) => {
        slide.addEventListener('mouseenter', () => {
            if (slide.classList.contains('active') && typeof gsap !== 'undefined') {
                gsap.to(slide, {
                    scale: 1.02,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });

        slide.addEventListener('mouseleave', () => {
            if (typeof gsap !== 'undefined') {
                gsap.to(slide, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
    });

    console.log('[ANIMATIONS] ✅ Carousel enhanced');
}

// ============================================
// TOAST ANIMATION ENHANCEMENTS
// ============================================

function enhanceToasts() {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    // Watch for new toasts
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.classList && node.classList.contains('toast') && typeof gsap !== 'undefined') {
                    gsap.from(node, {
                        x: 100,
                        opacity: 0,
                        duration: 0.5,
                        ease: 'back.out(1.7)'
                    });
                }
            });
        });
    });

    observer.observe(toastContainer, { childList: true });
    console.log('[ANIMATIONS] ✅ Toast animations enhanced');
}

// ============================================
// LOADING SCREEN
// ============================================

function hideLoadingScreen() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;

    if (typeof gsap !== 'undefined') {
        gsap.to(loader, {
            opacity: 0,
            duration: 0.5,
            delay: 0.3,
            onComplete: () => {
                loader.style.display = 'none';
            }
        });
    } else {
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }
}

// ============================================
// INITIALIZE ALL ANIMATIONS
// ============================================

function initAllAnimations() {
    console.log('[ANIMATIONS] 🚀 Initializing all animations...');

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runAnimations);
    } else {
        runAnimations();
    }
}

function runAnimations() {
    // Init particle system
    const floatingPaws = document.getElementById('floatingPaws');
    if (floatingPaws) {
        new ParticleSystem(floatingPaws);
    }

    // Init all animation modules
    initPageLoadAnimations();
    initMagneticButtons();
    initTiltEffect();
    initRippleEffect();
    initMouseParallax();
    initSidebarAnimations();
    initModalAnimations();
    enhanceCarousel();
    enhanceToasts();
    initHoverSounds();

    // Delayed scroll animations (after content loads)
    setTimeout(() => {
        initScrollAnimations();
    }, 500);

    // Hide loading screen
    hideLoadingScreen();

    console.log('[ANIMATIONS] ✅ All animations initialized successfully!');
}

// Auto-initialize
initAllAnimations();

// ============================================
// CSS KEYFRAMES INJECTION
// ============================================

const animationStyles = document.createElement('style');
animationStyles.textContent = `
    /* Float Up Animation for Particles */
    @keyframes floatUp {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 0.6;
        }
        90% {
            opacity: 0.6;
        }
        100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
        }
    }

    /* Ripple Animation */
    @keyframes rippleAnim {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    /* Glow Pulse */
    @keyframes glowPulse {
        0%, 100% {
            box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
        }
        50% {
            box-shadow: 0 0 40px rgba(99, 102, 241, 0.6);
        }
    }

    /* Shake Animation for Errors */
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }

    /* Bounce Animation */
    @keyframes bounceIn {
        0% { transform: scale(0); opacity: 0; }
        50% { transform: scale(1.1); }
        70% { transform: scale(0.95); }
        100% { transform: scale(1); opacity: 1; }
    }

    /* Gradient Animation */
    @keyframes gradientShift {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }

    /* Particles */
    .anim-particle {
        will-change: transform, opacity;
    }

    /* Confetti */
    .confetti-particle {
        will-change: transform, opacity;
    }

    /* Loading Screen */
    #pageLoader {
        position: fixed;
        inset: 0;
        background: var(--bg-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    }

    .loader-content {
        text-align: center;
    }

    .loader-emoji {
        font-size: 4rem;
        animation: bounce 1s infinite;
    }

    @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-20px); }
    }

    /* Enhanced Card Transitions */
    .meme-card,
    .meme-card-featured,
    .game-card,
    .stat-card {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        will-change: transform;
    }

    /* Neon Glow Effect */
    .neon-glow {
        animation: glowPulse 2s ease-in-out infinite;
    }

    /* Animated Border */
    .animated-border {
        position: relative;
    }

    .animated-border::before {
        content: '';
        position: absolute;
        inset: -2px;
        background: linear-gradient(45deg, #6366f1, #ec4899, #6366f1, #ec4899);
        background-size: 400% 400%;
        border-radius: inherit;
        z-index: -1;
        animation: gradientShift 3s ease infinite;
        opacity: 0;
        transition: opacity 0.3s ease;
    }

    .animated-border:hover::before {
        opacity: 1;
    }
`;
document.head.appendChild(animationStyles);

console.log('[ANIMATIONS] 🎨 Animation styles injected');
