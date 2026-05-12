require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Vault = require("./models/Vault");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));


// GET USER-SPECIFIC VAULT
app.get("/vault/:userId", async (req, res) => {
  const data = await Vault.find({
    userId: req.params.userId,
  });

  res.json(data);
});


// ADD PASSWORD
app.post("/vault", async (req, res) => {
  const newItem = new Vault({
    userId: req.body.userId,
    website: req.body.website,
    username: req.body.username,
    password: req.body.password,
  });

  await newItem.save();

  res.json(newItem);
});


// DELETE PASSWORD
app.delete("/vault/:id", async (req, res) => {
  await Vault.findByIdAndDelete(req.params.id);

  res.json({
    message: "Deleted successfully",
  });
});


// SIGNUP
app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    username,
    email,
    password: hashedPassword,
  });

  await newUser.save();

  res.json({
    message: "User created successfully",
  });
});


// LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.json({
      message: "User not found",
    });
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    return res.json({
      message: "Invalid password",
    });
  }

  res.json({
    message: "Login successful",
    user,
  });
});


app.listen(5000, () => {
  console.log("Server running on port 5000");
});