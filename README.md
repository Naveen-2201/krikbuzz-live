
# 🏏 Krikbuzz Live

A real-time cricket match centre powered by the MERN
stack, WebSockets and Gemini AI.

Krikbuzz Live provides an interactive cricket experience
with live scores, ball-by-ball commentary, fan predictions,
leaderboards, real-time chat and AI-powered match insights.

## 🚀 Live Project Links

| Resource | URL |
|---|---|
| Live Application | https://krikbuzz-live-roan-nine.vercel.app |
| Backend API | https://krikbuzz-live-backend-t483.onrender.com |
| API Health Check | https://krikbuzz-live-backend-t483.onrender.com/api/health |
| GitHub Repository | https://github.com/Naveen-2201/krikbuzz-live |

The application is deployed using Vercel, Render
and MongoDB Atlas.

## Features

### Live Match Centre

- Continuous simulated cricket matches while the backend is running.
- Ball-by-ball live score updates.
- Automatic innings and match transitions.
- Runs, wickets, overs, run rate and target tracking.
- Match statistics and recent delivery history.
- Mobile-responsive match dashboard.

### Real-Time WebSockets

- Live ball delivery broadcasting.
- Sequence-based event ordering.
- Automatic client reconnection.
- Missed-ball replay using sequence numbers.
- Real-time chat and commentary updates.
- Duplicate ball event prevention on the client.

### Fan Predictions

- Predict the runs scored in the next over.
- Prediction categories: 0-5, 6-10 and 11+.
- Automatic prediction locking.
- Duplicate prediction prevention.
- Automatic prediction settlement.
- Persistent leaderboard.

#### Prediction Scoring

| Prediction Result | Points |
|---|---|
| Exact prediction | 10 |
| Adjacent prediction | 3 |
| Incorrect non-adjacent prediction | 0 |

### Live Fan Chat

- Real-time fan conversations.
- Persistent chat history.
- AI-assisted content moderation.
- Abusive message rejection.
- Rate limiting: 5 messages per 10 seconds.

### AI Match Assistant

- Google Gemini integration for cricket commentary.
- Match-specific questions and answers.
- Responses grounded in stored match information.
- Asynchronous commentary generation.
- Fallback responses when AI is unavailable.
- Refusal to invent unavailable player statistics.

### Authentication and Administration

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Fan and administrator roles.
- Protected administrative endpoints.
- Manual ball simulation.
- Administrator dashboard.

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
| Routing | React Router |
| Icons | Lucide React |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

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
    G --> D
    F --> H[AI Commentary Queue]
    H --> I[Gemini AI]
    H --> D
    H --> C
    B --> I
