import { Component } from '@theme/component';

/**
 * @typedef {object} Refs
 * @property {HTMLButtonElement[]} tabs
 * @property {HTMLElement[]} panels
 */
class ProductTabsComponent extends Component {
  requiredRefs = ['tabs', 'panels'];

  connectedCallback() {
    super.connectedCallback();
    const defaultTab = Number(this.dataset.defaultTab) || 0;
    this.#selectTab(defaultTab, false);
    this.refs.tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => this.#selectTab(index));
      tab.addEventListener('keydown', (event) => this.#handleKeydown(event, index));
    });
  }

  /**
   * @param {number} index
   * @param {boolean} [focus=true]
   */
  #selectTab(index, focus = true) {
    const { tabs, panels } = this.refs;
    if (!tabs[index] || !panels[index]) return;

    tabs.forEach((tab, tabIndex) => {
      const isSelected = tabIndex === index;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel, panelIndex) => {
      const isActive = panelIndex === index;
      panel.hidden = !isActive;
      panel.classList.toggle('is-active', isActive);
    });

    if (focus) tabs[index].focus();
  }

  /**
   * @param {KeyboardEvent} event
   * @param {number} index
   */
  #handleKeydown(event, index) {
    const { tabs } = this.refs;
    let nextIndex = index;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.#selectTab(nextIndex);
  }
}

if (!customElements.get('product-tabs-component')) {
  customElements.define('product-tabs-component', ProductTabsComponent);
}
