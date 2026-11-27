const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = 3000;
const db = new Database(path.join(__dirname, "students.db"));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    studentId TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    semester TEXT NOT NULL DEFAULT 'This Semester'
  )
`);

app.get("/api/students", (req, res) => {
  res.json(db.prepare("SELECT * FROM students ORDER BY id DESC").all());
});

app.post("/api/students", (req, res) => {
  const { name, studentId, email } = req.body;
  if (![name, studentId, email].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Please complete all fields." });
  }
  try {
    const result = db.prepare(
      "INSERT INTO students (name, studentId, email) VALUES (?, ?, ?)"
    ).run(name.trim(), studentId.trim(), email.trim());
    res.status(201).json({ id: result.lastInsertRowid, message: "Student registered successfully!" });
  } catch (e) {
    if (String(e.code).includes("UNIQUE")) {
      return res.status(409).json({ message: "This Student ID already exists." });
    }
    res.status(500).json({ message: "Could not save student." });
  }
});

app.put("/api/students/:id", (req, res) => {
  const { name, studentId, email } = req.body;
  if (![name, studentId, email].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Please complete all fields." });
  }
  try {
    const result = db.prepare(
      "UPDATE students SET name=?, studentId=?, email=? WHERE id=?"
    ).run(name.trim(), studentId.trim(), email.trim(), Number(req.params.id));
    if (!result.changes) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Student updated successfully!" });
  } catch (e) {
    if (String(e.code).includes("UNIQUE")) {
      return res.status(409).json({ message: "This Student ID already exists." });
    }
    res.status(500).json({ message: "Could not update student." });
  }
});

app.delete("/api/students/:id", (req, res) => {
  const result = db.prepare("DELETE FROM students WHERE id=?").run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ message: "Student not found." });
  res.json({ message: "Student deleted successfully!" });
});

app.listen(PORT, () => {
  console.log(`Student Management System is running at http://localhost:${PORT}`);
});
