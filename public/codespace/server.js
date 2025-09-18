// server.js
const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const { spawn } = require("child_process");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// serve static files (your index.html, codespace.html, style.css)
app.use(express.static(__dirname));

wss.on("connection", (ws) => {
  ws.send("Connected to local shell\n");

  ws.on("message", (msg) => {
    const command = msg.toString().trim();
    if (!command) return;
    // run command in bash
    const child = spawn("bash", ["-c", command], { cwd: process.cwd() });

    child.stdout.on("data", (data) => ws.send(data.toString()));
    child.stderr.on("data", (data) => ws.send(data.toString()));

    child.on("close", (code) => {
      ws.send(`\n[process exited with code ${code}]\n`);
    });
  });
});

server.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
