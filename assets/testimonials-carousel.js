/**
 * Full-bleed testimonials carousel with partial card peek and edge blur.
 */
class TestimonialsCarousel extends HTMLElement {
  /** @type {number} */
  #index = 0;

  /** @type {number} */
  #gap = 20;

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
    this.#cards = [...this.querySelectorAll('[data-card]')];

    if (!this.#viewport || !this.#track || this.#cards.length === 0) return;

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

  #handleTransitionEnd = () => {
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

  /** @returns {number} */
  #maxIndex() {
    return Math.max(0, this.#cards.length - this.#cardsPerView());
  }

  /** @param {number} direction */
  #go(direction) {
    this.#index = Math.max(0, Math.min(this.#maxIndex(), this.#index + direction));
    this.#applyTransform(true);
    this.#updateButtons();
    this.#updateCardEffects();
  }

  #layout() {
    if (!this.#viewport || !this.#track) return;

    const perView = this.#cardsPerView();
    const viewportWidth = this.#viewport.clientWidth;
    const gap = this.#gap;
    const cardWidth = (viewportWidth - gap * perView) / (perView + 1);
    const peek = cardWidth * 0.5;

    this.style.setProperty('--tc-card-width', `${cardWidth}px`);
    this.style.setProperty('--tc-gap', `${gap}px`);
    this.style.setProperty('--tc-peek', `${peek}px`);

    this.#index = Math.max(0, Math.min(this.#maxIndex(), this.#index));

    this.#track.style.paddingInlineEnd = `${peek}px`;
    this.#applyTransform(false);
    this.#updateButtons();
    this.#updateCardEffects();
  }

  /** @param {boolean} animate */
  #applyTransform(animate) {
    if (!this.#viewport || !this.#track) return;

    const gap = this.#gap;
    const cardWidth = Number.parseFloat(getComputedStyle(this).getPropertyValue('--tc-card-width')) || 0;
    const peek = cardWidth * 0.5;
    const translate = peek - this.#index * (cardWidth + gap);

    this.#track.style.transition = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    this.#track.style.transform = `translate3d(${translate}px, 0, 0)`;
  }

  #updateButtons() {
    if (this.#prev) {
      this.#prev.disabled = this.#index <= 0;
      this.#prev.setAttribute('aria-disabled', String(this.#index <= 0));
    }

    if (this.#next) {
      this.#next.disabled = this.#index >= this.#maxIndex();
      this.#next.setAttribute('aria-disabled', String(this.#index >= this.#maxIndex()));
    }
  }

  #updateCardEffects() {
    if (!this.#viewport) return;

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
