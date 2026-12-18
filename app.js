
const socket = io();

const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const reportBtn = document.getElementById("reportBtn");
const disconnectBtn = document.getElementById("disconnectBtn");

const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const onlineUsers = document.getElementById("onlineUsers");

let isMatched = false;
let isSearching = false;
let waitingForNext = false;

const messageElements = new Map();

const reactionEmojis = ["❤️", "😂", "😍", "😢", "🔥"];

// Show information
function showMessage(text) {
  messages.innerHTML = "";
  messageElements.clear();

  const p = document.createElement("p");
  p.className = "empty";
  p.textContent = text;

  messages.appendChild(p);
}

// Create message
function addChatMessage(text, own = false, messageId = null) {
  const id = messageId || (
    Date.now().toString() +
    Math.random().toString(36).slice(2)
  );

  const row = document.createElement("div");
  row.className = own ? "message-row own" : "message-row";

  const container = document.createElement("div");
  container.className = "message-container";
  container.dataset.messageId = id;

  const bubble = document.createElement("div");
  bubble.className = own
    ? "message-bubble own-bubble"
    : "message-bubble";

  bubble.textContent = text;

  // Message time
  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  // Reaction display
  const reactionDisplay = document.createElement("div");
  reactionDisplay.className = "reaction-display";

  // Emoji picker
  const emojiBar = document.createElement("div");
  emojiBar.className = "emoji-picker";
  emojiBar.style.display = "none";

  reactionEmojis.forEach((emoji) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = emoji;
    button.className = "reaction-button";

    button.addEventListener("click", (event) => {
      event.stopPropagation();

      if (!isMatched) return;

      socket.emit("message-reaction", {
        messageId: id,
        emoji: emoji
      });

      emojiBar.style.display = "none";
    });

    emojiBar.appendChild(button);
  });

  bubble.addEventListener("click", () => {
    const isOpen = emojiBar.style.display === "flex";

    document.querySelectorAll(".emoji-picker").forEach((bar) => {
      bar.style.display = "none";
    });

    emojiBar.style.display = isOpen ? "none" : "flex";
  });

  container.appendChild(bubble);
  container.appendChild(time);
  container.appendChild(emojiBar);
  container.appendChild(reactionDisplay);

  row.appendChild(container);
  messages.appendChild(row);

  messageElements.set(id, reactionDisplay);

  messages.scrollTop = messages.scrollHeight;
}
  const id = messageId || (
    Date.now().toString() +
    Math.random().toString(36).slice(2)
  );

  const row = document.createElement("div");
  row.className = own ? "message-row own" : "message-row";

  const container = document.createElement("div");
  container.className = "message-container";
  container.dataset.messageId = id;

  const bubble = document.createElement("div");
  bubble.className = own
    ? "message-bubble own-bubble"
    : "message-bubble";

  bubble.textContent = text;

  // Reaction display
  const reactionDisplay = document.createElement("div");
  reactionDisplay.className = "reaction-display";

  // Emoji picker
  const emojiBar = document.createElement("div");
  emojiBar.className = "emoji-picker";
  emojiBar.style.display = "none";

  reactionEmojis.forEach((emoji) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = emoji;
    button.className = "reaction-button";

    button.addEventListener("click", (event) => {
      event.stopPropagation();

      if (!isMatched) return;

      socket.emit("message-reaction", {
        messageId: id,
        emoji: emoji
      });

      emojiBar.style.display = "none";
    });

    emojiBar.appendChild(button);
  });

  // Tap message to open emoji picker
  bubble.addEventListener("click", () => {
    const isOpen = emojiBar.style.display === "flex";

    document.querySelectorAll(".emoji-picker").forEach((bar) => {
      bar.style.display = "none";
    });

    emojiBar.style.display = isOpen ? "none" : "flex";
  });

  container.appendChild(bubble);
  container.appendChild(emojiBar);
  container.appendChild(reactionDisplay);

  row.appendChild(container);
  messages.appendChild(row);

  messageElements.set(id, reactionDisplay);

  messages.scrollTop = messages.scrollHeight;
}

// Apply reaction
function applyReaction(data) {
  if (!data || !data.messageId || !data.emoji) return;

  const reactionDisplay = messageElements.get(data.messageId);

  if (!reactionDisplay) return;

  reactionDisplay.textContent = data.emoji;
  reactionDisplay.style.display = "inline-block";
}

