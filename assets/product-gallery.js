'use strict';

/* ==========================================================================
   Product gallery
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initProductGalleries(document);
});

document.addEventListener('shopify:section:load', (event) => {
  initProductGalleries(event.target);
});

function initProductGalleries(container) {
  const galleries = container.querySelectorAll('[data-product-gallery]');

  galleries.forEach((gallery) => {
    initProductGallery(gallery);
  });
}

function initProductGallery(gallery) {
  if (gallery.dataset.galleryInitialized === 'true') {
    return;
  }

  const track = gallery.querySelector('[data-gallery-track]');
  const slides = Array.from(
    gallery.querySelectorAll('[data-gallery-slide]')
  );

  const navigation = gallery.querySelector('[data-gallery-navigation]');
  const prevButton = gallery.querySelector('[data-gallery-prev]');
  const nextButton = gallery.querySelector('[data-gallery-next]');
  const currentElement = gallery.querySelector('[data-gallery-current]');

  const dots = Array.from(
    gallery.querySelectorAll('[data-gallery-dot]')
  );

  if (!track || slides.length <= 1 || !navigation) {
    return;
  }

  gallery.dataset.galleryInitialized = 'true';

  let currentIndex = 0;
  let scrollFrame = null;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  function updateNavigation(index) {
    currentIndex = index;

    if (prevButton) {
      prevButton.disabled = index === 0;
    }

    if (nextButton) {
      nextButton.disabled = index === slides.length - 1;
    }

    if (currentElement) {
      currentElement.textContent = index + 1;
    }

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;

      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-current', String(isActive));
    });
  }

  function goToSlide(index) {
    const targetIndex = Math.max(
      0,
      Math.min(index, slides.length - 1)
    );

    const targetSlide = slides[targetIndex];

    const targetLeft =
      track.scrollLeft +
      targetSlide.getBoundingClientRect().left -
      track.getBoundingClientRect().left;

    track.scrollTo({
      left: targetLeft,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });

    updateNavigation(targetIndex);
  }

  function syncActiveSlide() {
    const trackLeft = track.getBoundingClientRect().left;

    let closestIndex = 0;
    let closestDistance = Infinity;

    slides.forEach((slide, index) => {
      const distance = Math.abs(
        slide.getBoundingClientRect().left - trackLeft
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    updateNavigation(closestIndex);
  }

  if (prevButton) {
    prevButton.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(Number(dot.dataset.galleryDot));
    });
  });

  track.addEventListener(
    'scroll',
    () => {
      if (scrollFrame !== null) {
        return;
      }

      scrollFrame = window.requestAnimationFrame(() => {
        syncActiveSlide();
        scrollFrame = null;
      });
    },
    { passive: true }
  );

  track.addEventListener('keydown', (event) => {
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        goToSlide(currentIndex - 1);
        break;

      case 'ArrowRight':
        event.preventDefault();
        goToSlide(currentIndex + 1);
        break;

      case 'Home':
        event.preventDefault();
        goToSlide(0);
        break;

      case 'End':
        event.preventDefault();
        goToSlide(slides.length - 1);
        break;

      default:
        break;
    }
  });

  updateNavigation(0);

  navigation.hidden = false;
}