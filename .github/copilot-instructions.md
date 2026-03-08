# EventHub Codebase Guide for AI Agents

## Project Overview
EventHub is a full-stack web application for managing university events. It follows a **3-tier MVC architecture** with clear separation between frontend (PL), business logic (BLL), and data access (DAL).

**Tech Stack:** Node.js + Express, MySQL 8+, Sequelize ORM, JWT auth, Vanilla JS frontend

---

## Architecture Patterns

### 3-Tier Layering (Critical)
The codebase enforces strict separation:
- **DAL/** (`*DAL.js`): Raw SQL queries via mysql2/promise. Returns db results with no validation.
  - `userDAL.js` - User CRUD operations
  - `eventDAL.js` - Event CRUD operations  
  - `registrationDAL.js` - Event participant join/leave
  - `db.js` - MySQL connection pool (hardcoded localhost, user:root, pass:password)

- **BLL/** (`*BLL.js`, `routes/`): Business logic & route handlers. Validates input, enforces constraints.
  - **Never bypass DAL** - Always call DAL functions, don't execute SQL directly from BLL
  - Route handlers delegate to BLL functions: `try { result = await bllFunction() } catch { error handling }`
  - Example: `eventBLL.create()` validates required fields before calling `eventDAL.create()`

- **PL/** (`scripts/`, `styles/`, `views/`): Vanilla JS + HTML/CSS. Handles UI state and API calls.
  - Uses `apiFetch()` helper (in `main.js`) which auto-attaches JWT Bearer token from localStorage
  - Stores user session in localStorage as `{user, token}`

### Authentication Flow
1. User submits login form → `login.js` calls `POST /api/auth/login`
2. `authRoutes.js` → `userBLL.login()` validates credentials & generates JWT
3. JWT stored in localStorage, appended to future requests via `apiFetch()`
4. Protected routes use `protect` middleware: verifies token, decodes userId, fetches user from DB
5. Logout clears localStorage and redirects to login

**Key files:** `authMiddleware.js` (jwt verify), `userBLL.js` (bcrypt hashing), `main.js` (token management)

### Event Registration Pattern
- Users join events via `POST /api/events/:id/join` (protected)
- **Duplicate join check**: `registrationDAL.exists()` prevents double-registration (UNIQUE constraint at DB level)
- Joined events retrieved via `GET /api/registrations/:userId` (returns full event records)
- No cascading cascade-delete implemented for event-user deletes

---

## Common Development Tasks

### Adding a New API Route
1. Create handler in corresponding BLL file (e.g., `eventBLL.js`)
2. Add route in `BLL/routes/eventRoutes.js` → Import BLL → `router.get/post(..., protect?, handler)`
3. Add route mount in `server.js`: `app.use("/api/events", eventRoutes)`
4. Test with Postman: use JWT token in `Authorization: Bearer {token}`

**Example:** To add event filtering by organizer:
```javascript
// eventBLL.js
async getByOrganizer(organizerId) {
    return await eventDAL.getByOrganizer(organizerId);
}

// eventRoutes.js (add this route)
router.get("/organizer/:id", protect, async (req, res) => {
    try {
        res.json(await eventBLL.getByOrganizer(req.params.id));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
```

### Frontend API Calls
- **Always use `apiFetch()`** (defined in `main.js`) - it handles CORS, auth header, and error handling
- `apiFetch("/events")` → calls `GET http://localhost:5000/api/events`
- Throws error if status not ok; resolve if json response received
- **Store auth in localStorage:** `Store.set("token", token)` and `Store.set("user", userObj)`

**Example:** Fetch user's joined events:
```javascript
// In any .html script
const joined = await apiFetch(`/registrations/${userId}`);
console.log(joined); // Array of event objects
```

### Running the Project
- **Dev mode:** `npm run dev` (uses nodemon, auto-restarts on file changes)
- **Start:** `npm start`
- MySQL must be running locally with eventhub database (auto-created by SQL script)
- Frontend served at `http://localhost:5000/` or static files via Express

---

## Database Schema
3 tables with relationships:
- `users` (id, name, email, password_hash, role: student|organizer|admin)
- `events` (id, title, category, date, location, capacity, organizerId FK)
- `event_participants` (id, event_id FK, user_id FK, UNIQUE(event_id, user_id), joined_at)

**Populate DB:** Run `database/eventhub.sql` - includes 3 test users and 3 seed events

---

## Conventions & Gotchas

### Error Handling Pattern
- **BLL throws Error objects** with descriptive messages
- **Routes catch and respond:** `catch (err) { res.status(400).json({ message: err.message }) }`
- **Frontend calls error on rejection:** `catch (err) { alert(err.message) }`
- Always provide `.message` field in error responses

### JWT Configuration
- Secret stored as `process.env.JWT_SECRET` (fallback: "supersecret")
- Token expires in 1 hour: `{ expiresIn: "1h" }`
- Not validated for role - only presence + validity

### Local Storage Key Names
- `"token"` - JWT string
- `"user"` - JSON object `{id, name, email, role}`
- Clear both on logout: `Store.del("token")` and `Store.del("user")`

### Frontend Page Navigation
- Authentication state checked globally in `main.js` DOMContentLoaded
- Links hidden/shown based on `isAuthed()` → queries localStorage token
- No role-based UI restriction (all authenticated users see all pages)

---

## File Locations by Feature

| Feature | Files |
|---------|-------|
| User auth (register/login) | `BLL/userBLL.js`, `BLL/routes/authRoutes.js`, `DAL/userDAL.js` |
| Events CRUD | `BLL/eventBLL.js`, `BLL/routes/eventRoutes.js`, `DAL/eventDAL.js` |
| Event registration | `BLL/registrationBLL.js`, `BLL/routes/registrationRoutes.js`, `DAL/registrationDAL.js` |
| JWT protection | `BLL/middleware/authMiddleware.js` |
| Frontend API logic | `PL/scripts/main.js` (helpers), `PL/scripts/{login,events,dashboard}.js` (pages) |
| DB connection | `DAL/db.js` |

---

## Debugging Tips
- **"Not authorized, token missing"** → Check JWT header format: `Authorization: Bearer {token}` (exact casing)
- **"MySQL connected successfully"** → Runs on server startup; check DAL/db.js credentials
- **Event join fails** → Check `registrationDAL.exists()` returns false (UNIQUE constraint prevents duplicate)
- **Frontend stuck on loading** → Check browser console for fetch errors; verify API_BASE URL in main.js points to running server
