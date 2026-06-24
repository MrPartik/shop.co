/**
 * Full-bleed testimonials carousel with partial card peek, edge blur, and infinite loop.
 */
class TestimonialsCarousel extends HTMLElement {
  /** @type {number} */
  #index = 1;

  /** @type {number} */
  #realCount = 0;

  /** @type {number} */
  #gap = 20;

  /** @type {boolean} */
  #isAnimating = false;

  /** @type {ResizeObserver | null} */
  #resizeObserver = null;

  /** @type {HTMLElement | null} */
  #viewport = null;

  /** @type {HTMLElement | null} */
  #track = null;

  /** @type {HTMLElement[]} */
  #cards = [];

  /** @type {HTMLButtonElement | null} */
  #prev = null;

  /** @type {HTMLButtonElement | null} */
  #next = null;

  connectedCallback() {
    this.#viewport = this.querySelector('[data-viewport]');
    this.#track = this.querySelector('[data-track]');

    if (!this.#viewport || !this.#track) return;

    const realCards = [...this.#track.querySelectorAll('[data-card]:not([data-clone])')];
    if (realCards.length === 0) return;

    this.#setupClones(realCards);

    const section = this.closest('.testimonials-carousel-section');
    this.#gap = Number.parseInt(this.dataset.gap || '20', 10);
    this.#prev = section?.querySelector('[data-carousel-prev]') ?? null;
    this.#next = section?.querySelector('[data-carousel-next]') ?? null;

    this.#prev?.addEventListener('click', () => this.#go(-1));
    this.#next?.addEventListener('click', () => this.#go(1));

    this.#track.addEventListener('transitionend', this.#handleTransitionEnd);
    this.#bindSwipe();

    this.#resizeObserver = new ResizeObserver(() => this.#layout());
    this.#resizeObserver.observe(this.#viewport);

    window.addEventListener('resize', this.#handleResize, { passive: true });

    this.#layout();
  }

  disconnectedCallback() {
    this.#resizeObserver?.disconnect();
    window.removeEventListener('resize', this.#handleResize);
    this.#track?.removeEventListener('transitionend', this.#handleTransitionEnd);
  }

  /**
   * @param {HTMLElement[]} realCards
   */
  #setupClones(realCards) {
    if (this.dataset.clonesReady === 'true') return;

    const first = realCards[0];
    const last = realCards[realCards.length - 1];

    const cloneStart = /** @type {HTMLElement} */ (last.cloneNode(true));
    cloneStart.dataset.clone = 'start';
    cloneStart.setAttribute('aria-hidden', 'true');
    cloneStart.removeAttribute('data-shopify-editor-block');

    const cloneEnd = /** @type {HTMLElement} */ (first.cloneNode(true));
    cloneEnd.dataset.clone = 'end';
    cloneEnd.setAttribute('aria-hidden', 'true');
    cloneEnd.removeAttribute('data-shopify-editor-block');

    this.#track.insertBefore(cloneStart, first);
    this.#track.appendChild(cloneEnd);

    this.#realCount = realCards.length;
    this.#index = 1;
    this.#cards = [...this.#track.querySelectorAll('[data-card]')];
    this.dataset.clonesReady = 'true';
  }

  #handleTransitionEnd = (event) => {
    if (event.propertyName !== 'transform' || !(event.target instanceof HTMLElement) || event.target !== this.#track) {
      return;
    }

    this.#isAnimating = false;

    if (this.#index === 0) {
      this.#index = this.#realCount;
      this.#applyTransform(false);
    } else if (this.#index === this.#realCount + 1) {
      this.#index = 1;
      this.#applyTransform(false);
    }

    this.#updateCardEffects();
  };

  #bindSwipe() {
    if (!this.#viewport) return;

    let startX = 0;
    let dragging = false;

    this.#viewport.addEventListener(
      'pointerdown',
      (event) => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest('[data-carousel-prev], [data-carousel-next]')) return;
        dragging = true;
        startX = event.clientX;
        this.#viewport?.setPointerCapture(event.pointerId);
      },
      { passive: true }
    );

