// Canvas management - handles nodes, zoom, pan, and multi-selection

class Canvas {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('canvas-container');
    this.svg = document.getElementById('canvas');
    this.nodesLayer = document.getElementById('nodes-layer');
    this.connectionsLayer = document.getElementById('connections-layer');

    this.nodes = [];
    this.selectedNodes = []; // Multi-selection support
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.isDragging = false;
    this.isPanning = false;
    this.isSpacePressed = false;
    this.isSelecting = false;
    this.selectionBox = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.nodeIdCounter = 0;

    this.init();
  }

  init() {
    // Drop handling
    this.container.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });

    this.container.addEventListener('drop', (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('component-type');
      if (type) {
        const rect = this.container.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.panX) / this.zoom;
        const y = (e.clientY - rect.top - this.panY) / this.zoom;
        this.addNode(type, x, y);
      }
    });

    // Track space key
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !e.target.matches('input, textarea')) {
        this.isSpacePressed = true;
        this.container.style.cursor = 'grab';
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.isSpacePressed = false;
        this.container.style.cursor = 'default';
      }
    });

    // Panning - only with space key pressed or middle mouse
    this.container.addEventListener('mousedown', (e) => {
      const isEmptyClick = e.target === this.svg || 
                           e.target === this.container ||
                           e.target.tagName === 'svg';

      // Pan with space key or middle mouse
      if ((e.button === 0 && this.isSpacePressed) || e.button === 1) {
        this.isPanning = true;
        this.dragStartX = e.clientX - this.panX;
        this.dragStartY = e.clientY - this.panY;
        this.container.style.cursor = 'grabbing';
        e.preventDefault();
        return;
      }

      // Selection box on empty canvas click
      if (e.button === 0 && isEmptyClick && !this.isSpacePressed) {
        this.startSelectionBox(e);
        return;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPanning) {
        this.panX = e.clientX - this.dragStartX;
        this.panY = e.clientY - this.dragStartY;
        requestAnimationFrame(() => this.updateTransform());
      }

      if (this.isSelecting && this.selectionBox) {
        this.updateSelectionBox(e);
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (this.isPanning) {
        this.isPanning = false;
        this.container.style.cursor = this.isSpacePressed ? 'grab' : 'default';
      }

      if (this.isSelecting) {
        this.endSelectionBox(e);
      }
    });

    // Zoom with scroll
    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.min(Math.max(this.zoom * delta, 0.25), 4);

      const rect = this.container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      this.panX = mouseX - (mouseX - this.panX) * (newZoom / this.zoom);
      this.panY = mouseY - (mouseY - this.panY) * (newZoom / this.zoom);
      this.zoom = newZoom;

      this.updateTransform();
      this.app.updateZoomDisplay();
    });
  }

  // Selection box methods
  startSelectionBox(e) {
    const rect = this.container.getBoundingClientRect();
    const x = (e.clientX - rect.left - this.panX) / this.zoom;
    const y = (e.clientY - rect.top - this.panY) / this.zoom;

    this.isSelecting = true;
    this.selectionStart = { x, y };

    // Create selection rectangle
    this.selectionBox = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    this.selectionBox.setAttribute('x', x);
    this.selectionBox.setAttribute('y', y);
    this.selectionBox.setAttribute('width', 0);
    this.selectionBox.setAttribute('height', 0);
    this.selectionBox.setAttribute('fill', 'rgba(59, 130, 246, 0.1)');
    this.selectionBox.setAttribute('stroke', '#3b82f6');
    this.selectionBox.setAttribute('stroke-width', 1);
    this.selectionBox.setAttribute('stroke-dasharray', '4 2');
    this.nodesLayer.appendChild(this.selectionBox);

    // Clear previous selection unless shift is held
    if (!e.shiftKey) {
      this.clearSelection();
    }
  }

  updateSelectionBox(e) {
    const rect = this.container.getBoundingClientRect();
    const x = (e.clientX - rect.left - this.panX) / this.zoom;
    const y = (e.clientY - rect.top - this.panY) / this.zoom;

    const minX = Math.min(this.selectionStart.x, x);
    const minY = Math.min(this.selectionStart.y, y);
    const width = Math.abs(x - this.selectionStart.x);
    const height = Math.abs(y - this.selectionStart.y);

    this.selectionBox.setAttribute('x', minX);
    this.selectionBox.setAttribute('y', minY);
    this.selectionBox.setAttribute('width', width);
    this.selectionBox.setAttribute('height', height);

    // Highlight nodes in selection
    this.nodes.forEach(node => {
      const inBox = this.isNodeInBox(node, minX, minY, width, height);
      const el = document.getElementById(node.id);
      if (inBox) {
        if (!this.selectedNodes.includes(node)) {
          this.selectedNodes.push(node);
          if (el) el.classList.add('selected');
        }
      } else if (!e.shiftKey) {
        const idx = this.selectedNodes.indexOf(node);
        if (idx > -1) {
          this.selectedNodes.splice(idx, 1);
          if (el) el.classList.remove('selected');
        }
      }
    });
  }

  endSelectionBox(e) {
    this.isSelecting = false;
    if (this.selectionBox) {
      this.selectionBox.remove();
      this.selectionBox = null;
    }

    // Show properties for single selection
    if (this.selectedNodes.length === 1) {
      this.app.showProperties(this.selectedNodes[0]);
    } else {
      this.app.hideProperties();
    }
  }

  isNodeInBox(node, boxX, boxY, boxW, boxH) {
    return node.x >= boxX && 
           node.y >= boxY && 
           node.x + node.width <= boxX + boxW &&
           node.y + node.height <= boxY + boxH;
  }

  addNode(type, x, y) {
    const comp = getComponentByType(type);
    if (!comp) return;

    const node = {
      id: `node-${++this.nodeIdCounter}`,
      type: type,
      name: comp.name,
      x: x - 40,
      y: y - 24,
      width: 80,
      height: 48,
      description: ''
    };

    this.nodes.push(node);
    this.renderNode(node);
    this.app.markUnsaved();
    this.app.pushHistory();

    return node;
  }

  renderNode(node) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.id = node.id;
    g.classList.add('node');
    g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
    g.dataset.nodeId = node.id;

    const style = getComputedStyle(document.documentElement);
    const nodeBg = style.getPropertyValue('--node-bg').trim() || '#1a1a1a';
    const nodeStroke = style.getPropertyValue('--node-stroke').trim() || '#2a2a2a';
    const textPrimary = style.getPropertyValue('--text-primary').trim() || '#e5e5e5';
    const connPointBg = style.getPropertyValue('--canvas-border').trim() || '#2a2a2a';

    // Background
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', node.width);
    rect.setAttribute('height', node.height);
    rect.setAttribute('rx', '4');
    rect.setAttribute('fill', nodeBg);
    rect.setAttribute('stroke', nodeStroke);
    rect.setAttribute('stroke-width', '1');
    g.appendChild(rect);

    // Icon
    const iconGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    iconGroup.setAttribute('transform', 'translate(8, 8) scale(0.6)');
    iconGroup.innerHTML = getComponentIcon(node.type);
    g.appendChild(iconGroup);

    // Name
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', 40);
    text.setAttribute('y', 38);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', textPrimary);
    text.setAttribute('font-size', '9');
    text.textContent = node.name.length > 10 ? node.name.substring(0, 9) + '..' : node.name;
    g.appendChild(text);

    // Connection points
    const connectionPoints = [
      { x: 0, y: 24, dir: 'left' },
      { x: 80, y: 24, dir: 'right' },
      { x: 40, y: 0, dir: 'top' },
      { x: 40, y: 48, dir: 'bottom' }
    ];

    connectionPoints.forEach(point => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', point.x);
      circle.setAttribute('cy', point.y);
      circle.setAttribute('r', '4');
      circle.setAttribute('fill', connPointBg);
      circle.setAttribute('stroke', nodeStroke);
      circle.setAttribute('stroke-width', '1');
      circle.classList.add('connection-point');
      circle.dataset.direction = point.dir;
      circle.dataset.nodeId = node.id;
      g.appendChild(circle);
    });

    // Node interaction
    g.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('connection-point')) {
        this.app.connections.startConnection(node, e.target.dataset.direction, e);
        return;
      }

      e.stopPropagation();
      e.preventDefault();

      // Toggle selection with Ctrl/Cmd
      if (e.ctrlKey || e.metaKey) {
        const idx = this.selectedNodes.indexOf(node);
        if (idx > -1) {
          this.selectedNodes.splice(idx, 1);
          g.classList.remove('selected');
        } else {
          this.selectedNodes.push(node);
          g.classList.add('selected');
        }
      } else if (!this.selectedNodes.includes(node)) {
        // Click on unselected node - select only this
        this.clearSelection();
        this.selectedNodes.push(node);
        g.classList.add('selected');
      }

      // Show properties for single selection
      if (this.selectedNodes.length === 1) {
        this.app.showProperties(this.selectedNodes[0]);
      } else {
        this.app.hideProperties();
      }

      // Start dragging all selected nodes
      const startX = e.clientX;
      const startY = e.clientY;
      const startPositions = this.selectedNodes.map(n => ({ node: n, x: n.x, y: n.y }));

      this.isDragging = true;

      const onMove = (e) => {
        if (!this.isDragging) return;

        const dx = (e.clientX - startX) / this.zoom;
        const dy = (e.clientY - startY) / this.zoom;

        requestAnimationFrame(() => {
          startPositions.forEach(({ node, x, y }) => {
            node.x = x + dx;
            node.y = y + dy;
            const el = document.getElementById(node.id);
            if (el) {
              el.setAttribute('transform', `translate(${node.x}, ${node.y})`);
            }
            this.app.connections.updateConnections(node.id);
          });
        });
      };

      const onUp = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        this.app.markUnsaved();
        this.app.pushHistory();
      };

      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mouseup', onUp);
    });

    this.nodesLayer.appendChild(g);
    return g;
  }

  clearSelection() {
    this.selectedNodes.forEach(node => {
      const el = document.getElementById(node.id);
      if (el) el.classList.remove('selected');
    });
    this.selectedNodes = [];
  }

  get selectedNode() {
    return this.selectedNodes.length === 1 ? this.selectedNodes[0] : null;
  }

  deleteNode(node) {
    const index = this.nodes.findIndex(n => n.id === node.id);
    if (index > -1) {
      this.nodes.splice(index, 1);
    }

    // Remove from selection
    const selIndex = this.selectedNodes.indexOf(node);
    if (selIndex > -1) {
      this.selectedNodes.splice(selIndex, 1);
    }

    const el = document.getElementById(node.id);
    if (el) el.remove();

    this.app.connections.removeConnectionsForNode(node.id);
    this.app.hideProperties();
    this.app.markUnsaved();
    this.app.pushHistory();
  }

  deleteSelectedNodes() {
    if (this.selectedNodes.length === 0) return;

    const toDelete = [...this.selectedNodes];
    toDelete.forEach(node => {
      const index = this.nodes.findIndex(n => n.id === node.id);
      if (index > -1) {
        this.nodes.splice(index, 1);
      }

      const el = document.getElementById(node.id);
      if (el) el.remove();

      this.app.connections.removeConnectionsForNode(node.id);
    });

    this.selectedNodes = [];
    this.app.hideProperties();
    this.app.markUnsaved();
    this.app.pushHistory();
  }

  updateNode(node) {
    const el = document.getElementById(node.id);
    if (!el) return;

    const text = el.querySelector('text');
    if (text) {
      text.textContent = node.name.length > 10 ? node.name.substring(0, 9) + '..' : node.name;
    }
  }

  updateTransform() {
    this.nodesLayer.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`);
    this.connectionsLayer.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`);
  }

  setZoom(zoom) {
    this.zoom = zoom;
    this.updateTransform();
    this.app.updateZoomDisplay();
  }

  resetView() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.updateTransform();
    this.app.updateZoomDisplay();
  }

  getData() {
    return {
      nodes: this.nodes.map(n => ({
        id: n.id,
        type: n.type,
        name: n.name,
        x: n.x,
        y: n.y,
        description: n.description
      })),
      connections: this.app.connections.getData()
    };
  }

  loadData(data) {
    this.nodesLayer.innerHTML = '';
    this.connectionsLayer.innerHTML = '';
    this.nodes = [];
    this.selectedNodes = [];

    if (data.nodes) {
      data.nodes.forEach(n => {
        const node = {
          id: n.id,
          type: n.type,
          name: n.name,
          x: n.x,
          y: n.y,
          width: 80,
          height: 48,
          description: n.description || ''
        };
        this.nodes.push(node);
        this.renderNode(node);
      });
    }

    if (data.connections) {
      this.app.connections.loadData(data.connections);
    }

    const maxId = Math.max(0, ...this.nodes.map(n => parseInt(n.id.replace('node-', '')) || 0));
    this.nodeIdCounter = maxId;
  }
}
