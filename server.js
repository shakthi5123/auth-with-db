import express from "express";
import bcrypt from "bcrypt";
import mongoose, { Schema } from "mongoose";

const app = express();
const port = 3000;

app.use(express.json());

// Connect to mongodb
mongoose
  .connect("mongodb://127.0.0.1:27017/auth-demo", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

//Define User Schema & Model

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const User = mongoose.model("User", userSchema);

//Routes

//Home route
app.get("/", (req, res) => {
  res.send("Server is running with MongoDB and Mongoose");
});

// SIGNUP - hash password before saving

app.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: "Username already taken" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save new user
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User created successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN - compare hashed password

app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    // Compare entered password with stored hash
    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" })
    }

    res.json({ message: "Login successful!" })


  } catch (err) {}
  res.status(500).json({ error: err.message })
});


// Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`)
})