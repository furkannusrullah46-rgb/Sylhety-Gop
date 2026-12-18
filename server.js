
const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

let waitingUser = null;
const partners = new Map();

function updateOnlineUsers() {
  io.emit("online-users", io.engine.clientsCount);
}

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  updateOnlineUsers();

  socket.on("find-partner", () => {
    if (partners.has(socket.id)) return;

    if (
      waitingUser &&
      waitingUser.connected &&
      waitingUser.id !== socket.id
    ) {
      const partner = waitingUser;
      waitingUser = null;

      partners.set(socket.id, partner.id);
      partners.set(partner.id, socket.id);

      socket.emit("matched");
      partner.emit("matched");
    } else {
      waitingUser = socket;
      socket.emit("searching");
    }
  });

  socket.on("chat-message", (message) => {
    const partnerId = partners.get(socket.id);

    if (!partnerId || typeof message !== "string") return;

    const cleanMessage = message.trim().slice(0, 1000);

    if (!cleanMessage) return;

    io.to(partnerId).emit("chat-message", cleanMessage);
  });

  socket.on("next-partner", () => {
    const partnerId = partners.get(socket.id);

    if (partnerId) {
      partners.delete(partnerId);
      partners.delete(socket.id);

      io.to(partnerId).emit("partner-left");
    }

    if (waitingUser?.id === socket.id) {
      waitingUser = null;
    }

    socket.emit("partner-left");
  });

  socket.on("report-user", (reason) => {
    const partnerId = partners.get(socket.id);

    if (!partnerId) return;

    const allowedReasons = [
      "Abusive behavior",
      "Harassment",
      "Inappropriate content",
      "Spam",
      "Other"
    ];

    if (!allowedReasons.includes(reason)) return;

    console.log("User report:", {
      reportedUser: partnerId,
      reason: reason,
      time: new Date().toISOString()
    });

    socket.emit("report-submitted");
  });

  socket.on("disconnect", () => {
    if (waitingUser?.id === socket.id) {
      waitingUser = null;
    }

    const partnerId = partners.get(socket.id);

    if (partnerId) {
      partners.delete(partnerId);
      partners.delete(socket.id);

      io.to(partnerId).emit("partner-left");
    }

    updateOnlineUsers();

    console.log("Disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 10000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("Sylhety Gop running on port " + PORT);
});
