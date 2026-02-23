// Main application controller

class FlowSisApp {
  constructor() {
    this.projectName = 'Untitled Project';

    // History for undo/redo
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 50;

    // Initialize components
    this.canvas = new Canvas(this);
    this.connections = new Connections(this);
    this.sidebar = new Sidebar(this);

    this.init();
  }

  init() {
    this.loadTheme();
    this.bindEvents();
    this.pushHistory();
    this.updateProjectName();
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('flowsis-theme');
    this.isDarkMode = savedTheme !== 'light';
    this.applyTheme();
  }

  applyTheme() {
    const html = document.documentElement;
    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');

    if (this.isDarkMode) {
      html.classList.add('dark');
      if (sunIcon) sunIcon.classList.remove('hidden');
      if (moonIcon) moonIcon.classList.add('hidden');
    } else {
      html.classList.remove('dark');
      if (sunIcon) sunIcon.classList.add('hidden');
      if (moonIcon) moonIcon.classList.remove('hidden');
    }

    this.refreshNodes();
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('flowsis-theme', this.isDarkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  refreshNodes() {
    this.canvas.nodes.forEach(node => {
      const el = document.getElementById(node.id);
      if (el) {
        el.remove();
        this.canvas.renderNode(node);
      }
    });
    this.connections.connections.forEach(conn => {
      const el = document.getElementById(conn.id);
      if (el) {
        el.remove();
        this.connections.renderConnection(conn);
      }
    });
  }

  bindEvents() {
    // New project
    document.getElementById('btn-new').addEventListener('click', () => this.newProject());

    // Export
    document.getElementById('btn-export').addEventListener('click', () => this.showExportModal());

    // Undo/Redo
    document.getElementById('btn-undo').addEventListener('click', () => this.undo());
    document.getElementById('btn-redo').addEventListener('click', () => this.redo());

    // Theme toggle
    document.getElementById('btn-theme').addEventListener('click', () => this.toggleTheme());

    // Zoom controls
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      this.canvas.setZoom(Math.min(this.canvas.zoom * 1.2, 4));
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      this.canvas.setZoom(Math.max(this.canvas.zoom / 1.2, 0.25));
    });
    document.getElementById('btn-zoom-reset').addEventListener('click', () => {
      this.canvas.resetView();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          if (e.shiftKey) {
            this.redo();
          } else {
            this.undo();
          }
        }
      }

      // Delete selected nodes with Delete or Backspace
      if ((e.key === 'Delete' || e.key === 'Backspace') && this.canvas.selectedNodes.length > 0) {
        e.preventDefault();
        this.canvas.deleteSelectedNodes();
      }
    });

    // Double-click on project name to edit
    document.getElementById('project-name').addEventListener('dblclick', () => this.editProjectName());

    // Export modal events
    document.getElementById('export-cancel').addEventListener('click', () => this.hideExportModal());
    document.getElementById('export-png').addEventListener('click', () => this.exportPNG());
    document.getElementById('export-svg').addEventListener('click', () => this.exportSVG());
    document.getElementById('export-json').addEventListener('click', () => this.exportJSON());

    // Import
    document.getElementById('btn-import').addEventListener('click', () => {
      document.getElementById('import-input').click();
    });
    document.getElementById('import-input').addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.importJSON(e.target.files[0]);
        e.target.value = '';
      }
    });

    // Close modal on background click
    document.getElementById('export-modal').addEventListener('click', (e) => {
      if (e.target.id === 'export-modal') this.hideExportModal();
    });
  }

  newProject() {
    if (this.canvas.nodes.length > 0) {
      if (!confirm('Create new project? Unsaved changes will be lost.')) return;
    }

    this.projectName = 'Untitled Project';
    this.canvas.nodesLayer.innerHTML = '';
    this.canvas.connectionsLayer.innerHTML = '';
    this.canvas.nodes = [];
    this.canvas.selectedNodes = [];
    this.canvas.nodeIdCounter = 0;
    this.connections.connections = [];
    this.connections.connectionIdCounter = 0;

    this.history = [];
    this.historyIndex = -1;
    this.pushHistory();

    this.updateProjectName();
  }

  updateProjectName() {
    document.getElementById('project-name').textContent = this.projectName;
    document.title = `${this.projectName} - FlowSis`;
  }

  updateZoomDisplay() {
    document.getElementById('zoom-level').textContent = `${Math.round(this.canvas.zoom * 100)}%`;
  }

  editProjectName() {
    const nameEl = document.getElementById('project-name');
    const currentName = this.projectName;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentName;
    input.className = 'px-2 py-1 text-sm bg-canvas-bg border border-accent rounded text-text-primary focus:outline-none w-48';

    nameEl.replaceWith(input);
    input.focus();
    input.select();

    const saveName = () => {
      const newName = input.value.trim() || 'Untitled Project';
      this.projectName = newName;
      input.replaceWith(nameEl);
      this.updateProjectName();
    };

    input.addEventListener('blur', saveName);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      } else if (e.key === 'Escape') {
        input.value = currentName;
        input.blur();
      }
    });
  }

  // Properties panel
  showProperties(node) {
    const panel = document.getElementById('properties-panel');
    const content = document.getElementById('properties-content');

    panel.classList.remove('hidden');

    content.innerHTML = `
      <div class="space-y-4">
        <div>
          <label class="block text-sm text-text-secondary mb-1">Name</label>
          <input type="text" id="prop-name" value="${node.name}"
            class="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded text-sm text-text-primary focus:outline-none focus:border-accent">
        </div>
        <div>
          <label class="block text-sm text-text-secondary mb-1">Type</label>
          <div class="px-3 py-2 bg-canvas-bg border border-canvas-border rounded text-sm text-text-secondary">
            ${node.type}
          </div>
        </div>
        <div>
          <label class="block text-sm text-text-secondary mb-1">Description</label>
          <textarea id="prop-desc" rows="3"
            class="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded text-sm text-text-primary focus:outline-none focus:border-accent resize-none">${node.description || ''}</textarea>
        </div>
        <div class="pt-2">
          <button id="prop-delete" class="w-full px-4 py-2 text-sm text-red-500 border border-red-500/30 rounded hover:bg-red-500/10">
            Delete Node
          </button>
        </div>
      </div>
    `;

    document.getElementById('prop-name').addEventListener('input', (e) => {
      node.name = e.target.value;
      this.canvas.updateNode(node);
    });

    document.getElementById('prop-desc').addEventListener('input', (e) => {
      node.description = e.target.value;
    });

    document.getElementById('prop-delete').addEventListener('click', () => {
      this.canvas.deleteNode(node);
    });
  }

  hideProperties() {
    document.getElementById('properties-panel').classList.add('hidden');
  }

  // Export
  showExportModal() {
    document.getElementById('export-modal').classList.remove('hidden');
  }

  hideExportModal() {
    document.getElementById('export-modal').classList.add('hidden');
  }

  exportPNG() {
    this.hideExportModal();

    const svg = document.getElementById('canvas');
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = svg.clientWidth * 2;
      canvas.height = svg.clientHeight * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = this.isDarkMode ? '#0f0f0f' : '#f5f5f5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${this.projectName}.png`;
      link.href = pngUrl;
      link.click();

      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  exportSVG() {
    this.hideExportModal();

    const svg = document.getElementById('canvas');
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = `${this.projectName}.svg`;
    link.href = url;
    link.click();

    URL.revokeObjectURL(url);
  }

  exportJSON() {
    this.hideExportModal();

    const data = {
      version: '1.0',
      name: this.projectName,
      exportedAt: new Date().toISOString(),
      canvas: this.canvas.getData()
    };

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = `${this.projectName}.flowsis.json`;
    link.href = url;
    link.click();

    URL.revokeObjectURL(url);
  }

  importJSON(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        if (!data.canvas || !data.canvas.nodes) {
          throw new Error('Invalid FlowSis file format');
        }

        this.projectName = data.name || file.name.replace('.flowsis.json', '');
        this.canvas.loadData(data.canvas);

        this.history = [];
        this.historyIndex = -1;
        this.pushHistory();

        this.updateProjectName();

      } catch (error) {
        console.error('Import error:', error);
        alert('Failed to import file: ' + error.message);
      }
    };
    reader.readAsText(file);
  }

  // History (Undo/Redo)
  pushHistory() {
    const state = JSON.stringify(this.canvas.getData());

    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push(state);
    this.historyIndex = this.history.length - 1;

    if (this.history.length > this.maxHistory) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.restoreState(this.history[this.historyIndex]);
    }
  }

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.restoreState(this.history[this.historyIndex]);
    }
  }

  restoreState(state) {
    const data = JSON.parse(state);
    this.canvas.loadData(data);
  }
}

// Initialize app
const app = new FlowSisApp();
