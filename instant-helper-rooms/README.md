# ⚡ Instant Helper Rooms

> A real-time human + AI knowledge space where answers are delivered instantly in live rooms.

---

## 📖 Description

Instant Helper Rooms is a full-stack real-time web platform where users can ask questions and receive help from both humans and an AI assistant inside live, ephemeral rooms. Rooms are created per question, support up to 5 participants, auto-close after 15 minutes, and always include an AI participant.

---

## 🏗 Architecture

```
instant-helper-rooms/
├── client/          # React + Vite SPA (glassmorphism dark UI)
│   └── src/
│       ├── pages/          # LandingPage, RoomPage
│       ├── components/     # ChatPanel, ParticipantsPanel, MessageBubble, TypingIndicator, ConnectionStatus
│       ├── hooks/          # useSocket, useRoom (all state management)
│       ├── services/       # socketService (singleton socket)
│       ├── styles/         # globals.css (design system)
│       └── utils/          # helpers (formatting, colors, debounce)
│
├── server/          # Node.js + Express + Socket.io
│   └── src/
│       ├── rooms/          # roomManager.js (isolated room state)
│       ├── services/       # roomService.js, aiService.js
│       ├── sockets/        # socketHandler.js (all WS event logic)
│       ├── controllers/    # roomController.js (REST endpoints)
│       └── middleware/     # logger.js
│
├── shared/          # Shared constants and type definitions
│   ├── constants/   # SOCKET_EVENTS, ROOM_CONFIG, MESSAGE_TYPES
│   └── types/       # JSDoc type definitions
│
├── .env.example
└── README.md
```

---

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Vite 5, CSS Modules     |
| Backend    | Node.js, Express 4                |
| Real-time  | Socket.io 4 (WebSocket)           |
| State      | useReducer + custom hooks         |
| Styling    | CSS Modules, Glassmorphism, dark  |
| AI         | Mock AI service (pluggable)       |

---

## ⚙️ Installation

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone / Extract

```bash
unzip project.zip
cd instant-helper-rooms
```

### 2. Install server dependencies

```bash
cd server
npm install
```

### 3. Install client dependencies

```bash
cd ../client
npm install
```

### 4. Configure environment

```bash
# In /server — create .env
cp ../.env.example .env
# Edit as needed (defaults work for local dev)

# In /client — create .env
echo "VITE_SERVER_URL=http://localhost:3001" > .env
```

---

## 🚀 Running in Development

Open **two terminals**:

**Terminal 1 — Server:**
```bash
cd server
npm run dev
# Starts on http://localhost:3001
```

**Terminal 2 — Client:**
```bash
cd client
npm run dev
# Starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📦 Production Build

### Build the client:
```bash
cd client
npm run build
# Output: client/dist/
```

### Serve client dist with a static server or serve it from Express:

In `server/src/index.js`, add:
```js
const path = require('path');
app.use(express.static(path.join(__dirname, '../../client/dist')));
app.get('*', (_, res) => res.sendFile(path.join(__dirname, '../../client/dist/index.html')));
```

### Run server in production:
```bash
cd server
NODE_ENV=production npm start
```

---

## 🔌 WebSocket Events

| Event              | Direction       | Description                        |
|--------------------|-----------------|------------------------------------|
| `room:create`      | Client → Server | Create a new room                  |
| `room:join`        | Client → Server | Join existing room by ID           |
| `room:leave`       | Client → Server | Leave current room                 |
| `room:state`       | Server → Client | Full room state (on join/create)   |
| `room:close`       | Server → Client | Room has closed                    |
| `room:error`       | Server → Client | Error response                     |
| `message:send`     | Client → Server | Send a chat message                |
| `message:receive`  | Server → Client | Broadcast message to room          |
| `ai:response`      | Server → Client | AI assistant message               |
| `ai:typing`        | Server → Client | AI is generating a response        |
| `user:online`      | Server → Client | User joined, updated participant list |
| `user:offline`     | Server → Client | User left, updated participant list |
| `user:typing`      | Bidirectional   | Typing indicator                   |
| `user:stop_typing` | Bidirectional   | Stop typing indicator              |

---

## 🧠 Business Rules

- 1 room = 1 question
- Max 5 human participants per room
- AI assistant is always present
- Room auto-closes after 15 minutes of inactivity
- Room closes immediately when all humans leave

---

## 🎨 Design System

Dark glassmorphism theme with:
- Background: `#050510` deep navy-black
- Primary accent: Violet glow (`#7c3aed`)
- Secondary accent: Cyan (`#06b6d4`)
- AI highlight: Blue glow (`#3b82f6`)
- Glass surfaces: `rgba(255,255,255,0.04)` + `backdrop-filter: blur`

---

## 📁 Key Files Reference

| File | Purpose |
|------|---------|
| `server/src/rooms/roomManager.js` | Singleton room store — all room state lives here |
| `server/src/sockets/socketHandler.js` | All WebSocket event handlers |
| `server/src/services/aiService.js` | AI mock — swap for real API here |
| `client/src/hooks/useRoom.js` | All client-side room state via useReducer |
| `client/src/services/socketService.js` | Socket.io client singleton |
| `shared/constants/index.js` | Event names + config shared across layers |
