document.addEventListener('DOMContentLoaded', () => {
    
    // --- STICKY & TRANSPARENT HEADER LOGIC ---
    const header = document.querySelector('header');
    
    function checkScroll() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
            if (header.classList.contains('transparent-header')) {
                header.classList.remove('transparent-header');
            }
        } else {
            header.classList.remove('scrolled');
            // If we are on the home page (index.html or root), make it transparent again
            const isHomePage = window.location.pathname === '/' || 
                               window.location.pathname.endsWith('index.html') ||
                               window.location.pathname === '/Construction/' ||
                               window.location.pathname.endsWith('Construction/index.html') ||
                               window.location.pathname === '';
            
            // Check if the page has a transparent hero banner
            const hasHero = document.querySelector('.hero') !== null;
            
            if (hasHero) {
                header.classList.add('transparent-header');
            }
        }
    }
    
    // Initial check
    checkScroll();
    window.addEventListener('scroll', checkScroll);
    
    // --- ACTIVE NAVIGATION LINK ---
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        
        // Remove active class
        link.classList.remove('active');
        
        // Match path
        if (currentPath.endsWith(linkPath) || 
            (currentPath.endsWith('/') && linkPath === 'index.html') ||
            (currentPath.endsWith('Construction/') && linkPath === 'index.html')) {
            link.classList.add('active');
        }
    });

    // --- MOBILE NAVIGATION TOGGLE ---
    const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', () => {
            mobileNavToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileNavToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // --- INTERSECTION OBSERVER FOR SCROLL REVEAL ---
    const revealElements = document.querySelectorAll('.reveal');
    
    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                    // Once animated, no need to track it anymore
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });
        
        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback for older browsers
        revealElements.forEach(element => {
            element.classList.add('reveal-active');
        });
    }
    
    // --- PROJECT GALLERY FILTERING ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Set active class on button
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filterValue = btn.getAttribute('data-filter');
                
                projectCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'block';
                        // Trigger a slight scale animation on display
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.8)';
                        // Wait for transition before hiding
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }
    
    // --- LIGHTBOX MODAL LOGIC ---
    const lightbox = document.querySelector('.lightbox-modal');
    const lightboxContent = document.querySelector('.lightbox-content');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxImg = document.querySelector('.lightbox-img');
    const lightboxCategory = document.querySelector('.lightbox-category');
    const lightboxTitle = document.querySelector('.lightbox-title');
    const lightboxDesc = document.querySelector('.lightbox-desc');
    
    if (projectCards.length > 0 && lightbox) {
        projectCards.forEach(card => {
            card.addEventListener('click', () => {
                const img = card.querySelector('.project-card-img');
                const cat = card.querySelector('.project-category').textContent;
                const title = card.querySelector('.project-title').textContent;
                const desc = card.getAttribute('data-desc') || 'รายละเอียดโครงการก่อสร้างระดับคุณภาพโดยทีมงานมืออาชีพ';
                
                if (img) {
                    lightboxImg.src = img.src;
                    lightboxCategory.textContent = cat;
                    lightboxTitle.textContent = title;
                    lightboxDesc.textContent = desc;
                    
                    lightbox.classList.add('active');
                    lightbox.setAttribute('aria-hidden', 'false');
                    document.body.style.overflow = 'hidden'; // Stop scroll
                    
                    // Accessible focus management
                    lightboxClose.focus();
                }
            });
        });
        
        // Close on X click
        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }
        
        // Close on clicking outside the content box
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
        
        // Close on Escape key press
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }
    
    // Accessibility-aware modal close
    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Restore scroll
    }
    
    // --- CONTACT FORM VALIDATION & SUCCESS TOAST ---
    const contactForm = document.getElementById('contactForm');
    const toast = document.getElementById('successToast');
    
    if (contactForm && toast) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get inputs
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('phone');
            const messageInput = document.getElementById('message');
            
            let isValid = true;
            
            // Clear prior error styling and text
            clearErrors();
            
            // Validation checks with descriptive helper messages in Thai
            if (!nameInput.value.trim()) {
                showError(nameInput, "กรุณากรอกชื่อ-นามสกุลของคุณ");
                isValid = false;
            }
            
            if (!emailInput.value.trim()) {
                showError(emailInput, "กรุณากรอกอีเมลของคุณ");
                isValid = false;
            } else if (!validateEmail(emailInput.value)) {
                showError(emailInput, "รูปแบบอีเมลไม่ถูกต้อง (เช่น name@example.com)");
                isValid = false;
            }
            
            if (!phoneInput.value.trim()) {
                showError(phoneInput, "กรุณากรอกเบอร์โทรศัพท์ของคุณ");
                isValid = false;
            }
            
            if (!messageInput.value.trim()) {
                showError(messageInput, "กรุณากรอกรายละเอียดหัวข้อเรื่องที่ต้องการติดต่อ");
                isValid = false;
            }
            
            if (isValid) {
                // Show success toast
                toast.classList.add('show');
                
                // Reset form
                contactForm.reset();
                
                // Hide toast after 4 seconds
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 4000);
            }
        });
    }
    
    function showError(input, message) {
        input.style.borderColor = '#ef4444'; // Red border
        input.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.15)';
        
        // Find or create error node
        const parent = input.parentElement;
        let errorSpan = parent.querySelector('.error-message');
        if (!errorSpan) {
            errorSpan = document.createElement('span');
            errorSpan.className = 'error-message';
            // Set dynamic id for accessibility connection (aria-describedby)
            const errorId = input.id + '-error';
            errorSpan.id = errorId;
            input.setAttribute('aria-describedby', errorId);
            parent.appendChild(errorSpan);
        }
        errorSpan.textContent = message;
    }
    
    function clearErrors() {
        const errorSpans = document.querySelectorAll('.error-message');
        errorSpans.forEach(span => span.remove());
        
        const inputs = [
            document.getElementById('name'),
            document.getElementById('email'),
            document.getElementById('phone'),
            document.getElementById('message')
        ];
        
        inputs.forEach(input => {
            if (input) {
                input.style.borderColor = '';
                input.style.boxShadow = '';
                input.removeAttribute('aria-describedby');
            }
        });
    }
    
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }
});
