// Connection management - handles arrows and animated lines

class Connections {
  constructor(app) {
    this.app = app;
    this.layer = document.getElementById('connections-layer');
    this.connections = [];
    this.connectionIdCounter = 0;

    this.isConnecting = false;
    this.connectionStart = null;
    this.tempLine = null;

    this.init();
  }

  init() {
    // Mouse move for temp line
    this.app.canvas.container.addEventListener('mousemove', (e) => {
      if (this.isConnecting && this.tempLine) {
        const rect = this.app.canvas.container.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.app.canvas.panX) / this.app.canvas.zoom;
        const y = (e.clientY - rect.top - this.app.canvas.panY) / this.app.canvas.zoom;
        this.updateTempLine(x, y);
      }
    });

    // Cancel connection on escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isConnecting) {
        this.cancelConnection();
      }
    });

    // Mouse up to cancel if not on node
    this.app.canvas.container.addEventListener('mouseup', (e) => {
      if (this.isConnecting && !e.target.classList.contains('connection-point')) {
        this.cancelConnection();
      }
    });
  }

  startConnection(node, direction, event) {
    this.isConnecting = true;
    this.connectionStart = { node, direction };

    const point = this.getConnectionPoint(node, direction);

    // Create temp line
    this.tempLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.tempLine.setAttribute('d', `M${point.x},${point.y} L${point.x},${point.y}`);
    this.tempLine.setAttribute('stroke', '#3b82f6');
    this.tempLine.setAttribute('stroke-width', '2');
    this.tempLine.setAttribute('fill', 'none');
    this.tempLine.setAttribute('stroke-dasharray', '4 4');
    this.layer.appendChild(this.tempLine);

    // Listen for connection end
    const onUp = (e) => {
      if (e.target.classList.contains('connection-point')) {
        const targetNodeId = e.target.dataset.nodeId;
        const targetDir = e.target.dataset.direction;

        if (targetNodeId !== node.id) {
          const targetNode = this.app.canvas.nodes.find(n => n.id === targetNodeId);
          if (targetNode) {
            this.addConnection(node, direction, targetNode, targetDir);
          }
        }
      }
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mouseup', onUp);
  }

  updateTempLine(x, y) {
    if (!this.tempLine || !this.connectionStart) return;

    const point = this.getConnectionPoint(this.connectionStart.node, this.connectionStart.direction);
    const path = this.createBezierPath(point.x, point.y, x, y);
    this.tempLine.setAttribute('d', path);
  }

  cancelConnection() {
    if (this.tempLine) {
      this.tempLine.remove();
      this.tempLine = null;
    }
    this.isConnecting = false;
    this.connectionStart = null;
  }

  addConnection(fromNode, fromDir, toNode, toDir, label = '') {
    const connection = {
      id: `conn-${++this.connectionIdCounter}`,
      from: { nodeId: fromNode.id, direction: fromDir },
      to: { nodeId: toNode.id, direction: toDir },
      label: label
    };

    // Check if connection already exists
    const exists = this.connections.some(c =>
      c.from.nodeId === fromNode.id && c.from.direction === fromDir &&
      c.to.nodeId === toNode.id && c.to.direction === toDir
    );

    if (exists) {
      this.cancelConnection();
      return;
    }

    this.connections.push(connection);
    this.renderConnection(connection);
    this.cancelConnection();
    this.app.markUnsaved();
    this.app.pushHistory();
  }

  renderConnection(connection) {
    const fromNode = this.app.canvas.nodes.find(n => n.id === connection.from.nodeId);
    const toNode = this.app.canvas.nodes.find(n => n.id === connection.to.nodeId);

    if (!fromNode || !toNode) return;

    const fromPoint = this.getConnectionPoint(fromNode, connection.from.direction);
    const toPoint = this.getConnectionPoint(toNode, connection.to.direction);

    // Get theme colors
    const style = getComputedStyle(document.documentElement);
    const nodeBg = style.getPropertyValue('--node-bg').trim() || '#1a1a1a';
    const textSecondary = style.getPropertyValue('--text-secondary').trim() || '#888888';

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.id = connection.id;

    // Animated background line
    const bgLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    bgLine.classList.add('connection-line-animated');
    bgLine.setAttribute('d', this.createBezierPath(fromPoint.x, fromPoint.y, toPoint.x, toPoint.y));
    bgLine.setAttribute('stroke', '#1e40af');
    bgLine.setAttribute('stroke-width', '4');
    bgLine.setAttribute('fill', 'none');
    g.appendChild(bgLine);

    // Main line
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', this.createBezierPath(fromPoint.x, fromPoint.y, toPoint.x, toPoint.y));
    line.setAttribute('stroke', '#3b82f6');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('fill', 'none');
    line.setAttribute('marker-end', 'url(#arrowhead)');
    g.appendChild(line);

    // Arrow head marker (create once)
    if (!document.getElementById('arrowhead')) {
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      marker.id = 'arrowhead';
      marker.setAttribute('markerWidth', '10');
      marker.setAttribute('markerHeight', '7');
      marker.setAttribute('refX', '9');
      marker.setAttribute('refY', '3.5');
      marker.setAttribute('orient', 'auto');
      const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      polygon.setAttribute('points', '0 0, 10 3.5, 0 7');
      polygon.setAttribute('fill', '#3b82f6');
      marker.appendChild(polygon);
      defs.appendChild(marker);
      this.layer.insertBefore(defs, this.layer.firstChild);
    }

    // Label
    if (connection.label) {
      const midPoint = this.getMidPoint(fromPoint, toPoint);
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', midPoint.x);
      text.setAttribute('y', midPoint.y - 8);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', textSecondary);
      text.setAttribute('font-size', '10');
      text.textContent = connection.label;

      const textBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      const bbox = { width: connection.label.length * 6 + 8, height: 16 };
      textBg.setAttribute('x', midPoint.x - bbox.width / 2);
      textBg.setAttribute('y', midPoint.y - 18);
      textBg.setAttribute('width', bbox.width);
      textBg.setAttribute('height', bbox.height);
      textBg.setAttribute('rx', '2');
      textBg.setAttribute('fill', nodeBg);

      g.appendChild(textBg);
      g.appendChild(text);
    }

    // Delete button (appears on hover)
    const midPoint = this.getMidPoint(fromPoint, toPoint);
    
    const deleteBtnBg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    deleteBtnBg.setAttribute('cx', midPoint.x);
    deleteBtnBg.setAttribute('cy', midPoint.y);
    deleteBtnBg.setAttribute('r', '12');
    deleteBtnBg.setAttribute('fill', '#ef4444');
    deleteBtnBg.setAttribute('opacity', '0');
    deleteBtnBg.style.transition = 'opacity 0.15s';
    deleteBtnBg.style.cursor = 'pointer';

    const deleteBtnIcon = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    deleteBtnIcon.setAttribute('d', 'M6 6 L10 10 M10 6 L6 10');
    deleteBtnIcon.setAttribute('transform', `translate(${midPoint.x - 8}, ${midPoint.y - 8})`);
    deleteBtnIcon.setAttribute('stroke', 'white');
    deleteBtnIcon.setAttribute('stroke-width', '2');
    deleteBtnIcon.setAttribute('stroke-linecap', 'round');
    deleteBtnIcon.setAttribute('opacity', '0');
    deleteBtnIcon.style.transition = 'opacity 0.15s';
    deleteBtnIcon.style.cursor = 'pointer';

    g.appendChild(deleteBtnBg);
    g.appendChild(deleteBtnIcon);

    // Hover events
    g.addEventListener('mouseenter', () => {
      deleteBtnBg.setAttribute('opacity', '1');
      deleteBtnIcon.setAttribute('opacity', '1');
    });

    g.addEventListener('mouseleave', () => {
      deleteBtnBg.setAttribute('opacity', '0');
      deleteBtnIcon.setAttribute('opacity', '0');
    });

    // Delete button click
    deleteBtnBg.addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteConnection(connection.id);
    });

    deleteBtnIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteConnection(connection.id);
    });

    // Click to edit label
    g.style.cursor = 'pointer';
    g.addEventListener('click', (e) => {
      if (e.target === deleteBtnBg || e.target === deleteBtnIcon) return;
      e.stopPropagation();
      const newLabel = prompt('Connection label:', connection.label);
      if (newLabel !== null) {
        connection.label = newLabel;
        g.remove();
        this.renderConnection(connection);
        this.app.markUnsaved();
      }
    });

    this.layer.appendChild(g);
    return g;
  }

  deleteConnection(connectionId) {
    const index = this.connections.findIndex(c => c.id === connectionId);
    if (index > -1) {
      this.connections.splice(index, 1);
    }

    const el = document.getElementById(connectionId);
    if (el) el.remove();

    this.app.markUnsaved();
    this.app.pushHistory();
  }

  getConnectionPoint(node, direction) {
    const points = {
      left: { x: node.x, y: node.y + node.height / 2 },
      right: { x: node.x + node.width, y: node.y + node.height / 2 },
      top: { x: node.x + node.width / 2, y: node.y },
      bottom: { x: node.x + node.width / 2, y: node.y + node.height }
    };
    return points[direction] || points.right;
  }

  createBezierPath(x1, y1, x2, y2) {
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const curve = Math.max(50, Math.min(dx, dy) * 0.5);

    // Control points for smooth bezier
    const cx1 = x1 + (x2 > x1 ? curve : -curve);
    const cy1 = y1;
    const cx2 = x2 - (x2 > x1 ? curve : -curve);
    const cy2 = y2;

    return `M${x1},${y1} C${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`;
  }

  getMidPoint(p1, p2) {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2
    };
  }

  updateConnections(nodeId) {
    this.connections.forEach(conn => {
      if (conn.from.nodeId === nodeId || conn.to.nodeId === nodeId) {
        const el = document.getElementById(conn.id);
        if (el) {
          el.remove();
          this.renderConnection(conn);
        }
      }
    });
  }

  removeConnectionsForNode(nodeId) {
    this.connections = this.connections.filter(c => {
      if (c.from.nodeId === nodeId || c.to.nodeId === nodeId) {
        const el = document.getElementById(c.id);
        if (el) el.remove();
        return false;
      }
      return true;
    });
  }

  getData() {
    return this.connections.map(c => ({
      id: c.id,
      from: c.from,
      to: c.to,
      label: c.label
    }));
  }

  loadData(data) {
    this.connections = [];
    this.layer.innerHTML = '';

    if (data) {
      data.forEach(c => {
        this.connections.push(c);
        this.renderConnection(c);
      });

      const maxId = Math.max(0, ...this.connections.map(c => parseInt(c.id.replace('conn-', '')) || 0));
      this.connectionIdCounter = maxId;
    }
  }
}
