
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 10000;

app.use(express.static(__dirname));

let waitingUser = null;
const partners = new Map();

// Website
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

// Online Users
function updateOnlineUsers() {
  io.emit("online-users", io.engine.clientsCount);
}

// Remove Chat Connection
function removePartner(socketId) {
  const partnerId = partners.get(socketId);

  if (partnerId) {
    partners.delete(partnerId);
    partners.delete(socketId);

    io.to(partnerId).emit("partner-left");
  }
}

// Find New Partner
function findPartner(socket) {
  if (partners.has(socket.id)) return;

  if (waitingUser === socket.id) return;

  if (waitingUser && !partners.has(waitingUser)) {
    const partnerId = waitingUser;
    waitingUser = null;

    partners.set(socket.id, partnerId);
    partners.set(partnerId, socket.id);

    io.to(socket.id).emit("matched");
    io.to(partnerId).emit("matched");

  } else {
    waitingUser = socket.id;
    socket.emit("searching");
  }
}

// Socket Connection
io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  updateOnlineUsers();

  // Find Partner
  socket.on("find-partner", () => {
    findPartner(socket);
  });

  // Next Partner
  socket.on("next-partner", () => {
    if (waitingUser === socket.id) {
      waitingUser = null;
    }

    removePartner(socket.id);

    socket.emit("partner-left");
  });

  // Chat Message
  socket.on("chat-message", (data) => {
    if (!data || typeof data.text !== "string") return;

    if (
      typeof data.messageId !== "string" ||
      data.messageId.length > 100
    ) return;

    const cleanMessage = data.text.trim();

    if (!cleanMessage || cleanMessage.length > 1000) return;

    const partnerId = partners.get(socket.id);

    if (!partnerId) return;

    io.to(partnerId).emit("chat-message", {
      messageId: data.messageId,
      text: cleanMessage
    });
  });

  // Typing Indicator
  socket.on("typing", (isTyping) => {
    const partnerId = partners.get(socket.id);

    if (!partnerId) return;

    io.to(partnerId).emit("partner-typing", Boolean(isTyping));
  });

  // Message Emoji Reaction
  socket.on("message-reaction", (data) => {
    const allowedEmojis = ["❤️", "😂", "😍", "😢", "🔥"];

    if (!data || !allowedEmojis.includes(data.emoji)) {
      return;
    }

    if (
      typeof data.messageId !== "string" ||
      data.messageId.length > 100
    ) {
      return;
    }

    const partnerId = partners.get(socket.id);

    if (!partnerId) return;

    const reactionData = {
      messageId: data.messageId,
      emoji: data.emoji
    };

    io.to(partnerId).emit("message-reaction", reactionData);
    socket.emit("message-reaction", reactionData);
  });

  // Report User
  socket.on("report-user", (reason) => {
    const allowedReasons = [
      "খারাপ ব্যবহার",
      "অশালীন মেসেজ",
      "হয়রানি",
      "স্প্যাম",
      "অন্যান্য"
    ];

    if (!allowedReasons.includes(reason)) return;

    const partnerId = partners.get(socket.id);

    if (!partnerId) return;

    console.log("User Reported:", {
      reporter: socket.id,
      reportedUser: partnerId,
      reason: reason
    });

    socket.emit("report-submitted");
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    if (waitingUser === socket.id) {
      waitingUser = null;
    }

    removePartner(socket.id);

    updateOnlineUsers();
  });

});

// Start Server
server.listen(PORT, "0.0.0.0", () => {
  console.log("Sylhety Gop server running on port " + PORT);
});
