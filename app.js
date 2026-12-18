
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");

let isSearching = false;

startBtn.addEventListener("click", () => {
  isSearching = true;
  startBtn.disabled = true;
  nextBtn.disabled = false;

  statusText.textContent =
    "একজন নতুন বন্ধুকে খোঁজা হচ্ছে...";

  messages.innerHTML =
    '<p class="empty">অন্য একজন ব্যবহারকারীর জন্য অপেক্ষা করুন।</p>';
});

nextBtn.addEventListener("click", () => {
  statusText.textContent =
    "নতুন বন্ধুকে খোঁজা হচ্ছে...";

  messages.innerHTML =
    '<p class="empty">নতুন বন্ধুর জন্য অপেক্ষা করুন।</p>';
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  if (!isSearching) {
    statusText.textContent =
      "প্রথমে Start Chat চাপুন।";
    return;
  }

  const messageElement = document.createElement("p");
  messageElement.textContent = message;
  messageElement.style.padding = "10px";
  messageElement.style.margin = "8px 0";
  messageElement.style.background = "#2563eb";
  messageElement.style.borderRadius = "8px";

  messages.appendChild(messageElement);

  messageInput.value = "";
  messages.scrollTop = messages.scrollHeight;
});

