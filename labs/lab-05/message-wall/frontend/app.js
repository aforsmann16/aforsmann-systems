// PRESENTATION (FRONTEND) LAYER
// This code runs in the browser. It never touches the database directly;
// it only sends HTTP requests to the backend and shows what comes back.

const API_URL = "http://localhost:3000/messages";

const form = document.getElementById("messageForm");
const input = document.getElementById("messageInput");
const list = document.getElementById("messageList");
const statusText = document.getElementById("status");

// GET /messages and draw them on the page.
async function loadMessages() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Server replied ${response.status}`);
    const messages = await response.json();

    list.innerHTML = "";
    if (messages.length === 0) {
      list.innerHTML = '<p class="empty">No messages yet. Be the first!</p>';
      return;
    }
    for (const msg of messages) {
      const note = document.createElement("div");
      note.className = "note";

      const text = document.createElement("p");
      text.textContent = msg.content; // textContent (not innerHTML) so typed HTML can't run

      const time = document.createElement("small");
      time.textContent = msg.created_at;

      note.append(text, time);
      list.append(note);
    }
  } catch (err) {
    console.error(err);
    statusText.textContent = "Could not reach the server. Is it running?";
  }
}

// When the form is submitted, POST the message, then reload the list.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  const content = input.value;
  statusText.textContent = "";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      statusText.textContent = body.error || `Server replied ${response.status}`;
      return;
    }
    input.value = "";
    await loadMessages();
  } catch (err) {
    console.error(err);
    statusText.textContent = "Could not reach the server. Is it running?";
  }
});

// Load messages as soon as the page opens.
loadMessages();
