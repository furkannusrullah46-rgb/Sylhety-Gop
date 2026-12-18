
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

function showMessage(text) {
  messages.innerHTML = "";

  const p = document.createElement("p");
  p.className = "empty";
  p.textContent = text;

  messages.appendChild(p);
}

function addChatMessage(text, own = false) {
  const p = document.createElement("p");

  p.textContent = text;
  p.style.padding = "10px";
  p.style.margin = "8px 0";
  p.style.background = own ? "#2563eb" : "#475569";
  p.style.borderRadius = "8px";

  messages.appendChild(p);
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

startBtn.addEventListener("click", () => {
  if (isMatched || isSearching) return;

  startBtn.disabled = true;
  nextBtn.disabled = false;

  isSearching = true;

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";
  showMessage("একজন নতুন বন্ধুর জন্য অপেক্ষা করুন...");

  socket.emit("find-partner");
});

nextBtn.addEventListener("click", () => {
  isMatched = false;
  isSearching = true;

  reportBtn.disabled = true;
  disconnectBtn.disabled = true;
  nextBtn.disabled = false;

  messageInput.value = "";

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";
  showMessage("নতুন বন্ধুর জন্য অপেক্ষা করুন...");

  socket.emit("next-partner");
  socket.emit("find-partner");
});

disconnectBtn.addEventListener("click", () => {
  socket.emit("next-partner");

  resetChat();

  statusText.textContent = "আপনি চ্যাট থেকে বের হয়েছেন।";
  showMessage("চ্যাট শেষ হয়েছে। আবার শুরু করতে Start Chat চাপুন।");
});

reportBtn.addEventListener("click", () => {
  if (!isMatched) return;

  const choice = prompt(
    "Report reason:\n" +
    "1. Abusive behavior\n" +
    "2. Harassment\n" +
    "3. Inappropriate content\n" +
    "4. Spam\n" +
    "5. Other\n\n" +
    "Enter 1-5:"
  );

  const reasons = {
    "1": "Abusive behavior",
    "2": "Harassment",
    "3": "Inappropriate content",
    "4": "Spam",
    "5": "Other"
  };

  if (!reasons[choice]) return;

  socket.emit("report-user", reasons[choice]);
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  if (!isMatched) {
    statusText.textContent = "আগে একজন বন্ধুর সঙ্গে যুক্ত হন।";
    return;
  }

  socket.emit("chat-message", message);

  addChatMessage(message, true);

  messageInput.value = "";
});

socket.on("searching", () => {
  isSearching = true;
  isMatched = false;

  startBtn.disabled = true;
  nextBtn.disabled = false;

  statusText.textContent = "একজন বন্ধুর জন্য অপেক্ষা করুন...";
});

socket.on("matched", () => {
  isMatched = true;
  isSearching = false;

  startBtn.disabled = true;
  nextBtn.disabled = false;
  reportBtn.disabled = false;
  disconnectBtn.disabled = false;

  statusText.textContent = "বন্ধু পাওয়া গেছে! এখন কথা বলুন।";

  showMessage("চ্যাট শুরু হয়েছে ❤️");
});

socket.on("partner-left", () => {
  resetChat();

  statusText.textContent = "অন্য ব্যবহারকারী চলে গেছেন।";
  showMessage("বন্ধু চলে গেছেন। আবার Start Chat চাপুন।");
});

socket.on("chat-message", (message) => {
  addChatMessage(message);
});

socket.on("report-submitted", () => {
  alert("আপনার রিপোর্ট জমা হয়েছে। ধন্যবাদ!");
});

socket.on("online-users", (count) => {
  if (onlineUsers) {
    onlineUsers.textContent = count;
  }
});

socket.on("connect", () => {
  statusText.textContent = "সার্ভারের সঙ্গে সংযুক্ত হয়েছে।";
});

socket.on("connect_error", () => {
  statusText.textContent = "সার্ভারের সঙ্গে সংযোগ হচ্ছে না।";
});