```

### Architecture Overview

The React frontend communicates with the Express backend
through REST APIs and WebSocket connections.

The simulator generates deliveries at a configured
three-second interval. Match updates and ball records
are persisted using MongoDB transactions before being
broadcast to connected clients.

AI commentary is processed asynchronously so that AI
generation does not block live score broadcasting.

The prediction service automatically settles predictions
when the corresponding over is completed.

### Real-Time Data Flow

1. The simulator generates a cricket delivery.
2. The match service calculates the updated match state.
3. MongoDB stores the delivery and updated match state.
4. Predictions are settled when an over is completed.
5. The WebSocket hub broadcasts the delivery.
6. Connected clients update their scoreboards.
7. The AI commentary queue processes the delivery.
8. Commentary updates are broadcast to connected clients.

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
│   ├── vercel.json
│   └── package.json
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account
- Gemini API key (optional for fallback mode)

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

If a Gemini API key is unavailable, the application
supports fallback responses.

Start the backend in development mode:

```bash
npm run dev
```

For production mode:

```bash
npm start
```

The backend runs locally at:

http://localhost:5000

Verify the backend health:

http://localhost:5000/api/health

Expected response:

```json
{
  "status": "ok"
}
```

### 3. Frontend Setup

Open another terminal from the project root:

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

Configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the
backend environment file.

From the backend directory, run:

```bash
node scripts/createAdmin.js
```

Log in using the configured administrator credentials
to access the admin dashboard.

Administrator credentials must not be shared publicly
or committed to the repository.

### Development Note

Use a separate development database when running the
backend locally while the production deployment is active.

Running multiple simulator instances against the same
database may generate additional deliveries and affect
real-time event consistency.

## REST API Documentation

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a fan |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get authenticated user |

Example signup request:

```json
{
  "name": "Cricket Fan",
  "email": "fan@example.com",
  "password": "your_password"
}
```

Example login request:

```json
{
  "email": "fan@example.com",
  "password": "your_password"
}
```

Protected endpoints require:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Match Centre

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| GET | /api/matches | Get match information |
| GET | /api/matches/:matchId/balls | Get ball history |

The default simulated match ID is `demo`.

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

Example prediction request:

```json
{
  "matchId": "demo",
  "matchNumber": 1,
  "innings": 1,
  "over": 2,
  "prediction": "6-10"
}
```

Use the current prediction window returned by the API
to obtain the correct match number, innings and over.

Prediction submission requires an authenticated fan account.

### Fan Chat

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/chat/:matchId | Get recent chat messages |
| POST | /api/chat | Send a chat message |

Example chat request:

```json
{
  "matchId": "demo",
  "message": "Great batting by India!"
}
```

Chat submission requires an authenticated fan account.

Messages are moderated before being stored and broadcast.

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

Example supported questions:

- What is the current score?
- What is the current run rate?
- How many fours and sixes have been scored?
- How many balls are remaining?
- What is the target?

The assistant uses available match data and should not
invent unavailable player-level information.

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/check | Verify administrator access |
| POST | /api/admin/simulate | Manually simulate a delivery |

Administrator endpoints require a valid JWT belonging
to an administrator account.

## WebSocket Documentation

### Local Connection

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

### Production Connection

```text
wss://krikbuzz-live-backend-t483.onrender.com/ws?matchId=demo&since=0
```

The `since` parameter represents the last received
ball sequence number.

For a new client, the current sequence number can be
obtained from the match API to avoid replaying the
entire historical delivery collection.

### Supported Events

| Event | Description |
|---|---|
| connected | Connection established |
| ball | New or replayed delivery |
| commentary | Updated ball commentary |
| chat | New fan chat message |

### Reconnection and Replay

Ball events contain increasing sequence numbers.

When a client disconnects, it retains the last
received sequence number.

On reconnection, the client sends this sequence
number through the `since` query parameter.

The server retrieves missed deliveries from MongoDB
and sends them in sequence order before continuing
with live ball updates.

The client uses sequence numbers to prevent duplicate
deliveries.

## Database Models

| Model | Purpose |
|---|---|
| User | Authentication and user roles |
| Match | Current match state |
| Ball | Persistent delivery history |
| Prediction | Fan predictions and earned points |
| ChatMessage | Persistent fan conversations |

MongoDB transactions are used to maintain consistency
between match state, delivery records and prediction
settlement.

## Security

- Password hashing using bcrypt.
- JWT authentication.
- Role-based access control.
- Protected administrator routes.
- Chat rate limiting and moderation.
- Input validation.
- Environment-based secret management.
- Database indexing.
- Duplicate prediction prevention.
- HTTPS and secure WebSocket communication in production.

Actual credentials, JWT secrets and API keys must
never be committed to GitHub.

## Testing

Start the local backend before running integration tests.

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

### Local Testing Results

| Test | Result |
|---|---|
| 50 concurrent WebSocket clients | Passed |
| WebSocket event ordering | Passed |
| Single-client WebSocket latency | Passed |
| Real-time chat broadcasting | Passed |
| Asynchronous commentary delivery | Passed |
| Frontend production build | Passed |

### Local Performance Measurements

| Metric | Observed Result |
|---|---|
| Concurrent WebSocket clients | 50 |
| Messages received during concurrency test | 250 |
| Sequence errors | 0 |
| Average single-client delivery latency | 123.20 ms |
| Maximum single-client delivery latency | 125 ms |

These measurements were obtained during local
development and are not production performance
guarantees.

### Production Functional Testing

| Feature | Result |
|---|---|
| Backend health check | Passed |
| Live scoreboard | Passed |
| Automatic score updates | Passed |
| User registration and login | Manually verified |
| Fan predictions | Manually verified |
| Leaderboard | Manually verified |
| Real-time cross-window chat | Passed |
| Abusive message rejection | Passed |
| AI match assistant | Manually verified |
| Administrator login | Passed |
| Manual ball simulation | Passed |
| Mobile responsiveness | Manually checked |

Production testing is based on manual functional checks.

Production concurrency, reconnect replay under load,
rate limiting, administrator access restrictions and
active Gemini provider usage require further verification.

## Deployment

Krikbuzz Live uses separate frontend and backend
deployments.

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API |
| Source Code | GitHub |

### Backend Deployment

The backend is deployed on Render using a Node.js
web service with WebSocket support.

Backend environment variables are configured through
the hosting platform rather than committed to GitHub.

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Backend URL:

https://krikbuzz-live-backend-t483.onrender.com

### Frontend Deployment

The React frontend is deployed on Vercel.

Configuration:

- Root directory: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

Production environment variables:

```env
VITE_API_URL=https://krikbuzz-live-backend-t483.onrender.com/api
VITE_WS_URL=wss://krikbuzz-live-backend-t483.onrender.com/ws
```

The frontend uses HTTPS for REST API communication
and secure WebSockets for real-time updates.

Vercel rewrite configuration supports client-side
routing and direct access to React application routes.

### Database Deployment

MongoDB Atlas provides persistent storage for:

- User accounts.
- Match state.
- Ball history.
- Fan predictions.
- Leaderboard data.
- Chat messages.

## Live Demo

Visit the deployed application:

https://krikbuzz-live-roan-nine.vercel.app

### How to Explore

1. Open the live application.
2. Watch the simulated match update automatically.
3. Register a fan account or log in.
4. Submit a prediction for the upcoming over.
5. Participate in real-time fan chat.
6. Ask the AI assistant match-related questions.
7. View prediction results on the leaderboard.

### Known Limitations

- The backend uses Render's free hosting tier, which
  may sleep during inactivity and require a cold start.
- Continuous availability through the evaluation period
  cannot be guaranteed on the free hosting tier.
- Match simulation pauses when the backend is inactive.
- Gemini API usage is subject to provider quotas.
- Fallback responses are available when AI is unavailable.
- The current architecture uses a single backend instance.
- Production-scale load testing remains to be completed.
- Chat rate limiting is maintained within the backend instance.
- Cricket matches are simulated rather than sourced
  from real-world cricket feeds.

## Future Enhancements

- Real cricket data integration.
- Player-level statistics.
- Multiple simultaneous matches.
- Redis-based distributed event broadcasting.
- Distributed rate limiting.
- Advanced prediction analytics.
- Additional automated integration tests.
- Production monitoring and observability.
- Horizontal backend scaling.
- Push notifications for important match events.


## AI Usage Log

AI tools were used during the development of Krikbuzz Live.

### Development Assistance

| AI Tool | Usage |
|---|---|
| ChatGPT | Understanding and planning the problem requirements |
| ChatGPT | System architecture and project structure guidance |
| ChatGPT | Generating and explaining frontend and backend code |
| ChatGPT | Debugging authentication, database and WebSocket issues |
| ChatGPT | Integration test generation and troubleshooting |
| ChatGPT | Deployment guidance for Render and Vercel |
| ChatGPT | README and architecture documentation assistance |

### Application AI Integration

| AI Provider | Feature |
|---|---|
| Google Gemini | Ball-by-ball commentary |
| Google Gemini | Match-specific question answering |
| Google Gemini | Fan chat moderation |

### Developer Involvement

The developer configured the development environment,
created and integrated project files, configured MongoDB,
tested application features, investigated errors and
deployed the application.

AI-generated code and recommendations were used as
development assistance.

### Validation and Limitations

- Application functionality was checked through local
  and production testing.
- AI responses are designed to use stored match information.
- Fallback responses are supported when Gemini is unavailable.
- Active Gemini usage in production requires further verification.
- API keys and other secrets are managed using environment variables.

## Author

**Naveen Kumar Reddy**

GitHub: https://github.com/Naveen-2201

## Disclaimer

Krikbuzz Live is a simulated cricket match experience
developed for educational and hackathon purposes.

It is not an official cricket scoring platform.
