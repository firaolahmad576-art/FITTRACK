const host = document.querySelector("#messages");
const input = document.querySelector("[name=message]");

async function load() {
  try {
    const data = await FitTrackAPI.request("/ai/history");
    if (data.messages.length) {
      host.replaceChildren(...data.messages.map(message => makeMessage(message.role, message.content)));
    }
  } catch (error) {
    host.append(makeMessage("assistant", error.message));
  }
}

function makeMessage(role, text, warning) {
  const message = document.createElement("div");
  message.className = `chat-message ${role === "user" ? "user" : "assistant"}`;
  message.textContent = text;
  if (warning) {
    const note = document.createElement("small");
    note.className = "muted";
    note.textContent = warning;
    message.append(document.createElement("br"), note);
  }
  return message;
}

document.querySelector("#chat-form").addEventListener("submit", async event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  host.append(makeMessage("user", text));
  input.value = "";
  const loading = makeMessage("assistant", "Thinking...");
  host.append(loading);
  try {
    const result = await FitTrackAPI.request("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message: text })
    });
    loading.replaceWith(makeMessage("assistant", result.reply, result.warning));
  } catch (error) {
    loading.replaceWith(makeMessage("assistant", error.message));
  }
  host.scrollTop = host.scrollHeight;
});

document.querySelectorAll(".suggestions button").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.textContent;
    document.querySelector("#chat-form").requestSubmit();
  });
});

document.querySelector("#clear-chat").addEventListener("click", async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await FitTrackAPI.request("/ai/history", { method: "DELETE" });
    host.replaceChildren(makeMessage("assistant", "Conversation cleared. What would you like to review?"));
  } catch (error) {
    host.append(makeMessage("assistant", error.message));
  } finally {
    button.disabled = false;
  }
});

load();
