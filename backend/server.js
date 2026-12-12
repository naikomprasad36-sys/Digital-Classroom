
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(express.json());
// ================================
// ATTENDANCE PIN MODEL
// ================================
const pinSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    pin: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    teacherId: {
      type: String,
      default: "demo-teacher",
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const AttendancePin =
  mongoose.models.AttendancePin ||
  mongoose.model("AttendancePin", pinSchema);

// ================================
// ATTENDANCE MODEL
// ================================
const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    pinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AttendancePin",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      default: "Present",
    },
  },
  { timestamps: true }
);

// Same student cannot mark attendance twice for one PIN
attendanceSchema.index(
  { studentId: 1, pinId: 1 },
  { unique: true }
);

const Attendance =
  mongoose.models.Attendance ||
  mongoose.model("Attendance", attendanceSchema);

// Demo student ID
function getStudentId(req) {
  return (
    req.user?.id ||
    req.session?.userId ||
    "demo-student"
  );
}

// ================================
// TEST ROUTE
// ================================
app.get("/", (req, res) => {
  res.status(200).send("Attendance Backend is Working!");
});

// ================================
// TEACHER: CREATE PIN
// ================================
app.post(
  "/api/teacher/attendance/create-pin",
  async (req, res) => {
    try {
      const subject = req.body.subject?.trim();
      const pin = String(req.body.pin || "").trim();

      if (!subject) {
        return res.status(400).json({
          message: "Please enter a subject.",
        });
      }

      if (!/^\d{4,6}$/.test(pin)) {
        return res.status(400).json({
          message: "PIN must contain 4 to 6 digits.",
        });
      }

      const existingPin = await AttendancePin.findOne({
        pin,
      });

      if (existingPin) {
        return res.status(409).json({
          message:
            "This PIN already exists. Please generate another PIN.",
        });
      }

      await AttendancePin.create({
        subject,
        pin,
        teacherId: "demo-teacher",
        active: true,
      });

      return res.status(201).json({
        message:
          "PIN created successfully! Share it with your students.",
        pin,
        subject,
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message:
            "This PIN already exists. Please generate another PIN.",
        });
      }

      console.error("Create PIN error:", error);

      return res.status(500).json({
        message: "Unable to create PIN. Please try again.",
      });
    }
  }
);

// ================================
// STUDENT: MARK ATTENDANCE
// ================================
app.post(
  "/api/student/attendance/mark-by-pin",
  async (req, res) => {
    try {
      const pin = String(req.body.pin || "").trim();

      if (!/^\d{4,6}$/.test(pin)) {
        return res.status(400).json({
          message: "Please enter a valid 4 to 6 digit PIN.",
        });
      }

      const attendancePin = await AttendancePin.findOne({
        pin,
        active: true,
      });

      if (!attendancePin) {
        return res.status(404).json({
          message: "Invalid PIN. Please check with your teacher.",
        });
      }

      const studentId = getStudentId(req);

      const existingAttendance = await Attendance.findOne({
        studentId,
        pinId: attendancePin._id,
      });

      if (existingAttendance) {
        return res.status(409).json({
          message:
            "Your attendance is already marked for this PIN.",
        });
      }

      const attendance = await Attendance.create({
        studentId,
        subject: attendancePin.subject,
        pinId: attendancePin._id,
        date: new Date(),
        status: "Present",
      });

      return res.status(201).json({
        message: "Attendance marked successfully!",
        attendance: {
          subject: attendance.subject,
          date: attendance.date,
          status: attendance.status,
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message:
            "Your attendance is already marked for this PIN.",
        });
      }

      console.error("Mark attendance error:", error);

      return res.status(500).json({
        message: "Unable to mark attendance. Please try again.",
      });
    }
  }
);

// ================================
// STUDENT: ATTENDANCE HISTORY
// ================================
app.get("/api/student/attendance", async (req, res) => {
  try {
    const studentId = getStudentId(req);

    const attendance = await Attendance.find({ studentId })
      .sort({ date: -1 })
      .select("subject date status");

    return res.status(200).json(attendance);
  } catch (error) {
    console.error("Fetch attendance error:", error);

    return res.status(500).json({
      message: "Unable to fetch attendance.",
    });
  }
});

// ================================
// START SERVER
// ================================
async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is missing from your .env file."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(
        `Backend running at http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Backend startup error:",
      error.message
    );

    process.exitCode = 1;
  }
}

startServer();
