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
I used enums because several parts of the API require a predefined set of possible values. Examples include the game session's status, the current game plane, and the reason for pausing. This makes the code more structured and readable while helping ensure that only valid predefined values are used.



### 3.3 VialTimeEngine

The `VialTimeEngine` was implemented to handle the calculation of elapsed time.

The engine uses `Stopwatch.GetTimestamp()` to measure elapsed time. This approach allows the API to calculate time based on actual elapsed duration instead of relying on the frequency of client requests.

The engine updates the session according to its current plane:

- In RealWorld, remaining time decreases.
- In TheVoid, elapsed time increases.
- When RealWorld time reaches zero, the session enters GameOver.

The engine also applies the session's `TimeMultiplier` to elapsed time.

### Implementation Decisions

For time calculations, I chose to use `Stopwatch` from `System.Diagnostics` because it provides a more precise way of measuring elapsed time. The system clock can be changed manually or automatically, which could potentially allow players to manipulate the game's time mechanics. `Stopwatch` is not affected by these changes, making it a more reliable solution.

The API calculates the elapsed time when the client sends a request, rather than relying on a continuous countdown. This allows the API to maintain accurate time calculations independently of how frequently the client requests updates.

The time mechanics were designed around the requirements of the game. In the RealWorld plane, the API needed to provide a countdown representing the player's remaining time. In TheVoid plane, the API needed to track the time spent there, which is later credited back to the player's remaining time when returning to the RealWorld.

These mechanics were implemented within the same `VialTimeEngine`, using different logic depending on the player's current plane.

The `TimeMultiplier` property was added to make the API more flexible and easier to extend with future game mechanics. It allows the time progression to be adjusted without changing the core time calculation logic. This was intended to simplify the implementation of future buffs, debuffs and enemy effects that could influence the player's time.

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

I created a separate `GameSessionService` to improve the structure and separation of responsibilities within the API. The service is responsible for managing the game session and its related functionality, such as creating, pausing, resuming, switching planes and ending a session.

By keeping this logic separate from the `SessionController`, the code becomes easier to read, maintain and extend.

I registered `GameSessionService` as a Singleton because the API is designed to manage one active game session at a time. This ensures that the same service instance is used across HTTP requests, allowing the API to maintain and manage the current session state throughout the game's lifetime.

I used `lock` to ensure thread safety when accessing and modifying the game session. Since the API may receive multiple HTTP requests at the same time, the lock ensures that only one operation can modify or access the protected session state at a time. This helps prevent conflicting operations and keeps the session state consistent.

The `CreateSession` method checks whether an active game session already exists before creating a new one. A new session cannot be created while the current session is running or paused. This ensures that the API only manages one active game session at a time, while still allowing the player to start a new session after the previous one has ended.

The time accumulated in TheVoid is credited to the player's remaining time when switching back to the RealWorld. I chose this approach to keep the time management simpler and easier to track, as the accumulated time is handled as a single value rather than being credited continuously.

This also avoids the need for separate API requests to credit small amounts of time. After the accumulated time is credited, the Void timer is reset to prevent the same time from being credited more than once.

The pause and resume functionality was designed to distinguish between manual pauses and pauses caused by the game window losing focus. The API requires the resume request to match the original pause reason. This prevents a manually paused session from being resumed automatically when the game window regains focus.

This approach ensures that the pause state is handled consistently and according to the reason the session was paused.

The `EndSession` method is responsible for ending the active game session when the player returns to the main menu. However, the method preserves the `GameOver` status if the session has already reached that state.

This is important because `GameOver` and `Ended` represent two different reasons for a session to terminate. Preserving the original status allows the application to distinguish between the player running out of time and the player choosing to end the session.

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

The main responsibility of the `SessionController` is to handle communication between the frontend and the backend logic. It receives HTTP requests from the frontend, calls the appropriate methods in `GameSessionService`, and returns HTTP responses to the client.

By keeping the controller focused on handling requests and responses, the game session logic remains separated from the HTTP communication layer.

I used different HTTP methods for the API endpoints, following common REST API conventions. The methods are chosen based on the operation being performed, such as retrieving, creating, or ending a game session. This makes the API more structured and intuitive for developers, as the HTTP methods help communicate the purpose of each endpoint.


## 4. DTOs and Data Exchange

DTOs (Data Transfer Objects) were implemented to define the data exchanged between the API and its clients.

The backend includes request DTOs for operations such as pausing, resuming, and switching planes. `SessionResponse` is used to return the current game session state.

`ApiErrorResponse` was introduced to provide a consistent structure for API error responses.

### My Understanding of DTOs

I introduced DTOs (Data Transfer Objects) to control the data exchanged between the frontend and backend. By defining separate objects for requests and responses, I can specify exactly which properties are sent and received.

This also helps protect the internal `GameSession` model from being exposed directly to the frontend. It provides a clearer structure for data exchange and makes the API easier to maintain, as internal models can be changed without necessarily affecting the API's external data format.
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

I chose to use a shared `ApiErrorResponse` DTO instead of creating separate response classes for each error type. This provides a consistent structure for error responses, containing a success indicator and a descriptive message.

Combined with standard HTTP status codes, this allows the frontend to identify the type of error and understand what went wrong without requiring multiple response formats.

I decided to keep the error handling relatively simple, as a more complex error handling system was not necessary for the scope of this project.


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

I used the `VialTimerAPI.http` file with the REST Client extension in Visual Studio Code to test the API during development. At this stage, the frontend was not yet functional, so this allowed me to send HTTP requests directly to the API and verify its behaviour independently.

All API testing was performed manually using the REST Client extension in Visual Studio Code. HTTP requests were defined and executed directly from the `VialTimerAPI.http` file.

After sending each request, I inspected the HTTP status codes and response bodies to verify that the API behaved as expected. This allowed me to test individual endpoints and game session functionality without relying on the frontend.

Testing was performed to verify that the API followed the rules and behaviour defined for the game session functionality. This included testing both valid and invalid requests.

Valid requests were used to verify that operations such as creating, pausing, resuming and switching planes worked as expected. Invalid requests were used to ensure that the API rejected operations that violated the defined rules, such as creating multiple active sessions or attempting to switch planes after reaching `GameOver`.

This helped verify that the API handled both normal operations and unexpected requests correctly.
### Challenges and Solutions

The manual testing confirmed that the implemented API endpoints behaved as expected during the tests. Both valid and invalid requests were tested to verify that the session rules and error handling worked as intended.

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
