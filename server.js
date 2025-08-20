const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // better practice
app.use(cors());

// ✅ Updated Mongoose connection (Promise-based)
mongoose.connect("mongodb://localhost:27017/testdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ DB connected"))
.catch((err) => console.error("❌ DB connection error:", err));

const userSchema = new mongoose.Schema({
  fname: String,
  lname: String,
  email: String,
  password: String,
});

const User = mongoose.model("User", userSchema);

// Routes

// 🔹 Login Route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: email });

    if (user) {
      if (password === user.password) {
        res.send({ message: "Login successful", user: user });
      } else {
        res.send({ message: "Password is incorrect" });
      }
    } else {
      res.send({ message: "User not found, please sign up first" });
    }
  } catch (err) {
    res.status(500).send({ message: "Server error", error: err });
  }
});

// 🔹 Signup Route
app.post("/signup", async (req, res) => {
  const { fname, lname, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email: email });

    if (existingUser) {
      res.send({ message: "User is already registered" });
    } else {
      const user = new User({ fname, lname, email, password });
      await user.save();
      res.send({ message: "Account has been created! Please login" });
    }
  } catch (err) {
    res.status(500).send({ message: "Server error", error: err });
  }
});

// Server
app.listen(8000, () => {
  console.log("🚀 Server started at http://localhost:8000");
});
