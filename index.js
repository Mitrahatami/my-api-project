const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// fake user
const user = {
  id: 1,
  username: "admin",
  password: bcrypt.hashSync("123456", 10),
};

// LOGIN API
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username !== user.username) {
    return res.status(400).json({ message: "User not found" });
  }

  const isValid = bcrypt.compareSync(password, user.password);

  if (!isValid) {
    return res.status(401).json({ message: "Wrong password" });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    "secretkey123",
    { expiresIn: "1h" }
  );

  res.json({ message: "Login successful", token });
});

// PROTECTED ROUTE
app.get("/profile", (req, res) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({ message: "No token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secretkey123");
    res.json({ message: "Protected data", user: decoded });
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
});

// SERVER
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
