# FlowSis - System Workflow Designer

> Aplikasi untuk merancang arsitektur sistem dengan mudah, drag-and-drop, seperti Excalidraw tapi khusus komponen infrastruktur.

---

## Teknologi

### Frontend
- **Tailwind CSS** - Styling
- **Dark mode** - Tema utama
- **Canvas-based** - Drawing area

### Backend
- **Node.js** - Runtime
- **Express** - Web server
- **SQLite** - Database (file-based, simpel)

---

## Komponen Sistem

### Compute / Server
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| Server | Kotak | Bare metal atau VPS |
| Virtual Machine | Kotak putus-putus | VM instance |
| Container | Kotak kecil | Docker container |
| Kubernetes | Kotak cluster | Orkestrasi container |
| Load Balancer | Diamond | Distribusi traffic |
| Function / Lambda | Kotak rounded | Serverless function |

### Database
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| SQL Database | Silinder | PostgreSQL, MySQL, dll |
| NoSQL Database | Silinder lain | MongoDB, DynamoDB |
| Cache | Silinder cepat | Redis, Memcached |
| Object Storage | Kotak besar | S3, GCS |
| File Storage | Folder | NFS, EFS |

### Network
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| Firewall | Perisai | Filter traffic |
| CDN | Globe | Content delivery |
| API Gateway | Gapura | API management |
| Reverse Proxy | Panah dua arah | Nginx, Traefik |
| VPN | Terowongan | Private network |
| DNS | Label | Domain name server |

### External / Third-party
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| External API | Cloud | Third-party API |
| Payment Gateway | Kartu | Stripe, Midtrans |
| Email Service | Amplop | SendGrid, Mailgun |
| SMS Service | Pesan | Twilio |
| Analytics | Chart | Google Analytics |

### User / Client
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| Web App | Browser | Frontend web |
| Mobile App | HP | iOS/Android |
| Desktop App | Monitor | Desktop client |
| IoT Device | Sensor | Internet of Things |

### Message / Queue
| Komponen | Icon | Deskripsi |
|----------|------|-----------|
| Message Queue | Antrian | RabbitMQ, SQS |
| Event Bus | Bus | Kafka, EventBridge |
| WebSocket | Gelombang | Real-time connection |

---

## Fitur Utama

### 1. Canvas Interaktif
- Drag & drop komponen dari sidebar
- Zoom in/out (scroll + pinch)
- Pan canvas (click drag di area kosong)
- Grid snap (opsional)
- Undo/redo

### 2. Koneksi & Panah
- Klik output node → klik input node untuk sambung
- Animasi garis: dot bergerak mengalir
- Label di tengah garis
- Arrow head di ujung
- Bezier curve (lebih smooth)

### 3. Sidebar Komponen
- Grouped by category
- Search/filter
- Drag preview
- Hover info tooltip

### 4. Node Properties
- Klik node untuk edit properti
- Panel di kanan: nama, deskripsi, config
- Color picker (opsional)
- Notes field

### 5. Project Management
- Save project (SQLite)
- Load project
- Export as PNG/SVG
- Share via link (future)

---

## Struktur Folder

```
flowsis/
├── plan.md                 # File ini
├── package.json
├── server.js               # Express server
├── database/
│   ├── init.js             # DB schema
│   └── flowsis.db          # SQLite file
├── public/
│   ├── index.html
│   ├── css/
│   │   └── style.css       # Tailwind output
│   └── js/
│       ├── app.js          # Main app
│       ├── canvas.js       # Canvas logic
│       ├── components.js   # Komponen sistem
│       ├── connections.js  # Panah & koneksi
│       └── sidebar.js      # Sidebar logic
└── tailwind.config.js
```

---

## Database Schema

### projects
```sql
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  canvas_data TEXT,  -- JSON: nodes & connections
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## UI/UX Principles

### Wajib
- ✅ Dark mode sebagai default
- ✅ Professional look
- ✅ User friendly
- ✅ Clean typography
- ✅ Consistent spacing

### Jangan
- ❌ Gradient
- ❌ Emoji di UI
- ❌ Glow effects
- ❌ Hover effects berlebihan
- ❌ Shadow berlebihan

### Color Palette (Dark Mode)
```
Background:     #0f0f0f  (hitam pekat)
Surface:        #1a1a1a  (card/panel)
Border:         #2a2a2a  (garis tipis)
Text Primary:   #e5e5e5  (putih soft)
Text Secondary: #888888  (abu)
Accent:         #3b82f6  (blue, untuk highlight)
Accent Dim:     #1e40af  (blue dark)
Success:        #22c55e  (hijau)
Warning:        #f59e0b  (kuning)
Error:          #ef4444  (merah)
```

---

## Milestone

### Phase 1: Foundation
- [ ] Setup project (Node.js + Express + Tailwind)
- [ ] Basic HTML structure
- [ ] Dark mode styling
- [ ] Canvas kosong

### Phase 2: Components
- [ ] Sidebar dengan komponen
- [ ] Drag & drop ke canvas
- [ ] Node rendering
- [ ] Node selection & movement

### Phase 3: Connections
- [ ] Draw connection line
- [ ] Bezier curve
- [ ] Arrow head
- [ ] Animated dots

### Phase 4: Properties
- [ ] Property panel
- [ ] Edit node name/desc
- [ ] Connection labels

### Phase 5: Persistence
- [ ] Save to SQLite
- [ ] Load project
- [ ] Project list

### Phase 6: Polish
- [ ] Export PNG/SVG
- [ ] Keyboard shortcuts
- [ ] Undo/redo
- [ ] Zoom & pan

---

## API Endpoints

```
GET    /                    # Serve frontend
GET    /api/projects        # List all projects
POST   /api/projects        # Create project
GET    /api/projects/:id    # Get project detail
PUT    /api/projects/:id    # Update project
DELETE /api/projects/:id    # Delete project
```

---

## Referensi Desain

- Excalidraw - UX & interaction pattern
- Draw.io - Component library style
- Miro - Canvas behavior
- Lucidchart - Arrow styling

---

*Last updated: 24 Feb 2026*
