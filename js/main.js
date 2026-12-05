$(document).ready(function () {
    const $navbar = $('#navbar');
    const $menuBtn = $('#menu-btn');
    const $navLinks = $('#nav-links');

    // Mobile menu toggle
    $menuBtn.on('click', function () {
        const isOpen = $navLinks.toggleClass('active').hasClass('active');
        $menuBtn.toggleClass('active', isOpen);
        $menuBtn.attr('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close mobile menu when a nav link is clicked
    $navLinks.find('a[href^="#"]').on('click', function () {
        $navLinks.removeClass('active');
        $menuBtn.removeClass('active');
        $menuBtn.attr('aria-expanded', 'false');
    });

    // Close menu on outside click
    $(document).on('click', function (e) {
        if (!$(e.target).closest('#navbar').length) {
            $navLinks.removeClass('active');
            $menuBtn.removeClass('active');
            $menuBtn.attr('aria-expanded', 'false');
        }
    });

    // Sticky navbar: scrolled state + hide/show on scroll direction
    let lastScrollTop = 0;
    const navEl = document.getElementById('navbar');

    function handleNavScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollingDown = scrollTop > lastScrollTop;
        const isMenuOpen = $navLinks.hasClass('active');

        if (scrollTop > 40) {
            navEl.classList.add('scrolled');
        } else {
            navEl.classList.remove('scrolled');
        }

        if (scrollTop > 320 && scrollingDown && !isMenuOpen) {
            navEl.classList.add('nav-hidden');
        } else {
            navEl.classList.remove('nav-hidden');
        }

        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    // Hero image slider
    (function initHeroSlider() {
        const imageElement = document.getElementById('slider-image');
        if (!imageElement) return;

        const images = [
            './images/products/headphone-1.png',
            './images/products/headphone-2.png',
            './images/products/headphone-3.png',
            './images/products/headphone-4.png',
            './images/products/headphone-5.png'
        ];

        let currentImageIndex = 0;

        function changeImage() {
            imageElement.style.opacity = '0';
            imageElement.style.transform = 'translateY(10px) scale(0.985)';

            setTimeout(function () {
                currentImageIndex = (currentImageIndex + 1) % images.length;
                imageElement.src = images[currentImageIndex];

                // allow the new src to paint before fading in
                requestAnimationFrame(function () {
                    imageElement.style.opacity = '1';
                    imageElement.style.transform = 'translateY(0) scale(1)';
                });
            }, 420);
        }

        // set initial transition in sync with JS
        imageElement.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        setInterval(changeImage, 3800);
    })();

    // Wishlist toggle (visual feedback)
    $(document).on('click', '.wish-btn', function () {
        const $btn = $(this);
        const $icon = $btn.find('i');
        const isActive = $btn.toggleClass('active').hasClass('active');

        $icon.toggleClass('fa-regular', !isActive);
        $icon.toggleClass('fa-solid', isActive);
        $btn.attr('aria-label', isActive ? 'Remove from wishlist' : 'Save to wishlist');
    });

    // Add to cart micro-feedback
    $(document).on('click', '.btn-cart', function () {
        const $btn = $(this);
        if ($btn.hasClass('added')) return;

        const originalHtml = $btn.html();
        $btn.addClass('added').html('<i class="fa-solid fa-check"></i><span>Added</span>');

        setTimeout(function () {
            $btn.removeClass('added').html(originalHtml);
        }, 1400);
    });

    // Newsletter form
    $('#newsletter-form').on('submit', function (e) {
        e.preventDefault();
        const $input = $('#newsletter-email');
        const $note = $('#form-note');
        const email = ($input.val() || '').trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        $note.removeClass('success error');

        if (!email) {
            $note.addClass('error').text('Please enter your email address.');
            $input.focus();
            return;
        }

        if (!emailPattern.test(email)) {
            $note.addClass('error').text('Please enter a valid email address.');
            $input.focus();
            return;
        }

        $note.addClass('success').text('Thanks for subscribing. You are on the list.');
        $input.val('');
    });

    // Services carousel
    if ($.fn.owlCarousel && $('.services-carousel').length) {
        $('.services-carousel').owlCarousel({
            autoplay: true,
            autoplayTimeout: 4200,
            autoplayHoverPause: true,
            smartSpeed: 700,
            margin: 24,
            dots: true,
            loop: true,
            nav: true,
            navText: [
                '<i class="fa-solid fa-arrow-left" aria-hidden="true"></i>',
                '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
            ],
            responsive: {
                0: {
                    items: 1
                },
                680: {
                    items: 2
                },
                1100: {
                    items: 3
                }
            }
        });
    }

    // Initialize WOW if available
    if (typeof WOW !== 'undefined') {
        new WOW({
            boxClass: 'wow',
            animateClass: 'animate__animated',
            offset: 60,
            mobile: true,
            live: false
        }).init();
    }
});
