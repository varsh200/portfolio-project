require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

/* ---------------- MIDDLEWARE ---------------- */
app.use(cors());
app.use(express.json());

/* ---------------- MONGODB CONNECTION ---------------- */
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000
})
.then(() => console.log("MongoDB Connected"))
.catch((err) => {
  console.log("❌ DB Error:");
  console.log(err.message);
});

/* ---------------- SCHEMA ---------------- */
const messageSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String
});

const Message = mongoose.model("Message", messageSchema);

/* ---------------- TEST ROUTE ---------------- */
app.get("/", (req, res) => {
  res.send("Backend Server Running");
});

/* ---------------- CREATE MESSAGE ---------------- */
app.post("/contact", async (req, res) => {
  try {
    console.log("Data received:", req.body);

    const newMessage = new Message(req.body);
    await newMessage.save();

    res.json({ message: "Message saved successfully!" });

  } catch (error) {
    console.log(error);
    res.status(500).send("Error saving message");
  }
});

/* ---------------- GET ALL MESSAGES ---------------- */
app.get("/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ _id: -1 });
    res.json(messages);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching messages");
  }
});

/* ---------------- DELETE MESSAGE ---------------- */
app.delete("/messages/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await Message.findByIdAndDelete(id);

    res.json({ message: "Message deleted successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting message");
  }
});

/* ---------------- START SERVER ---------------- */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});