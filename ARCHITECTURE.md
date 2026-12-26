
# Krikbuzz Live — System Architecture

## 1. Overview

Krikbuzz Live is a real-time cricket match centre built
using the MERN stack, WebSockets and Google Gemini AI
integration.

The system provides simulated cricket matches, live score
updates, commentary, fan predictions, leaderboards,
moderated chat and match-specific AI assistance.

The application separates the frontend, backend, database
and AI integration into independent components.

## 2. Architecture Diagram

```mermaid
flowchart TD
    U[Cricket Fans and Administrators]
    U --> F[React Frontend - Vercel]

    F <-->|HTTPS REST API| B[Express Backend - Render]
    F <-->|Secure WebSocket| W[WebSocket Hub]

    B --> A[Authentication Middleware]
    B --> P[Prediction Service]
    B --> C[Chat Service]
    B --> Q[AI Match Assistant]

    S[Ball Simulator] --> M[Match Service]
    M --> D[(MongoDB Atlas)]
    M --> W
    M --> P
    M --> CQ[AI Commentary Queue]

    A --> D
    P --> D
    C --> D
    C --> W
    C --> AI[Gemini API]
    Q --> D
    Q --> AI
    CQ --> AI
    CQ --> D
    CQ --> W
```

## 3. Technology Choices

| Component | Technology | Reason |
|---|---|---|
| Frontend | React and Vite | Component-based UI and fast development |
| Backend | Node.js and Express | Lightweight API and asynchronous processing |
| Database | MongoDB Atlas | Persistent document storage and transactions |
| Real-time | WebSocket using ws | Low-overhead bidirectional communication |
| Authentication | JWT and bcrypt | Token-based access and secure password hashing |
| AI | Google Gemini | Commentary, question answering and moderation |
| Frontend hosting | Vercel | Static frontend deployment and HTTPS |
| Backend hosting | Render | Node.js service and WebSocket support |

## 4. Backend Architecture

The backend is organized into independent modules:

- config: Database connection configuration.
- middleware: Authentication, authorization and rate limiting.
- models: MongoDB schemas.
- routes: REST API endpoints.
- services: Business logic, simulation, AI and WebSockets.
- scripts: Administrator creation and integration testing.
- server.js: Application initialization.

Express handles HTTP requests, while the WebSocket hub
maintains persistent client connections.

## 5. Frontend Architecture

The React frontend contains:

- components: Reusable user interface components.
- pages: Home, login, signup, leaderboard and admin pages.
- context: Shared authentication state.
- hooks: WebSocket connection and reconnection logic.
- services: REST API communication.
- styles: Responsive application styling.

The initial match state is retrieved through REST APIs.
Subsequent ball events are received through WebSockets.

React state updates the scoreboard, commentary and match
statistics without requiring a page refresh.

## 6. Match Simulation

The default simulated match uses the match ID `demo`.

The simulator generates deliveries at a configured
three-second interval while the backend is active.

The ball generator produces weighted random outcomes:

- Dot balls.
- Singles, doubles and triples.
- Fours and sixes.
- Wickets.
- Wides and no-balls.

Wides and no-balls increase the score without increasing
the legal delivery count.

The match service calculates:

- Total runs.
- Total wickets.
- Legal deliveries.
- Overs.
- Run rate.
- Innings transitions.
- Second innings target.
- Match completion.

After a match completes, the simulator starts another
match while preserving the global sequence progression.

## 7. Ball Processing Flow

```mermaid
sequenceDiagram
    participant S as Simulator
    participant M as Match Service
    participant D as MongoDB
    participant W as WebSocket Hub
    participant F as Frontend
    participant A as AI Queue

    S->>M: Generate next delivery
    M->>D: Start transaction
    M->>D: Update match and save ball
    M->>D: Settle predictions if over completed
    D-->>M: Commit transaction
    M->>W: Broadcast ball
    W-->>F: Live score update
    M->>A: Process commentary asynchronously
    A->>D: Save commentary
    A->>W: Broadcast commentary
    W-->>F: Update commentary
```

Database transactions maintain consistency between
match state, delivery records and prediction settlement.

The ball is broadcast after the database transaction
completes.

AI commentary is processed separately so that AI
generation does not block the live scoreboard.

## 8. WebSocket Architecture

### Connection

Production WebSocket endpoint:

wss://krikbuzz-live-backend-t483.onrender.com/ws

Example connection:

```text
/ws?matchId=demo&since=100
```

The `since` parameter represents the last received
ball sequence number.

### Supported Events

| Event | Purpose |
|---|---|
| connected | Confirm connection establishment |
| ball | Broadcast new or replayed deliveries |
| commentary | Update commentary for a delivery |
| chat | Broadcast a new fan message |

