const form = document.querySelector("#studentForm");
const table = document.querySelector("#studentTable");
const search = document.querySelector("#search");
const message = document.querySelector("#message");
const messageText = document.querySelector("#messageText");
const dbId = document.querySelector("#dbId");
const nameInput = document.querySelector("#name");
const studentIdInput = document.querySelector("#studentId");
const emailInput = document.querySelector("#email");
const submitBtn = document.querySelector("#submitBtn");
const cancelBtn = document.querySelector("#cancelBtn");
let allStudents = [];

async function loadStudents() {
  try {
    const response = await fetch("/api/students");
    if (!response.ok) throw new Error("Unable to load records");
    allStudents = await response.json();
    updateCards();
    renderStudents();
  } catch (error) {
    showMessage("Could not connect to the server. Please restart it.", false);
  }
}

function updateCards() {
  document.querySelector("#totalStudents").textContent = allStudents.length;
  document.querySelector("#activeStudents").textContent =
    allStudents.filter(s => (s.status || "Active") === "Active").length;
  document.querySelector("#semesterStudents").textContent =
    allStudents.filter(s => (s.semester || "This Semester") === "This Semester").length;
}

function renderStudents() {
  const term = search.value.trim().toLowerCase();
  const rows = allStudents.filter(s =>
    [s.name, s.studentId, s.email].some(value => String(value).toLowerCase().includes(term))
  );
  table.replaceChildren();
  document.querySelector("#emptyState").hidden = rows.length !== 0;

  rows.forEach(student => {
    const tr = document.createElement("tr");
    [student.id, student.name, student.studentId, student.email].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    const actionCell = document.createElement("td");
    const buttons = document.createElement("div");
    buttons.className = "action-buttons";
    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "✎  Edit";
    edit.addEventListener("click", () => beginEdit(student));
    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "▤  Delete";
    remove.addEventListener("click", () => deleteStudent(student.id));
    buttons.append(edit, remove);
    actionCell.appendChild(buttons);
    tr.appendChild(actionCell);
    table.appendChild(tr);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = {
    name: nameInput.value.trim(),
    studentId: studentIdInput.value.trim(),
    email: emailInput.value.trim()
  };
  const editing = Boolean(dbId.value);
  try {
    const response = await fetch(editing ? `/api/students/${dbId.value}` : "/api/students", {
      method: editing ? "PUT" : "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) return showMessage(result.message || "Request failed.", false);
    form.reset();
    resetForm();
    search.value = "";
    await loadStudents();
    showMessage(result.message, true);
  } catch {
    showMessage("Server connection failed.", false);
  }
});

function beginEdit(student) {
  dbId.value = student.id;
  nameInput.value = student.name;
  studentIdInput.value = student.studentId;
  emailInput.value = student.email;
  document.querySelector("#formTitle").textContent = "Edit Student";
  submitBtn.innerHTML = "▣ &nbsp; Update Student";
  cancelBtn.hidden = false;
  document.querySelector("#register").scrollIntoView({behavior:"smooth", block:"start"});
}

function resetForm() {
  dbId.value = "";
  document.querySelector("#formTitle").textContent = "Register Student";
  submitBtn.innerHTML = "▣ &nbsp; Register Student";
  cancelBtn.hidden = true;
}
cancelBtn.addEventListener("click", () => { form.reset(); resetForm(); });

async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;
  try {
    const response = await fetch(`/api/students/${id}`, {method:"DELETE"});
    const result = await response.json();
    if (!response.ok) return showMessage(result.message, false);
    await loadStudents();
    showMessage(result.message, true);
  } catch {
    showMessage("Could not delete student.", false);
  }
}

function showMessage(text, success) {
  message.hidden = false;
  messageText.textContent = text;
  message.style.background = success ? "#e0f8eb" : "#fff0f0";
  message.style.color = success ? "#087a4b" : "#b42332";
  message.style.borderColor = success ? "#a8e8c9" : "#f1b9bf";
}
document.querySelector("#closeMessage").addEventListener("click", () => message.hidden = true);
search.addEventListener("input", renderStudents);
loadStudents();
