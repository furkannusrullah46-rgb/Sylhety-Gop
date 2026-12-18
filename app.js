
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

function showMessage(text) {
  messages.innerHTML = "";

  const p = document.createElement("p");
  p.className = "empty";
  p.textContent = text;

  messages.appendChild(p);
}

function addChatMessage(text, own = false) {
  const row = document.createElement("div");
  row.className = own ? "message-row own" : "message-row";

  const bubble = document.createElement("div");
  bubble.className = own
    ? "message-bubble own-bubble"
    : "message-bubble";

  bubble.textContent = text;

  row.appendChild(bubble);
  messages.appendChild(row);

  messages.scrollTop = messages.scrollHeight;
}

function resetChat() {
  isMatched = false;
  isSearching = false;

  startBtn.disabled = false;
  nextBtn.disabled = true;
  reportBtn.disabled = true;
  disconnectBtn.disabled = true;

  messageInput.value = "";
}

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
  waitingForNext = false;

  socket.emit("next-partner");

  resetChat();

  statusText.textContent = "আপনি চ্যাট থেকে বের হয়েছেন।";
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

// Send Message
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  if (!isMatched) {
    alert("আগে একজন বন্ধুর সঙ্গে কানেক্ট হন।");
    return;
  }

  socket.emit("chat-message", message);

  addChatMessage(message, true);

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

// Partner Left
socket.on("partner-left", () => {
  if (waitingForNext) {
    waitingForNext = false;
    startSearching();
    return;
  }

  resetChat();

  statusText.textContent = "অন্য ব্যবহারকারী চলে গেছেন।";

  showMessage("বন্ধু চলে গেছেন। আবার Start Chat চাপুন।");
});

// Receive Message
socket.on("chat-message", (message) => {
  addChatMessage(message, false);
});

// Report Submitted
socket.on("report-submitted", () => {
  alert("আপনার রিপোর্ট গ্রহণ করা হয়েছে। ধন্যবাদ!");
});

// Online Users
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