// Reset chat
function resetChat() {
  isMatched = false;
  isSearching = false;
  waitingForNext = false;

  startBtn.disabled = false;
  nextBtn.disabled = true;
  reportBtn.disabled = true;
  disconnectBtn.disabled = true;

  messageInput.value = "";
}

// Search for partner
function startSearching() {
  isMatched = false;
  isSearching = true;

  startBtn.disabled = true;
  nextBtn.disabled = false;
  reportBtn.disabled = true;
  disconnectBtn.disabled = true;

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";

  showMessage("একজন নতুন বন্ধুর জন্য অপেক্ষা করুন...");

  socket.emit("find-partner");
}

// Start Chat
startBtn.addEventListener("click", () => {
  if (isMatched || isSearching) return;

  startSearching();
});

// Next Chat
nextBtn.addEventListener("click", () => {
  if (!isMatched) return;

  waitingForNext = true;
  isMatched = false;
  isSearching = true;

  nextBtn.disabled = true;
  reportBtn.disabled = true;
  disconnectBtn.disabled = true;

  messageInput.value = "";

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";

  showMessage("নতুন বন্ধুর জন্য অপেক্ষা করুন...");

  socket.emit("next-partner");
});

// Disconnect
disconnectBtn.addEventListener("click", () => {
  if (!isMatched && !isSearching) return;

  socket.emit("next-partner");

  resetChat();

  statusText.textContent = "আপনি চ্যাট থেকে বের হয়েছেন.";

  showMessage("চ্যাট শেষ হয়েছে। আবার শুরু করতে Start Chat চাপুন।");
});

// Report
reportBtn.addEventListener("click", () => {
  if (!isMatched) return;

  const choice = prompt(
    "রিপোর্ট করার কারণ লিখুন:\n" +
    "1. খারাপ ব্যবহার\n" +
    "2. অশালীন মেসেজ\n" +
    "3. হয়রানি\n" +
    "4. স্প্যাম\n" +
    "5. অন্যান্য"
  );

  if (!choice) return;

  const reasons = {
    "1": "খারাপ ব্যবহার",
    "2": "অশালীন মেসেজ",
    "3": "হয়রানি",
    "4": "স্প্যাম",
    "5": "অন্যান্য"
  };

  const reason = reasons[choice.trim()];

  if (!reason) {
    alert("সঠিক নম্বর নির্বাচন করুন।");
    return;
  }

  socket.emit("report-user", reason);
});

// Send message
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  if (!isMatched) {
    alert("আগে একজন বন্ধুর সঙ্গে কানেক্ট হন।");
    return;
  }

  const messageId =
    Date.now().toString() +
    Math.random().toString(36).slice(2);

  socket.emit("chat-message", {
    messageId: messageId,
    text: message
  });

  addChatMessage(message, true, messageId);

  messageInput.value = "";
});

// Searching
socket.on("searching", () => {
  isSearching = true;

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";
});

// Matched
socket.on("matched", () => {
  waitingForNext = false;
  isMatched = true;
  isSearching = false;

  startBtn.disabled = true;
  nextBtn.disabled = false;
  reportBtn.disabled = false;
  disconnectBtn.disabled = false;

  statusText.textContent = "একজন নতুন বন্ধু যুক্ত হয়েছেন!";

  showMessage("চ্যাট শুরু হয়েছে। বন্ধুকে হ্যালো বলুন!");
});

// Partner left
socket.on("partner-left", () => {
  if (waitingForNext) {
    waitingForNext = false;
    startSearching();
    return;
  }

  if (!isMatched && !isSearching) return;

  resetChat();

  statusText.textContent = "অন্য ব্যবহারকারী চলে গেছেন।";

  showMessage("বন্ধু চলে গেছেন। আবার Start Chat চাপুন।");
});

// Receive message
socket.on("chat-message", (data) => {
  if (!data || typeof data.text !== "string") return;

  addChatMessage(data.text, false, data.messageId);
});

// Receive reaction
socket.on("message-reaction", (data) => {
  applyReaction(data);
});

// Report submitted
socket.on("report-submitted", () => {
  alert("আপনার রিপোর্ট গ্রহণ করা হয়েছে। ধন্যবাদ!");
});

// Online users
socket.on("online-users", (count) => {
  if (onlineUsers) {
    onlineUsers.textContent = count;
  }
});

// Connection
socket.on("connect", () => {
  console.log("Connected to Sylhety Gop server");
});

socket.on("connect_error", () => {
  statusText.textContent = "সার্ভারের সঙ্গে সংযোগ হচ্ছে না।";
});
