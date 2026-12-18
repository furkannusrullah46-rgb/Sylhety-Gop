
const socket = io();

const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const reportBtn = document.getElementById("reportBtn");
const onlineUsers = document.getElementById("onlineUsers");
let isMatched = false;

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

startBtn.addEventListener("click", () => {
  startBtn.disabled = true;
  nextBtn.disabled = false;
  isMatched = false;

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";
  showMessage("অপেক্ষা করুন...");
  socket.emit("find-partner");
});

nextBtn.addEventListener("click", () => {
  isMatched = false;
  messageInput.value = "";

  statusText.textContent = "নতুন বন্ধু খোঁজা হচ্ছে...";
  showMessage("নতুন বন্ধুর জন্য অপেক্ষা করুন...");

  socket.emit("next-partner");
  socket.emit("find-partner");
});

socket.on("searching", () => {
  statusText.textContent = "একজন বন্ধুর জন্য অপেক্ষা করুন...";
});

socket.on("matched", () => {reportBtn.disabled = false;
  isMatched = true;
  statusText.textContent = "বন্ধু পাওয়া গেছে! এখন কথা বলুন।";
  showMessage("চ্যাট শুরু হয়েছে ❤️");
});

socket.on("partner-left", () => {reportBtn.disabled = true;
  isMatched = false;
  statusText.textContent = "অন্য ব্যবহারকারী চলে গেছেন। Next চাপুন।";
  showMessage("বন্ধু চলে গেছেন।");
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

socket.on("chat-message", (message) => {
  addChatMessage(message);
});

socket.on("connect_error", () => {
  statusText.textContent = "সার্ভারের সঙ্গে সংযোগ হচ্ছে না।";
});
reportBtn.addEventListener("click", () => {
  const choice = prompt(
    "Report reason:\n1. Abusive behavior\n2. Harassment\n3. Inappropriate content\n4. Spam\n5. Other\n\nEnter 1-5:"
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

socket.on("report-submitted", () => {
  alert("আপনার রিপোর্ট জমা হয়েছে। ধন্যবাদ!");
});
socket.on("online-users", (count) => {
  onlineUsers.textContent = count;
});
