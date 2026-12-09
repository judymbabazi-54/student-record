
from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy.exc import IntegrityError

from config import Config
from models import db, Student

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, resources={
    r"/api/*": {"origins": "http://localhost:5173"}
})

db.init_app(app)

# Create database tables
with app.app_context():
    db.create_all()


# Validate student information
def validate_student(data):
    required_fields = [
        "studentId", "name", "email",
        "course", "year", "status"
    ]

    for field in required_fields:
        value = data.get(field)

        if not isinstance(value, str) or not value.strip():
            return f"{field} is required."

    if data["status"] not in ["Active", "Inactive"]:
        return "Invalid student status."

    if data["year"] not in [
        "Year 1", "Year 2", "Year 3", "Year 4"
    ]:
        return "Invalid academic year."

    return None


# READ: Get all students
@app.route("/api/students", methods=["GET"])
def get_students():
    students = Student.query.order_by(
        Student.id.desc()
    ).all()

    return jsonify([
        student.to_dict() for student in students
    ]), 200


# READ: Get one student
@app.route("/api/students/<int:id>", methods=["GET"])
def get_student(id):
    student = db.session.get(Student, id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    return jsonify(student.to_dict()), 200


# CREATE: Add student
@app.route("/api/students", methods=["POST"])
def create_student():
    data = request.get_json(silent=True) or {}

    error = validate_student(data)

    if error:
        return jsonify({"error": error}), 400

    student = Student(
        student_id=data["studentId"].strip(),
        name=data["name"].strip(),
        email=data["email"].strip(),
        course=data["course"].strip(),
        year=data["year"],
        status=data["status"]
    )

    try:
        db.session.add(student)
        db.session.commit()

        return jsonify({
            "message": "Student created successfully",
            "student": student.to_dict()
        }), 201

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "error": "Student ID or email already exists."
        }), 409


# UPDATE: Edit student
@app.route("/api/students/<int:id>", methods=["PUT"])
def update_student(id):
    student = db.session.get(Student, id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json(silent=True) or {}
    error = validate_student(data)

    if error:
        return jsonify({"error": error}), 400

    student.student_id = data["studentId"].strip()
    student.name = data["name"].strip()
    student.email = data["email"].strip()
    student.course = data["course"].strip()
    student.year = data["year"]
    student.status = data["status"]

    try:
        db.session.commit()

        return jsonify({
            "message": "Student updated successfully",
            "student": student.to_dict()
        }), 200

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "error": "Student ID or email already exists."
        }), 409


# DELETE: Remove student
@app.route("/api/students/<int:id>", methods=["DELETE"])
def delete_student(id):
    student = db.session.get(Student, id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()

    return jsonify({
        "message": "Student deleted successfully"
    }), 200


# DASHBOARD: Statistics
@app.route("/api/stats", methods=["GET"])
def get_stats():
    total = Student.query.count()

    active = Student.query.filter_by(
        status="Active"
    ).count()

    inactive = Student.query.filter_by(
        status="Inactive"
    ).count()

    courses = db.session.query(
        Student.course
    ).distinct().count()

    return jsonify({
        "totalStudents": total,
        "activeStudents": active,
        "inactiveStudents": inactive,
        "totalCourses": courses
    }), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)