    this.#viewport.addEventListener(
      'pointerup',
      (event) => {
        if (!dragging) return;
        dragging = false;
        const delta = event.clientX - startX;
        if (Math.abs(delta) > 48) {
          this.#go(delta > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }

  #handleResize = () => {
    this.#layout();
  };

  /** @returns {number} */
  #cardsPerView() {
    const width = window.innerWidth;
    if (width < 750) return 1;
    if (width < 990) return 2;
    return 3;
  }

  /** @param {number} direction */
  #go(direction) {
    if (this.#isAnimating) return;

    this.#index += direction;
    this.#applyTransform(true);
    this.#updateCardEffects();
  }

  /** @returns {number} */
  #viewportContentWidth() {
    if (!this.#viewport) return 0;

    const style = getComputedStyle(this.#viewport);
    const padding = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);

    return this.#viewport.clientWidth - padding;
  }

  #layout() {
    if (!this.#viewport || !this.#track) return;

    const perView = this.#cardsPerView();
    const viewportWidth = this.#viewportContentWidth();
    const gap = this.#gap;
    const isMobileSingle = perView === 1;
    let cardWidth;
    let peek;

    if (isMobileSingle) {
      cardWidth = viewportWidth;
      peek = 0;
    } else {
      cardWidth = (viewportWidth - gap * perView) / (perView + 1);
      peek = cardWidth * 0.5;
    }

    this.style.setProperty('--tc-card-width', `${cardWidth}px`);
    this.style.setProperty('--tc-gap', `${gap}px`);
    this.style.setProperty('--tc-peek', `${peek}px`);
    this.toggleAttribute('data-mobile-single', isMobileSingle);

    if (this.#index < 1) {
      this.#index = 1;
    } else if (this.#index > this.#realCount) {
      this.#index = this.#realCount;
    }

    this.#track.style.paddingInlineEnd = isMobileSingle ? '0' : `${peek}px`;
    this.#applyTransform(false);
    this.#updateCardEffects();
  }

  /** @param {boolean} animate */
  #applyTransform(animate) {
    if (!this.#viewport || !this.#track) return;

    const gap = this.#gap;
    const cardWidth = Number.parseFloat(getComputedStyle(this).getPropertyValue('--tc-card-width')) || 0;
    const peek = Number.parseFloat(getComputedStyle(this).getPropertyValue('--tc-peek')) || 0;
    const translate = peek - this.#index * (cardWidth + gap);

    const shouldAnimate = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.#track.style.transition = shouldAnimate
      ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    this.#track.style.transform = `translate3d(${translate}px, 0, 0)`;
    this.#isAnimating = shouldAnimate;
  }

  #updateCardEffects() {
    if (!this.#viewport) return;

    if (this.hasAttribute('data-mobile-single')) {
      for (const card of this.#cards) {
        card.style.filter = '';
        card.style.opacity = '';
      }
      return;
    }

    const viewportRect = this.#viewport.getBoundingClientRect();

    for (const card of this.#cards) {
      const rect = card.getBoundingClientRect();
      const hiddenLeft = Math.max(0, viewportRect.left - rect.left);
      const hiddenRight = Math.max(0, rect.right - viewportRect.right);
      const hidden = Math.max(hiddenLeft, hiddenRight);
      const ratio = rect.width > 0 ? Math.min(1, hidden / rect.width) : 0;

      if (ratio > 0.05) {
        const blur = ratio * 5;
        const opacity = 1 - ratio * 0.35;
        card.style.filter = `blur(${blur}px)`;
        card.style.opacity = String(opacity);
      } else {
        card.style.filter = '';
        card.style.opacity = '';
      }
    }
  }
}

if (!customElements.get('testimonials-carousel')) {
  customElements.define('testimonials-carousel', TestimonialsCarousel);
}
