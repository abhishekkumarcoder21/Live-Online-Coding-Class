# 🚀 LiveCode - Live Online Coding Class System

A real-time collaborative coding classroom platform where instructors can share coding problems and students write code live. Built for interviews with clean architecture and production-ready features.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### Core Functionality
- **Role-based Authentication** - Separate flows for instructors and students
- **Classroom Management** - Create/join classrooms with unique 6-character codes
- **Live Code Sync** - Real-time code sharing via Socket.IO (debounced)
- **Problem Statement Panel** - Instructor posts problems, students see instantly
- **Real-time Chat** - Text chat per classroom with typing indicators
- **Student Code Viewer** - Instructor can view all student code simultaneously

### Technical Highlights
- ✅ No complex WebRTC - Stable text-based collaboration
- ✅ Debounced updates - 300ms delay prevents socket flooding
- ✅ Auto-reconnection - Graceful socket recovery
- ✅ Graceful degradation - App loads even if socket fails
- ✅ Clean architecture - Modular services and components

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│              (React + Tailwind + Monaco Editor)              │
├─────────────────────────────────────────────────────────────┤
│                    Socket.IO Client                          │
│           (Code Sync, Chat, Problem Updates)                 │
├─────────────────────────────────────────────────────────────┤
│                         Backend                              │
│              (Node.js + Express + Socket.IO)                 │
├─────────────────────────────────────────────────────────────┤
│                        MongoDB                               │
│           (Users, Classrooms, Messages)                      │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
Live Online CodingClass/
├── server/                 # Backend
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # JWT auth middleware
│   │   ├── models/        # MongoDB schemas
│   │   ├── routes/        # API routes
│   │   ├── socket/        # Socket.IO handlers
│   │   └── index.js       # Entry point
│   └── package.json
│
├── client/                 # Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # Auth & Socket contexts
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service
│   │   └── utils/         # Helper functions
│   └── package.json
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. **Clone and Install**
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

2. **Configure Environment**
```bash
# In server/.env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/live-coding-class
JWT_SECRET=your-super-secret-key
CLIENT_URL=http://localhost:3000
```

3. **Start the Application**
```bash
# Terminal 1 - Start MongoDB (if local)
mongod

# Terminal 2 - Start Backend
cd server
npm run dev

# Terminal 3 - Start Frontend
cd client
npm start
```

4. **Access the App**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🎬 2-Minute Demo Flow

1. **Register as Instructor** → Create account with instructor role
2. **Create Classroom** → Get unique join code (e.g., `ABC123`)
3. **Open incognito tab** → Register as Student
4. **Join Classroom** → Enter the join code
5. **Test Code Sync** → Type in instructor editor → see in student view
6. **Test Chat** → Send messages from both sides
7. **Test Problem Panel** → Instructor posts problem → Student sees it

## 🔌 Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-room` | Client → Server | Join classroom socket room |
| `instructor-code-update` | Instructor → Server | Send code changes |
| `student-code-update` | Student → Server | Send student's code |
| `instructor-code-sync` | Server → Students | Broadcast instructor's code |
| `student-code-sync` | Server → Instructor | Send student's code |
| `chat-message` | Bidirectional | Real-time chat |
| `problem-update` | Instructor → All | Broadcast problem statement |
| `typing-start/stop` | Bidirectional | Typing indicators |

## 🎤 Interview Talking Points

### Why Socket.IO over Polling?
> **Efficiency**: No repeated HTTP requests overhead. Socket keeps connection open.
> 
> **Latency**: Near real-time updates (~50ms) vs 1s+ for polling.
> 
> **Bidirectional**: Server can push updates instantly without client asking.
> 
> **Built-in features**: Room management, auto-reconnection, fallback to long-polling.

### Why No WebRTC?
> **Stability**: WebRTC is complex and fragile for demos. Text sync is reliable.
> 
> **Simplicity**: Socket.IO is sufficient for code collaboration.
> 
> **Scalability**: Text is much cheaper than video streams.
> 
> **Trade-off awareness**: Shows engineering judgment over feature chasing.

### How Would You Scale This?
> **Horizontal scaling**: Use Redis adapter for Socket.IO to share state across servers.
> 
> **Code optimization**: Send diffs instead of full code (like Operational Transforms).
> 
> **Database**: Shard MongoDB by classroom_id for write scaling.
> 
> **CDN**: Serve static assets via CDN for global latency reduction.

### Future Evolution Ideas
> - Add WebRTC for instructor video (one-way stream, simpler)
> - Code execution sandbox using Docker containers
> - Session recording/playback for review
> - Analytics dashboard for learning insights

## 🔒 Security

- JWT authentication with role-based access control
- Password hashing with bcrypt (10 rounds)
- CORS configured for frontend origin only
- Socket authentication via handshake token

## 🛡️ Stability Features

1. **Debounced Updates**: 300ms delay on code changes prevents socket flooding
2. **Auto-Reconnection**: Socket.IO automatically reconnects with backoff
3. **Graceful Degradation**: App loads and shows UI even if socket fails
4. **Error Boundaries**: Errors caught and displayed gracefully

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Classrooms
- `GET /api/classrooms` - Get user's classrooms
- `POST /api/classrooms` - Create classroom (instructor)
- `POST /api/classrooms/join` - Join classroom (student)
- `GET /api/classrooms/:id` - Get classroom details
- `PUT /api/classrooms/:id/problem` - Update problem (instructor)

## 📄 License

MIT License - Feel free to use for interviews and learning!

---

**Built with ❤️ for interview success**

*This project demonstrates: System Design, Real-time Architecture, Clean Code, and Engineering Judgment*
