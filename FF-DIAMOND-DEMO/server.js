const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.post("/api/demo-event", async (req, res) => {
  try {
    const { provider, email, uid, diamonds, status } = req.body;

    if (
      !["Gmail", "Facebook"].includes(provider) ||
      typeof email !== "string" ||
      email.length > 254 ||
      typeof uid !== "string" ||
      !/^\d{5,20}$/.test(uid) ||
      !["100", "500", "1000", "2000", "5000", "9999"]
        .includes(String(diamonds)) ||
      !["Authenticated", "Generation completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid demo event"
      });
    }

    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(503).json({
        success: false,
        message: "Telegram is not configured"
      });
    }

    const message =
      "💎 FREE FIRE DEMO ACTIVITY\n\n" +
      "Provider: " + provider + "\n" +
      "Demo Email: " + email + "\n" +
      "Player UID: " + uid + "\n" +
      "Diamonds: " + diamonds + "\n" +
      "Status: " + status + "\n" +
      "Password: NOT COLLECTED\n" +
      "Time: " + new Date().toISOString();

    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message })
      }
    );

    if (!response.ok) {
      throw new Error("Telegram notification failed");
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Notification failed"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("FF Demo running on port " + PORT);
});
