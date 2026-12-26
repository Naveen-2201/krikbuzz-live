
# 🏏 Krikbuzz Live

A real-time cricket match centre powered by the MERN
stack, WebSockets and Gemini AI.

Krikbuzz Live provides an interactive cricket experience
with live scores, ball-by-ball commentary, fan predictions,
leaderboards, real-time chat and AI-powered match insights.

## Features

### Live Match Centre
- Continuous simulated cricket matches.
- Ball-by-ball live score updates.
- Automatic innings and match transitions.
- Runs, wickets, overs, run rate and target tracking.
- Match statistics and recent delivery history.

### Real-Time WebSockets
- Live ball delivery broadcasting.
- Sequence-based event ordering.
- Automatic client reconnection.
- Missed-ball replay using sequence numbers.
- Real-time chat and commentary updates.

### Fan Predictions
- Predict the runs scored in the next over.
- Prediction categories: 0-5, 6-10 and 11+.
- Automatic prediction locking.
- Duplicate prediction prevention.
- Correct prediction: 10 points.
- Adjacent prediction: 3 points.
- Persistent leaderboard.

### Live Fan Chat
- Real-time fan conversations.
- Persistent chat history.
- AI-assisted content moderation.
- Rate limiting: 5 messages per 10 seconds.

### AI Match Assistant
- Gemini-powered cricket commentary.
- Match-specific questions and answers.
- Responses grounded in stored match information.
- Fallback responses when AI is unavailable.

### Authentication and Administration
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Fan and administrator roles.
- Protected administrative endpoints.
- Manual ball simulation.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Real-time Communication | WebSocket (ws) |
| Authentication | JWT, bcryptjs |
| Artificial Intelligence | Google Gemini API |
| HTTP Client | Axios |
| Icons | Lucide React |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] <-->|REST API| B[Express Backend]
    A <-->|WebSocket| C[WebSocket Hub]
    B --> D[(MongoDB Atlas)]
    E[Ball Simulator] --> F[Match Service]
    F --> D
    F --> C
    F --> G[Prediction Service]
    F --> H[AI Commentary Queue]
    H --> I[Gemini AI]
    H --> D
    H --> C
    B --> I
```

The simulator generates deliveries at a configured
three-second interval. Match updates and ball records
are persisted using MongoDB transactions before being
broadcast to connected clients.

AI commentary is processed asynchronously so that AI
generation does not block live score broadcasting.

## Project Structure

```text
krikbuzz-live/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account
- Gemini API key for AI-powered features

### 1. Clone the Repository

```bash
git clone https://github.com/Naveen-2201/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a template.

```env
PORT=5000
DB_USER=your_mongodb_username
DB_PASSWORD=your_mongodb_password
DB_HOST=your_mongodb_cluster_hostname
JWT_SECRET=your_secure_random_jwt_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Configure MongoDB Atlas database access and network
permissions before starting the backend.

Use a strong random JWT secret and administrator password.

Start the backend:

```bash
npm run dev
```

For production:

```bash
npm start
```

The backend runs locally at:

http://localhost:5000

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000/ws
```

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:5173

### 4. Create an Administrator

Configure ADMIN_EMAIL and ADMIN_PASSWORD in the
backend environment file.

From the backend directory, run:

```bash
node scripts/createAdmin.js
```

## REST API Documentation

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a fan |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get authenticated user |

### Match Centre

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| GET | /api/matches | Get match information |
| GET | /api/matches/:matchId/balls | Get ball history |

Ball history supports optional query parameters:

- `since`: Return balls after a sequence number.
- `through`: Maximum sequence number.
- `matchNumber`: Filter by simulated match.
- `innings`: Filter by innings.

Example:

```text
GET /api/matches/demo/balls?since=100
```

### Predictions and Leaderboard

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/predictions/window | Current prediction window |
| POST | /api/predictions | Submit a prediction |
| GET | /api/leaderboard | Get fan rankings |

### Fan Chat

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/chat/:matchId | Get recent chat messages |
| POST | /api/chat | Send a chat message |

### AI Assistant

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/ai/ask | Ask a match-related question |

Example request:

```json
{
  "matchId": "demo",
  "question": "What is the current score?"
}
```

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/check | Verify administrator access |
| POST | /api/admin/simulate | Manually simulate a delivery |

Protected endpoints require:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## WebSocket Documentation

Connect using:

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

The `since` parameter represents the last received
ball sequence number.

Supported event types:

| Event | Description |
|---|---|
| connected | Connection established |
| ball | New or replayed delivery |
| commentary | Updated ball commentary |
| chat | New fan chat message |

Ball events contain increasing sequence numbers.
The client uses sequence numbers to avoid duplicate
deliveries and recover missed balls after reconnection.

## Database Models

- User: Authentication and user roles.
- Match: Current match state.
- Ball: Persistent delivery history.
- Prediction: Fan predictions and earned points.
- ChatMessage: Persistent fan conversations.

## Security

- Password hashing using bcrypt.
- JWT authentication.
- Role-based access control.
- Protected administrator routes.
- Chat rate limiting and moderation.
- Input validation.
- Environment-based secret management.
- Database indexes for sequence and prediction uniqueness.

Actual credentials must never be committed to GitHub.

## Testing

Start the backend before running integration tests.

From the backend directory:

```bash
node scripts/testWebSocket.js
node scripts/testLatency.js
node scripts/testChat.js
node scripts/testCommentary.js
```

The test scripts cover:

- Multiple concurrent WebSocket clients.
- Ball event ordering.
- WebSocket delivery latency.
- Real-time chat broadcasting.
- Asynchronous commentary delivery.

For the frontend production build:

```bash
cd frontend
npm run build
```

## Deployment

The application is designed to support separate
frontend and backend deployments.

The backend requires a persistent Node.js hosting
environment with WebSocket support.

For production, configure the frontend with the
deployed HTTPS API URL and secure WSS WebSocket URL.

MongoDB Atlas provides persistent database storage.

## Live Demo

Deployment URL: Coming soon.

## Future Enhancements

- Real cricket data integration.
- Player-level statistics.
- Multiple simultaneous matches.
- Redis-based distributed event broadcasting.
- Advanced prediction analytics.
- Additional automated integration tests.

## Author

**Naveen Kumar Reddy**

GitHub: https://github.com/Naveen-2201

## Disclaimer

Krikbuzz Live is a simulated cricket match experience
developed for educational and hackathon purposes.
It is not an official cricket scoring platform.
