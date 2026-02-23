// Component definitions for FlowSis

const COMPONENT_CATEGORIES = {
  compute: {
    name: 'Compute / Server',
    icon: 'server',
    components: [
      { type: 'server', name: 'Server', icon: 'server' },
      { type: 'vm', name: 'Virtual Machine', icon: 'vm' },
      { type: 'container', name: 'Container', icon: 'container' },
      { type: 'kubernetes', name: 'Kubernetes', icon: 'kubernetes' },
      { type: 'loadbalancer', name: 'Load Balancer', icon: 'loadbalancer' },
      { type: 'function', name: 'Function / Lambda', icon: 'function' }
    ]
  },
  database: {
    name: 'Database',
    icon: 'database',
    components: [
      { type: 'sql', name: 'SQL Database', icon: 'sql' },
      { type: 'nosql', name: 'NoSQL Database', icon: 'nosql' },
      { type: 'cache', name: 'Cache', icon: 'cache' },
      { type: 'object-storage', name: 'Object Storage', icon: 'object-storage' },
      { type: 'file-storage', name: 'File Storage', icon: 'file-storage' }
    ]
  },
  network: {
    name: 'Network',
    icon: 'network',
    components: [
      { type: 'firewall', name: 'Firewall', icon: 'firewall' },
      { type: 'cdn', name: 'CDN', icon: 'cdn' },
      { type: 'api-gateway', name: 'API Gateway', icon: 'api-gateway' },
      { type: 'reverse-proxy', name: 'Reverse Proxy', icon: 'reverse-proxy' },
      { type: 'vpn', name: 'VPN', icon: 'vpn' },
      { type: 'dns', name: 'DNS', icon: 'dns' }
    ]
  },
  external: {
    name: 'External / Third-party',
    icon: 'external',
    components: [
      { type: 'external-api', name: 'External API', icon: 'external-api' },
      { type: 'payment', name: 'Payment Gateway', icon: 'payment' },
      { type: 'email', name: 'Email Service', icon: 'email' },
      { type: 'sms', name: 'SMS Service', icon: 'sms' },
      { type: 'analytics', name: 'Analytics', icon: 'analytics' }
    ]
  },
  client: {
    name: 'User / Client',
    icon: 'client',
    components: [
      { type: 'web-app', name: 'Web App', icon: 'web-app' },
      { type: 'mobile-app', name: 'Mobile App', icon: 'mobile-app' },
      { type: 'desktop-app', name: 'Desktop App', icon: 'desktop-app' },
      { type: 'iot', name: 'IoT Device', icon: 'iot' }
    ]
  },
  message: {
    name: 'Message / Queue',
    icon: 'message',
    components: [
      { type: 'queue', name: 'Message Queue', icon: 'queue' },
      { type: 'event-bus', name: 'Event Bus', icon: 'event-bus' },
      { type: 'websocket', name: 'WebSocket', icon: 'websocket' }
    ]
  }
};

