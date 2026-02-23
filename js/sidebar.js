// Sidebar component rendering and interaction

class Sidebar {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('component-list');
    this.searchInput = document.getElementById('search-components');
    this.expandedCategories = new Set(Object.keys(COMPONENT_CATEGORIES));

    this.init();
  }

  init() {
    this.render();
    this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
  }

  render(filter = '') {
    this.container.innerHTML = '';

    const filterLower = filter.toLowerCase();

    for (const [categoryKey, category] of Object.entries(COMPONENT_CATEGORIES)) {
      // Filter components in category
      const filteredComponents = filter
        ? category.components.filter(c => 
            c.name.toLowerCase().includes(filterLower) ||
            c.type.toLowerCase().includes(filterLower)
          )
        : category.components;

      if (filter && filteredComponents.length === 0) continue;

      const categoryEl = this.createCategory(categoryKey, category, filteredComponents, filter);
      this.container.appendChild(categoryEl);
    }
  }

  createCategory(key, category, components, hasFilter) {
    const isExpanded = this.expandedCategories.has(key) || hasFilter;

    const wrapper = document.createElement('div');
    wrapper.className = 'category';

    // Category header
    const header = document.createElement('button');
    header.className = 'w-full flex items-center justify-between py-1 px-2 text-sm text-text-secondary hover:text-text-primary transition-colors';
    header.innerHTML = `
      <span>${category.name}</span>
      <svg class="w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    `;

    // Components list
    const list = document.createElement('div');
    list.className = `mt-1 space-y-1 ${isExpanded ? '' : 'hidden'}`;

    for (const comp of components) {
      const item = this.createComponentItem(comp);
      list.appendChild(item);
    }

    // Toggle category
    header.addEventListener('click', () => {
      const isCurrentlyExpanded = !list.classList.contains('hidden');
      list.classList.toggle('hidden');
      header.querySelector('svg').classList.toggle('rotate-180');

      if (isCurrentlyExpanded) {
        this.expandedCategories.delete(key);
      } else {
        this.expandedCategories.add(key);
      }
    });

    wrapper.appendChild(header);
    wrapper.appendChild(list);

    return wrapper;
  }

  createComponentItem(comp) {
    const item = document.createElement('div');
    item.className = 'component-item flex items-center gap-3 p-2 rounded cursor-grab transition-colors';
    item.draggable = true;
    item.dataset.type = comp.type;

    // Icon
    const iconContainer = document.createElement('div');
    iconContainer.className = 'w-8 h-8 flex items-center justify-center';
    iconContainer.innerHTML = `
      <svg viewBox="0 0 32 32" class="w-6 h-6 text-text-primary">
        ${getComponentIcon(comp.type)}
      </svg>
    `;

    // Name
    const nameEl = document.createElement('span');
    nameEl.className = 'text-sm text-text-primary';
    nameEl.textContent = comp.name;

    item.appendChild(iconContainer);
    item.appendChild(nameEl);

    // Drag events
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('component-type', comp.type);
      e.dataTransfer.effectAllowed = 'copy';
    });

    item.addEventListener('dragend', () => {
      // Clean up if needed
    });

    return item;
  }

  handleSearch(query) {
    this.render(query);
  }
}
