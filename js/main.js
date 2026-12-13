document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ------------------------------------------------------------------------
     2. Hero 3-Slide Auto & Manual Text Carousel (with Touch Swipe)
     ------------------------------------------------------------------------ */
  const heroSlider = document.getElementById('heroSlider');
  if (heroSlider) {
    const slides = Array.from(heroSlider.querySelectorAll('.hero-slide'));
    const dots = Array.from(heroSlider.querySelectorAll('.hero-dot'));
    const prevBtn = document.getElementById('heroPrev');
    const nextBtn = document.getElementById('heroNext');
    let current = 0;
    let autoTimer = null;

    const goToSlide = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === current);
        dot.setAttribute('aria-selected', String(i === current));
      });
    };

    const startAuto = () => {
      stopAuto();
      autoTimer = setInterval(() => goToSlide(current + 1), 6000);
    };

    const stopAuto = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(current - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(current + 1);
        startAuto();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        startAuto();
      });
    });

    // Touch swipe support
    let touchStartX = 0;
    heroSlider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    heroSlider.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        goToSlide(diff < 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });

    heroSlider.addEventListener('mouseenter', stopAuto);
    heroSlider.addEventListener('mouseleave', startAuto);

    startAuto();
  }

  /* ------------------------------------------------------------------------
     3. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        const otherAns = other.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Client Testimonials Slider (3-up Desktop, 2-up Tablet, 1-up Mobile)
     ------------------------------------------------------------------------ */
  const testimonialViewport = document.getElementById('testimonialsViewport');
  const testimonialTrack = document.getElementById('testimonialsTrack');
  const testPrev = document.getElementById('testPrev');
  const testNext = document.getElementById('testNext');
  const testDotsWrap = document.getElementById('testDots');

  if (testimonialViewport && testimonialTrack) {
    const cards = Array.from(testimonialTrack.querySelectorAll('.testimonial-slide'));
    let pageIndex = 0;

    const getVisibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    };

    const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

    const renderDots = () => {
      if (!testDotsWrap) return;
      const totalPages = getMaxIndex() + 1;
      testDotsWrap.innerHTML = '';
      for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'testimonials-dot' + (i === pageIndex ? ' active' : '');
        dot.setAttribute('aria-label', `Testimonial group ${i + 1}`);
        dot.addEventListener('click', () => {
          pageIndex = i;
          updateSlider();
        });
        testDotsWrap.appendChild(dot);
      }
    };

    const updateSlider = () => {
      const maxIndex = getMaxIndex();
      if (pageIndex > maxIndex) pageIndex = maxIndex;
      if (pageIndex < 0) pageIndex = 0;

      const visible = getVisibleCount();
      const shiftPercent = (100 / visible) * pageIndex;
      testimonialTrack.style.transform = `translateX(-${shiftPercent}%)`;

      if (testDotsWrap) {
        Array.from(testDotsWrap.children).forEach((dot, i) => {
          dot.classList.toggle('active', i === pageIndex);
        });
      }
    };

    if (testPrev) {
      testPrev.addEventListener('click', () => {
        pageIndex = pageIndex <= 0 ? getMaxIndex() : pageIndex - 1;
        updateSlider();
      });
    }

    if (testNext) {
      testNext.addEventListener('click', () => {
        pageIndex = pageIndex >= getMaxIndex() ? 0 : pageIndex + 1;
        updateSlider();
      });
    }

    let tStartX = 0;
    testimonialViewport.addEventListener('touchstart', (e) => {
      tStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    testimonialViewport.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - tStartX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) {
          pageIndex = pageIndex >= getMaxIndex() ? 0 : pageIndex + 1;
        } else {
          pageIndex = pageIndex <= 0 ? getMaxIndex() : pageIndex - 1;
        }
        updateSlider();
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      renderDots();
      updateSlider();
    });

    renderDots();
    updateSlider();
  }

  /* ------------------------------------------------------------------------
     5. Contact Form Handler (Opens pre-filled WhatsApp or shows confirmation)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('consultationForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('contactName')?.value || '').trim();
      const topic = (document.getElementById('contactTopic')?.value || '').trim();
      const message = (document.getElementById('contactMessage')?.value || '').trim();

      if (!name || !message) {
        return;
      }

      const waText = encodeURIComponent(
        `Assalamu Alaikum Syed Wahab Haider, my name is ${name}. Inquiry regarding: ${topic}. ${message}`
      );
      const waUrl = `https://wa.me/923266775325?text=${waText}`;

      formStatus.className = 'form-status success';
      formStatus.innerHTML = `Thank you, <strong>${name.replace(/</g, '&lt;')}</strong>. Your inquiry has been prepared. <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Click here to send directly on WhatsApp (+92 326 6775325)</a>.`;
      contactForm.reset();
    });
  }
});
