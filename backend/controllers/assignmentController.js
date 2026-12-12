
import Assignment from '../models/assignment.js';
import Submission from '../models/submission.js';

// 1. Teacher creates assignment
export const createAssignment = async (req, res) => {
  try {
    const { title, description, subject, dueDate } = req.body;

    if (!title || !description || !subject || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid due date',
      });
    }

    const assignment = await Assignment.create({
      title,
      description,
      subject,
      dueDate: parsedDate,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create assignment',
    });
  }
};

// 2. Student and teacher view assignments
export const getAssignments = async (req, res) => {
  try {
    const filter = { isActive: true };

    if (req.user.role === 'teacher') {
      filter.createdBy = req.user.id;
    }

    const assignments = await Assignment.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assignments',
    });
  }
};

// 3. Teacher updates own assignment
export const updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can update only your own assignments',
      });
    }

    const { title, description, subject, dueDate } = req.body;

    if (title !== undefined) assignment.title = title;
    if (description !== undefined) assignment.description = description;
    if (subject !== undefined) assignment.subject = subject;

    if (dueDate !== undefined) {
      const parsedDate = new Date(dueDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid due date',
        });
      }

      assignment.dueDate = parsedDate;
    }

    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully',
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update assignment',
    });
  }
};

// 4. Teacher deletes own assignment
export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can delete only your own assignments',
      });
    }

    await Submission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Assignment and its submissions deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete assignment',
    });
  }
};

// 5. Student submits assignment
export const submitAssignment = async (req, res) => {
  try {
    const { answer } = req.body;
    const { id } = req.params;

    if (!answer || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Answer is required',
      });
    }

    const assignment = await Assignment.findOne({
      _id: id,
      isActive: true,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    if (new Date() > assignment.dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Assignment deadline has passed',
      });
    }

    const submission = await Submission.create({
      assignment: id,
      student: req.user.id,
      answer: answer.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      submission,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted this assignment',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to submit assignment',
    });
  }
};

// 6. Student views own submissions
export const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({
      student: req.user.id,
    })
      .populate('assignment', 'title subject dueDate')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
    });
  }
};

// 7. Teacher views submissions of own assignments
export const getAssignmentSubmissions = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    const submissions = await Submission.find({
      assignment: assignment._id,
    })
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
    });
  }
};

// 8. Teacher evaluates student submission
export const evaluateSubmission = async (req, res) => {
  try {
    const { marks, feedback } = req.body;

    if (
      marks === undefined ||
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Marks must be between 0 and 100',
      });
    }

    const submission = await Submission.findById(req.params.id)
      .populate('assignment');

    if (!submission || !submission.assignment) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
      });
    }

    if (
      submission.assignment.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'You cannot evaluate this submission',
      });
    }

    submission.marks = marks;
    submission.feedback = feedback || '';
    submission.status = 'reviewed';

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission evaluated successfully',
      submission,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to evaluate submission',
    });
  }
};