### Sequence Ordering

Every delivery has an increasing sequence number.

The server and frontend use sequence numbers to
prevent duplicate ball delivery.

### Reconnection and Replay

When a client disconnects:

1. The frontend retains its last received sequence.
2. The frontend attempts automatic reconnection.
3. The client supplies the last sequence through `since`.
4. The server retrieves missed deliveries from MongoDB.
5. Historical deliveries are sent in sequence order.
6. Live deliveries generated during replay are buffered.
7. Buffered deliveries are sent before normal live updates resume.

This allows clients to recover missed ball events.

## 9. Database Design

MongoDB Atlas provides persistent storage.

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PREDICTION : submits
    USER ||--o{ CHAT_MESSAGE : sends
    MATCH ||--o{ BALL : contains
    MATCH ||--o{ PREDICTION : receives
    MATCH ||--o{ CHAT_MESSAGE : hosts

    USER {
        ObjectId id PK
        string name
        string email
        string password
        string role
    }

    MATCH {
        ObjectId id PK
        string matchId
        int matchNumber
        int innings
        int runs
        int wickets
        int legalBalls
        int seq
        int target
        string status
    }

    BALL {
        ObjectId id PK
        string matchId
        int matchNumber
        int innings
        int seq
        int over
        int ball
        int runs
        int extras
        boolean isWicket
        boolean isLegal
        string commentary
    }

    PREDICTION {
        ObjectId id PK
        ObjectId userId FK
        string matchId
        int matchNumber
        int innings
        int over
        string prediction
        int actualRuns
        int points
        string status
    }

    CHAT_MESSAGE {
        ObjectId id PK
        ObjectId userId FK
        string matchId
        string username
        string message
    }
```

The diagram represents logical relationships between
MongoDB documents rather than relational database
foreign-key enforcement.

### User Model

Stores user identity, hashed password and account role.

Roles:

- fan
- admin

### Match Model

Stores the current state of the simulated match,
including teams, innings, score, target and sequence.

### Ball Model

Stores persistent delivery history, scoring information,
delivery legality and commentary.

The combination of match number and innings identifies
the relevant historical match segment.

### Prediction Model

Stores fan predictions, target over, actual runs,
earned points and settlement status.

A compound unique index prevents multiple predictions
by the same user for the same match, innings and over.

### ChatMessage Model

Stores fan messages, usernames, match identifiers
and timestamps.

## 10. Prediction Architecture

Fans predict the total runs in an upcoming over.

Available prediction buckets:

- 0-5
- 6-10
- 11+

The prediction service identifies the available over
and validates the prediction window.

Predictions cannot be submitted for an over that has
already started.

When an over finishes, the service calculates its
total runs and settles pending predictions.

| Result | Points |
|---|---|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Non-adjacent bucket | 0 |

The leaderboard aggregates settled predictions and
ranks fans according to earned points.

Pending predictions for incomplete overs can be
cancelled when an innings ends.

## 11. Authentication and Authorization

Users register and authenticate through REST APIs.

Passwords are hashed using bcrypt before storage.

Successful authentication returns a JWT.

Protected requests include:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Authentication middleware verifies the token and
retrieves the corresponding user.

Administrator middleware verifies the user's role
before allowing access to administrative endpoints.

Public signup creates fan accounts rather than
administrator accounts.

## 12. Chat Architecture

The chat flow is:

1. Authenticate the fan.
2. Apply per-user rate limiting.
3. Validate the message.
4. Apply content moderation.
5. Persist an accepted message in MongoDB.
6. Broadcast the message through WebSocket.

The configured rate limit is five messages within
a ten-second window.

Rejected abusive messages are not broadcast.

The frontend retrieves recent chat history through
the REST API and receives new messages in real time.

## 13. AI Architecture

The application integrates Google Gemini for three
main capabilities.

### AI Commentary

The commentary service receives delivery information
and generates a short cricket commentary.

Commentary generation runs asynchronously.

Generated commentary is associated with the relevant
ball sequence and broadcast to connected clients.

### Ask the Match

The assistant retrieves available match context from
the database and uses it to answer cricket questions.

Supported topics include:

- Current score.
- Run rate.
- Boundaries.
- Remaining deliveries.
- Target.

The assistant is designed to avoid inventing
information that is absent from stored match data.

### AI Moderation

The moderation service evaluates fan messages before
they are persisted and broadcast.

### Fallback Strategy

When Gemini is unavailable, the application supports
fallback commentary, moderation and match answers.

This allows the core match experience to continue
without depending entirely on an external AI service.

Active Gemini usage in production requires separate
provider-level verification.

## 14. REST API Overview

| Method | Endpoint |
|---|---|
| GET | /api/health |
| POST | /api/auth/signup |
| POST | /api/auth/login |
| GET | /api/auth/me |
| GET | /api/matches |
| GET | /api/matches/:matchId/balls |
| GET | /api/predictions/window |
| POST | /api/predictions |
| GET | /api/leaderboard |
| GET | /api/chat/:matchId |
| POST | /api/chat |
| POST | /api/ai/ask |
| GET | /api/admin/check |
| POST | /api/admin/simulate |

Detailed endpoint usage is available in README.md.

## 15. Deployment Architecture

```mermaid
flowchart LR
    U[User Browser] <-->|HTTPS| V[Vercel Frontend]
    U <-->|HTTPS REST and WSS| R[Render Backend]
    R <-->|Database Connection| M[(MongoDB Atlas)]
    R <-->|AI API| G[Google Gemini]
    H[GitHub Repository] --> V
    H --> R
```

### Frontend

https://krikbuzz-live-roan-nine.vercel.app

### Backend

https://krikbuzz-live-backend-t483.onrender.com

### Health Endpoint

https://krikbuzz-live-backend-t483.onrender.com/api/health

Environment variables are managed through the hosting
platforms.

Actual credentials are not intended to be stored in
the source repository.

## 16. Performance Optimizations

- Persistent WebSocket connections for live events.
- Sequence-based replay instead of repeated full history downloads.
- Filtered ball history requests.
- MongoDB indexing for frequently queried fields.
- Asynchronous AI commentary processing.
- Limited recent chat and commentary rendering.
- Serialized match tasks within the backend instance.
- React state updates without full-page refreshes.

## 17. Technical Trade-offs

| Decision | Benefit | Limitation |
|---|---|---|
| WebSocket instead of polling | Fast real-time updates | Requires connection management |
| MongoDB document storage | Flexible schemas and persistent history | Historical data grows over time |
| MongoDB transactions | Consistent scoring and settlement | Additional database overhead |
| JWT authentication | Simple token-based authorization | Token revocation needs additional infrastructure |
| Single backend instance | Simpler simulation and event ordering | Limited horizontal scalability |
| In-memory rate limiting | Simple and efficient | Not shared across backend instances |
| Asynchronous AI | Avoids blocking score updates | Commentary may arrive later |
| AI fallback responses | Better resilience | Less natural responses during fallback |
| Free hosting | Low deployment cost | Cold starts and interrupted simulation |
| Simulated cricket | Repeatable demonstration | No real-world match data |

## 18. Testing and Validation

Local testing included:

- 50 concurrent WebSocket clients.
- Ball sequence ordering.
- Single-client latency measurements.
- Real-time chat broadcasting.
- Asynchronous commentary delivery.
- Frontend production build.

Production functional testing included:

- Authentication.
- Live scoreboard.
- Predictions and leaderboard.
- Cross-window chat.
- Abusive message rejection.
- AI assistant responses.
- Administrator login and manual simulation.
- Mobile responsiveness.

The final short production WebSocket test passed
with 50 concurrent clients, ordered delivery,
delivery latency within one second and missed-ball replay.

During initial production testing, multiple simulator
processes caused sequence gaps. The additional local
backend processes were stopped and the test was repeated
successfully.

Production rate limiting, administrator access restrictions
and active Gemini provider usage require further verification.

## 19. Known Limitations

- Render free-tier services may sleep during inactivity.
- Continuous availability until January 31 is not guaranteed.
- Simulation pauses when the backend is inactive.
- Gemini usage is subject to API quotas.
- The current backend is designed for a single simulator instance.
- Multiple simulator instances sharing the same database
  can affect live event consistency.
- Production testing covers a short integration test rather
  than sustained high-volume traffic.
- Player-level statistics and real-world cricket feeds
  are not implemented.

## 20. Future Scalability Improvements

For a larger production deployment:

- Introduce Redis Pub/Sub for distributed WebSocket events.
- Use a dedicated simulator worker.
- Implement distributed locking to prevent multiple simulators.
- Introduce Redis-based distributed rate limiting.
- Use a durable AI processing queue.
- Add production monitoring and alerting.
- Introduce historical data retention policies.
- Deploy on reliable always-on hosting.
- Perform sustained load and resilience testing.
- Integrate real-world cricket data.

## 21. Conclusion

Krikbuzz Live demonstrates real-time full-stack
development, persistent event storage, WebSocket replay,
transactional match processing, authentication,
fan engagement and AI integration.

The architecture prioritizes a functional hackathon
demonstration while identifying the improvements
required for larger-scale production deployment.
