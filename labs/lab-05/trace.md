# Lab 5: Message Wall Trace

## What DevTools showed

<!-- With DevTools open on the Network tab, post a message. Click the "messages" request
     (Type: fetch, Method: POST) and fill in what you see. -->

| What | Your observation |
| --- | --- |
| Request method | POST|
| Request URL | http://localhost:3000/messages|
| Status code | 201 Created|
| Request body (Payload tab: what the browser sent) | {"content":"okkkk"} |
| Response body (Response tab: what the server sent back) | {"id":5,"content":"okkkk","created_at":"2026-12-01 04:04:41"} |

## Code path for posting a message (traced by Claude)

Line numbers are for the files as committed in `message-wall/`.

1. **Browser: the user clicks Post.**
   `frontend/index.html` has a `<form id="messageForm">` with the `#messageInput` text box and a submit button.
   The click fires the form's `submit` event.

2. **Browser: the submit handler runs.**
   `frontend/app.js:44`: `form.addEventListener("submit", async (event) => { ... })`.
   It calls `event.preventDefault()` so the page does not reload, then reads the text from `input.value`.

3. **Browser → server: the request is sent.**
   `frontend/app.js:50-54`: `fetch(API_URL, { method: "POST", ... })`.
   - URL: `http://localhost:3000/messages` (`API_URL`, `frontend/app.js:5`)
   - Header: `Content-Type: application/json`
   - Body: `JSON.stringify({ content })` (`frontend/app.js:53`), e.g. `{"content":"Hello"}`

4. **Server: the request passes through middleware.**
   In `backend/server.js`, in order:
   - `:15` `cors()` adds headers that let the browser accept the reply.
   - `:18` `express.json()` turns the JSON body into `req.body`.
   - `:21` the logger prints a line like `POST /messages` in the terminal.

5. **Server: the route handles it.**
   `backend/server.js:40`: `app.post("/messages", ...)`.
   It checks that `content` is a non-empty string. If not, it replies **400** (`:45`) and stops.
   Otherwise it calls `saveMessage(content.trim())` (`:49`).

6. **Database: the SQL runs.**
   `backend/db.js:32`: `saveMessage(content)`.
   - `:34` runs `INSERT INTO messages (content) VALUES (?)`. SQLite fills in `id` and `created_at` itself.
   - `:37` runs `SELECT id, content, created_at FROM messages WHERE id = ?` to read the new row back.
   The row is written to the file `backend/messages.db` (`db.js:9`).

7. **Server → browser: the response.**
   `backend/server.js:51`: `res.status(201).json(saved)`.
   Status **201 Created**. Body: the saved row, e.g. `{"id":4,"content":"Hello","created_at":"2026-12-01 03:05:15"}`.

8. **Browser: the page updates.**
   `frontend/app.js:55`: the code checks `response.ok`. A 201 counts as OK.
   `:60` clears the input, and `:61` calls `loadMessages()`.
   `loadMessages()` (`:13`) sends a **second** request, `GET /messages` (`:15`).
   The server answers it at `server.js:30` using `getAllMessages()` (`db.js:42`, `SELECT ... ORDER BY id DESC`).
   Then `app.js` redraws every note in `#messageList`.

**What to check against DevTools:** you should see **two** new requests per post: a `POST` (201) and then a `GET` (200). That matches steps 3 and 8.
The POST's Payload should match step 3, and its Response should match step 7.
