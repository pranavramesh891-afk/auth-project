// ================= START =================
console.log("Server file started");

// ================= IMPORTS =================
const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const path = require("path");

// ================= APP INIT =================
const app = express();
const PORT = 3000;

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ================= SESSION =================
app.use(
  session({
    secret: "internship_secret",
    resave: false,
    saveUninitialized: false,
  })
);

// ================= STATIC FILES =================
app.use(express.static("public"));

// ================= TEMP USER STORE =================
const users = [];

// ================= HOME → LOGIN =================
app.get("/", (req, res) => {
  res.redirect("/login.html");
});

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.send("All fields required");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  users.push({ username, password: hashedPassword });

  res.redirect("/login.html");
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.send("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.send("Wrong password");

  req.session.user = username;
  res.redirect("/dashboard");
});

// ================= DASHBOARD (PROTECTED) =================
app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login.html");
  }

  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// ================= LOGOUT =================
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login.html");
  });
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
