# VialTimerAPI – Backend Development

## 1. Introduction

This document describes the development process of the backend component of the CheckOut: Void Curse project.

The backend is developed as an ASP.NET Core Web API using C# and .NET 11. Its primary responsibility is to manage the game session and provide authoritative control over the game's time mechanics.

The API is designed to allow the frontend to interact with the game session through HTTP requests and JSON responses.

### My Responsibilities

My role in this project is backend development, im responsible for building a working API that handles the games time mechanics and session managment.

## 2. Technology Stack

The following technologies and tools are used in the backend development:

| Technology | Purpose |
|---|---|
| C# | Backend programming language |
| .NET 11 | Runtime and development platform |
| ASP.NET Core Web API | HTTP API implementation |
| REST / HTTP | Communication between API and client |
| JSON | Data exchange format |
| OpenAPI | API specification |
| Dependency Injection | Managing service dependencies |
| Stopwatch | Measuring elapsed time |
| Visual Studio Code | Development environment |
| Git | Version control |

[Add or adjust tools based on your own development environment and experience.]

## 3. Development Process

### 3.1 Initial Design

The backend development began by defining the responsibilities of the API and establishing the rules for the game's time mechanics.

The game contains two planes:

- **RealWorld:** A countdown timer representing the player's remaining health.
- **TheVoid:** A count-up timer that regenerates the player's health.

The API is responsible for maintaining the game state and calculating time progression.

### 3.1.1 Research and Technical Considerations 

After agreeing on the game's mechanics, I conducted research into how the backend could handle important game values and reduce the possibility of cheating.

One concern was that players could potentially manipulate client-side values using browser Developer Tools. By inspecting and modifying JavaScript, players could potentially alter values related to the game's mechanics if these were handled entirely by the frontend.

This research helped establish the importance of having the backend API act as the authoritative source for the game's time mechanics and session state. The frontend communicates with the API through HTTP requests, while the backend is responsible for maintaining and validating the game state.

### Design Considerations

During the design stage of the project, we agreed that developing the backend as an API was a more approachable solution than other alternatives, considering our existing experience and the limited time available for the project.

I was particularly interested in taking responsibility for the API, as it was an area where I felt I could contribute to the project while applying the backend technologies we are learning.

### 3.2 Models and Enums

The following models and enums were implemented:

- `GameSession`
- `GameStatus`
- `GamePlane`
- `PauseReason`

These represent the game session, its current state, the active plane, and the reason for a pause.

The enums help represent predefined states and values, reducing the use of arbitrary values throughout the application.

### My Implementation

I chose to represent the game session using a separate `GameSession` class, following common C# development practices. This allowed me to collect all information related to a game session in one place, making the code easier to read, understand and maintain. It also provides a clearer structure and separation of responsibilities within the API.



### 3.3 VialTimeEngine

The `VialTimeEngine` was implemented to handle the calculation of elapsed time.

The engine uses `Stopwatch.GetTimestamp()` to measure elapsed time. This approach allows the API to calculate time based on actual elapsed duration instead of relying on the frequency of client requests.

The engine updates the session according to its current plane:

- In RealWorld, remaining time decreases.
- In TheVoid, elapsed time increases.
- When RealWorld time reaches zero, the session enters GameOver.

The engine also applies the session's `TimeMultiplier` to elapsed time.

### Implementation Decisions

[Explain how the time engine works in your own words. Describe why elapsed-time calculation was chosen instead of decrementing a timer every second.]

### 3.4 GameSessionService

The `GameSessionService` is responsible for managing the lifecycle of a game session.

Its responsibilities include:

- Creating a new game session.
- Retrieving the active session.
- Pausing and resuming the session.
- Switching between RealWorld and TheVoid.
- Ending the session.
- Maintaining the rules for valid session transitions.

The service uses a lock to protect access to the active session.

When a player returns from TheVoid to RealWorld, the elapsed Void time is credited to the remaining RealWorld time. The Void counter is then reset.

### Implementation Decisions

[Describe how the service manages the session. Explain any challenges or design decisions you encountered.]

### 3.5 SessionController

The `SessionController` exposes the game session functionality through HTTP endpoints.

The controller receives HTTP requests, validates request data, calls the appropriate service methods, and returns HTTP responses.

The controller uses DTOs to define the data exchanged between the API and its clients.

### API Endpoints

| HTTP Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/session` | Create a new game session |
| GET | `/api/session` | Retrieve the current game session |
| DELETE | `/api/session` | End the current game session |
| POST | `/api/session/pause` | Pause the session |
| POST | `/api/session/resume` | Resume the session |
| POST | `/api/session/plane` | Switch between planes |

### Controller and Service Separation

[Describe why the controller delegates game logic to GameSessionService instead of implementing the logic directly.]

## 4. DTOs and Data Exchange

DTOs (Data Transfer Objects) were implemented to define the data exchanged between the API and its clients.

The backend includes request DTOs for operations such as pausing, resuming, and switching planes. `SessionResponse` is used to return the current game session state.

`ApiErrorResponse` was introduced to provide a consistent structure for API error responses.

### My Understanding of DTOs

[Explain what you learned about DTOs and why they are useful in an API.]

## 5. Error Handling and Validation

The API uses HTTP status codes to communicate the outcome of requests.

Examples include:

- `200 OK` – successful retrieval.
- `201 Created` – successful session creation.
- `204 No Content` – successful operation without a response body.
- `400 Bad Request` – invalid request data.
- `404 Not Found` – no session exists.
- `409 Conflict` – an operation conflicts with the current session state.

A standardized `ApiErrorResponse` DTO was introduced with the properties `Success` and `Message`.

This provides a consistent JSON structure for error responses.

### Implementation Decisions

[Explain why a standardized error response was chosen and how you tested it.]

## 6. Testing

The API was manually tested using HTTP requests through the project's `.http` file.

The tests included:

- Creating and retrieving a session.
- Pausing and resuming.
- Switching between planes.
- Verifying time progression.
- Testing GameOver behavior.
- Testing session creation after GameOver.
- Testing invalid request values.
- Verifying HTTP status codes.
- Verifying standardized error responses.

### Testing Results

[Describe what the tests confirmed.]

### Challenges and Solutions

[Describe any bugs, unexpected results, or challenges you encountered and how you resolved them.]

## 7. Frontend Integration

The backend exposes HTTP endpoints that allow a frontend application to interact with the game session.

The frontend can use these endpoints to:

- Start a game session.
- Retrieve the current game state.
- Pause and resume the game.
- Switch between planes.
- React to GameOver.

The API returns JSON responses that can be used to update the frontend's user interface.

### Integration Considerations

[Describe how you expect the frontend to communicate with the API. This section can be completed once the frontend integration approach is established.]

## 8. Reflection

### What I Learned

[Describe what you learned during the backend development process. Consider C#, ASP.NET Core, API design, DTOs, services, HTTP communication, error handling, and testing.]

### What I Would Improve

[Describe what you would improve or implement next if you had more time.]

## 9. Conclusion

[Summarize what you developed, the functionality provided by the backend, and how the API contributes to the overall CheckOut: Void Curse project.]