// SVG icons for each component type
const COMPONENT_ICONS = {
  server: `<rect x="4" y="6" width="24" height="12" rx="2" fill="currentColor"/>
           <rect x="4" y="22" width="24" height="12" rx="2" fill="currentColor"/>
           <circle cx="10" cy="12" r="2" fill="#0f0f0f"/>
           <circle cx="10" cy="28" r="2" fill="#0f0f0f"/>`,

  vm: `<rect x="4" y="4" width="24" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>
       <rect x="8" y="20" width="24" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>`,

  container: `<rect x="6" y="8" width="20" height="16" rx="2" fill="currentColor"/>
              <rect x="10" y="12" width="12" height="2" fill="#0f0f0f"/>
              <rect x="10" y="18" width="12" height="2" fill="#0f0f0f"/>`,

  kubernetes: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2"/>
               <polygon points="16,6 12,12 20,12" fill="currentColor"/>
               <polygon points="16,26 12,20 20,20" fill="currentColor"/>
               <polygon points="6,16 12,12 12,20" fill="currentColor"/>
               <polygon points="26,16 20,12 20,20" fill="currentColor"/>`,

  loadbalancer: `<polygon points="16,6 28,16 16,26 4,16" fill="currentColor" stroke="none"/>
                 <circle cx="16" cy="16" r="4" fill="#0f0f0f"/>`,

  function: `<rect x="6" y="10" width="20" height="12" rx="6" fill="currentColor"/>
             <text x="16" y="18" text-anchor="middle" fill="#0f0f0f" font-size="8" font-weight="bold">fn</text>`,

  sql: `<ellipse cx="16" cy="10" rx="12" ry="4" fill="currentColor"/>
        <rect x="4" y="10" width="24" height="12" fill="currentColor"/>
        <ellipse cx="16" cy="22" rx="12" ry="4" fill="currentColor"/>
        <ellipse cx="16" cy="10" rx="12" ry="4" fill="none" stroke="#0f0f0f" stroke-width="1"/>`,

  nosql: `<ellipse cx="16" cy="10" rx="12" ry="4" fill="#22c55e"/>
          <rect x="4" y="10" width="24" height="12" fill="#22c55e"/>
          <ellipse cx="16" cy="22" rx="12" ry="4" fill="#22c55e"/>`,

  cache: `<ellipse cx="16" cy="10" rx="12" ry="4" fill="#f59e0b"/>
          <rect x="4" y="10" width="24" height="12" fill="#f59e0b"/>
          <ellipse cx="16" cy="22" rx="12" ry="4" fill="#f59e0b"/>`,

  'object-storage': `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
                      <rect x="8" y="12" width="8" height="4" rx="1" fill="#0f0f0f"/>
                      <rect x="18" y="12" width="8" height="4" rx="1" fill="#0f0f0f"/>
                      <rect x="8" y="18" width="8" height="4" rx="1" fill="#0f0f0f"/>`,

  'file-storage': `<rect x="4" y="6" width="24" height="20" rx="2" fill="currentColor"/>
                   <rect x="8" y="10" width="16" height="2" fill="#0f0f0f"/>
                   <rect x="8" y="14" width="12" height="2" fill="#0f0f0f"/>
                   <rect x="8" y="18" width="14" height="2" fill="#0f0f0f"/>`,

  firewall: `<polygon points="16,4 28,10 28,22 16,28 4,22 4,10" fill="currentColor"/>
             <rect x="12" y="12" width="8" height="8" fill="#0f0f0f"/>`,

  cdn: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2"/>
        <ellipse cx="16" cy="16" rx="6" ry="12" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <line x1="4" y1="16" x2="28" y2="16" stroke="currentColor" stroke-width="1.5"/>`,

  'api-gateway': `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
                  <rect x="8" y="4" width="16" height="4" fill="currentColor"/>
                  <rect x="10" y="14" width="12" height="4" fill="#0f0f0f"/>`,

  'reverse-proxy': `<rect x="4" y="10" width="24" height="12" rx="2" fill="currentColor"/>
                    <path d="M10 16 L14 16 M14 13 L17 16 L14 19" stroke="#0f0f0f" stroke-width="2" fill="none"/>
                    <path d="M22 16 L18 16 M18 13 L15 16 L18 19" stroke="#0f0f0f" stroke-width="2" fill="none"/>`,

  vpn: `<rect x="4" y="8" width="24" height="16" rx="8" fill="currentColor"/>
        <rect x="10" y="12" width="12" height="8" rx="2" fill="#0f0f0f"/>`,

  dns: `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
        <text x="16" y="18" text-anchor="middle" fill="#0f0f0f" font-size="6" font-weight="bold">DNS</text>`,

  'external-api': `<path d="M16 4 Q28 16 16 28 Q4 16 16 4" fill="currentColor"/>
                   <circle cx="16" cy="16" r="6" fill="#0f0f0f"/>`,

  payment: `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
            <rect x="4" y="12" width="24" height="4" fill="#0f0f0f"/>
            <rect x="8" y="18" width="8" height="3" rx="1" fill="#0f0f0f"/>`,

  email: `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
          <path d="M4 10 L16 18 L28 10" stroke="#0f0f0f" stroke-width="2" fill="none"/>`,

  sms: `<rect x="6" y="6" width="20" height="16" rx="2" fill="currentColor"/>
        <rect x="10" y="10" width="12" height="2" fill="#0f0f0f"/>
        <rect x="10" y="14" width="8" height="2" fill="#0f0f0f"/>
        <polygon points="8,22 12,18 16,22" fill="currentColor"/>`,

  analytics: `<rect x="4" y="8" width="24" height="16" rx="2" fill="currentColor"/>
              <rect x="8" y="16" width="4" height="6" fill="#0f0f0f"/>
              <rect x="14" y="12" width="4" height="10" fill="#0f0f0f"/>
              <rect x="20" y="14" width="4" height="8" fill="#0f0f0f"/>`,

  'web-app': `<rect x="4" y="6" width="24" height="18" rx="2" fill="currentColor"/>
              <rect x="4" y="6" width="24" height="5" fill="#2a2a2a" rx="2"/>
              <circle cx="8" cy="8.5" r="1.5" fill="#ef4444"/>
              <circle cx="12" cy="8.5" r="1.5" fill="#f59e0b"/>
              <circle cx="16" cy="8.5" r="1.5" fill="#22c55e"/>`,

  'mobile-app': `<rect x="8" y="4" width="16" height="24" rx="2" fill="currentColor"/>
                 <rect x="10" y="8" width="12" height="16" fill="#0f0f0f"/>
                 <circle cx="16" cy="26" r="1.5" fill="#0f0f0f"/>`,

  'desktop-app': `<rect x="4" y="6" width="24" height="16" rx="2" fill="currentColor"/>
                  <rect x="6" y="8" width="20" height="12" fill="#0f0f0f"/>
                  <rect x="10" y="22" width="12" height="2" fill="currentColor"/>
                  <rect x="8" y="24" width="16" height="2" fill="currentColor"/>`,

  iot: `<circle cx="16" cy="14" r="8" fill="currentColor"/>
        <circle cx="16" cy="14" r="4" fill="#0f0f0f"/>
        <rect x="12" y="22" width="8" height="4" fill="currentColor"/>`,

  queue: `<rect x="4" y="10" width="6" height="12" rx="1" fill="currentColor"/>
          <rect x="12" y="10" width="6" height="12" rx="1" fill="currentColor"/>
          <rect x="20" y="10" width="6" height="12" rx="1" fill="currentColor"/>
          <path d="M10 16 L12 16" stroke="#0f0f0f" stroke-width="1"/>
          <path d="M18 16 L20 16" stroke="#0f0f0f" stroke-width="1"/>`,

  'event-bus': `<rect x="4" y="12" width="24" height="8" rx="2" fill="currentColor"/>
                <circle cx="8" cy="16" r="2" fill="#0f0f0f"/>
                <circle cx="16" cy="16" r="2" fill="#0f0f0f"/>
                <circle cx="24" cy="16" r="2" fill="#0f0f0f"/>`,

  websocket: `<path d="M8 8 Q16 4 24 8" stroke="currentColor" stroke-width="2" fill="none"/>
              <path d="M6 16 Q16 10 26 16" stroke="currentColor" stroke-width="2" fill="none"/>
              <path d="M8 24 Q16 28 24 24" stroke="currentColor" stroke-width="2" fill="none"/>`
};

// Get component icon SVG
function getComponentIcon(type) {
  return COMPONENT_ICONS[type] || COMPONENT_ICONS.server;
}

// Get component info by type
function getComponentByType(type) {
  for (const category of Object.values(COMPONENT_CATEGORIES)) {
    const comp = category.components.find(c => c.type === type);
    if (comp) return comp;
  }
  return null;
}
