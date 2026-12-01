// APPLICATION (BACKEND) LAYER
// Receives HTTP requests from the browser, applies the rules,
// and asks the data layer (db.js) to save or load messages.

const express = require("express");
const cors = require("cors");
const path = require("node:path");
const { initDb, saveMessage, getAllMessages } = require("./db");

const PORT = 3000;
const app = express();

// CORS lets a page from a different origin (e.g. index.html opened as a file)
// call this server. Without it, the browser blocks the request.
app.use(cors());

// Turn JSON request bodies into a JavaScript object at req.body.
app.use(express.json());

// Log every incoming request so you can watch traffic in the terminal.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);
  next();
});

// Also serve the frontend, so http://localhost:3000 shows the page.
app.use(express.static(path.join(__dirname, "..", "frontend")));

// GET /messages -> return all messages as a JSON array.
app.get("/messages", (req, res) => {
  try {
    res.status(200).json(getAllMessages());
  } catch (err) {
    console.error("Failed to load messages:", err.message);
    res.status(500).json({ error: "Could not load messages." });
  }
});

// POST /messages -> save a new message. Expects JSON like { "content": "Hello" }.
app.post("/messages", (req, res) => {
  const content = req.body?.content;

  // 400 Bad Request: the client sent something we cannot save.
  if (typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({ error: 'Request must include a non-empty "content" field.' });
  }

  try {
    const saved = saveMessage(content.trim());
    // 201 Created: the new message was saved. Send it back so the client sees its id.
    res.status(201).json(saved);
  } catch (err) {
    console.error("Failed to save message:", err.message);
    res.status(500).json({ error: "Could not save message." });
  }
});

initDb();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
