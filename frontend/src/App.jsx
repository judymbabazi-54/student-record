
import React, { useState, useEffect } from "react";
import "./App.css";

const initialStudents = [
  {
    id: "ST001",
    name: "Diane Mukamana",
    email: "diane@gmail.com",
    gender: "Female",
    course: "Information Technology",
    marks: 85,
  },
  {
    id: "ST002",
    name: "John Peter",
    email: "john@gmail.com",
    gender: "Male",
    course: "Computer Science",
    marks: 76,
  },
  {
    id: "ST003",
    name: "Grace Uwase",
    email: "grace@gmail.com",
    gender: "Female",
    course: "Information Systems",
    marks: 92,
  },
];

function App() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem("students");
    return saved ? JSON.parse(saved) : initialStudents;
  });

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const emptyForm = {
    id: "",
    name: "",
    email: "",
    gender: "Male",
    course: "",
    marks: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  const totalStudents = students.length;
  const maleStudents = students.filter(
    (student) => student.gender === "Male"
  ).length;
  const femaleStudents = students.filter(
    (student) => student.gender === "Female"
  ).length;

  const averageMarks =
    totalStudents === 0
      ? 0
      : (
          students.reduce(
            (total, student) => total + Number(student.marks),
            0
          ) / totalStudents
        ).toFixed(1);

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.id} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.id.trim() ||
      !form.name.trim() ||
      !form.email.trim() ||
      !form.course.trim() ||
      form.marks === ""
    ) {
      alert("Please fill in all fields.");
      return;
    }

    const marks = Number(form.marks);

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      alert("Marks must be between 0 and 100.");
      return;
    }

    const studentData = {
      ...form,
      id: form.id.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course.trim(),
      marks,
    };

    if (editingId) {
      setStudents(
        students.map((student) =>
          student.id === editingId ? studentData : student
        )
      );
    } else {
      const exists = students.some(
        (student) => student.id.toLowerCase() === studentData.id.toLowerCase()
      );

      if (exists) {
        alert("This student ID already exists.");
        return;
      }

      setStudents([...students, studentData]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(student) {
    setForm({
      ...student,
      marks: String(student.marks),
    });
    setEditingId(student.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {
      setStudents(students.filter((student) => student.id !== id));
    }
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function closeForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Student<span>Hub</span></h2>

        <nav>
          <a className="active" href="#dashboard">Dashboard</a>
          <a href="#students">Students</a>
        </nav>

        <div className="sidebar-bottom">
          Student Management System
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Student Dashboard</h1>
            <p>Manage your student records easily.</p>
          </div>
          <div className="admin">Admin</div>
        </header>

        <section className="stats" id="dashboard">
          <div className="stat-card">
            <div className="stat-icon blue">👨‍🎓</div>
            <p>Total Students</p>
            <h2>{totalStudents}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">👨</div>
            <p>Male Students</p>
            <h2>{maleStudents}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon pink">👩</div>
            <p>Female Students</p>
            <h2>{femaleStudents}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">📊</div>
            <p>Average Marks</p>
            <h2>{averageMarks}%</h2>
          </div>
        </section>

        <section className="student-section" id="students">
          <div className="section-heading">
            <div>
              <h2>Student Records</h2>
              <p>View and manage all registered students.</p>
            </div>

            <button className="add-btn" onClick={openAddForm}>
              + Add Student
            </button>
          </div>

          <div className="table-tools">
            <input
              type="text"
              placeholder="Search by name, ID or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span>{filteredStudents.length} students found</span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Gender</th>
                  <th>Course</th>
                  <th>Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td className="student-name">{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.gender}</td>
                    <td>{student.course}</td>
                    <td>
                      <span className="marks">{student.marks}%</span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-heading">
                <h2>{editingId ? "Update Student" : "Add New Student"}</h2>
                <button className="close-btn" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>Student ID</label>
                <input
                  name="id"
                  value={form.id}
                  onChange={handleChange}
                  placeholder="e.g. ST004"
                  disabled={Boolean(editingId)}
                />

                <label>Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                />

                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@email.com"
                />

                <label>Gender</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>

                <label>Course</label>
                <input
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="Enter course"
                />

                <label>Marks (0–100)</label>
                <input
                  name="marks"
                  type="number"
                  min="0"
                  max="100"
                  value={form.marks}
                  onChange={handleChange}
                  placeholder="Enter marks"
                />

                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={closeForm}>
                    Cancel
                  </button>
                  <button type="submit" className="add-btn">
                    {editingId ? "Update Student" : "Save Student"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
