
import Quiz from '../models/quiz.js';
import QuizAttempt from '../models/quizAttempt.js';

// 1. Teacher creates quiz
export const createQuiz = async (req, res) => {
  try {
    const { title, subject, description, questions, duration } = req.body;

    if (!title || !subject || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Title, subject and questions are required',
      });
    }

    for (const question of questions) {
      if (
        !question.question ||
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        !Number.isInteger(question.correctAnswer) ||
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid question or correct answer index',
        });
      }
    }

    const quiz = await Quiz.create({
      title,
      subject,
      description,
      questions,
      duration,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      quiz,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get quizzes
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      isActive: true,
    })
      .select('-questions.correctAnswer')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quizzes.length,
      quizzes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get single quiz for student
export const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      isActive: true,
    }).select('-questions.correctAnswer');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    res.json({
      success: true,
      quiz,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Student attempts quiz

export const attemptQuiz = async (req, res) => {
  try {
    const { answers } = req.body;

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    const attempt = await QuizAttempt.findOne({
      quiz: quiz._id,
      student: req.user.id,
    });

    if (!attempt) {
      return res.status(400).json({
        success: false,
        message: 'Please start the quiz first',
      });
    }

    if (attempt.status !== 'inProgress') {
      return res.status(409).json({
        success: false,
        message: 'Quiz is already completed or expired',
      });
    }

    const elapsedTime = Date.now() - attempt.startedAt.getTime();
    const allowedTime = quiz.duration * 60 * 1000;

    if (elapsedTime >= allowedTime) {
      attempt.status = 'expired';
      await attempt.save();

      return res.status(400).json({
        success: false,
        message: 'Quiz time expired. Submission is not allowed.',
      });
    }

    if (
      !Array.isArray(answers) ||
      answers.length !== quiz.questions.length
    ) {
      return res.status(400).json({
        success: false,
        message: 'Submit an answer for every question',
      });
    }

    let obtainedMarks = 0;
    let totalMarks = 0;

    for (let i = 0; i < quiz.questions.length; i++) {
      const question = quiz.questions[i];
      const answer = answers.find(
        (item) => item.questionIndex === i
      );

      totalMarks += question.marks;

      if (
        !answer ||
        !Number.isInteger(answer.selectedOption) ||
        answer.selectedOption < 0 ||
        answer.selectedOption >= question.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid answer for question ${i + 1}`,
        });
      }

      if (answer.selectedOption === question.correctAnswer) {
        obtainedMarks += question.marks;
      }
    }

    attempt.answers = answers;
    attempt.obtainedMarks = obtainedMarks;
    attempt.totalMarks = totalMarks;
    attempt.status = 'completed';
    attempt.completedAt = new Date();
    attempt.submittedAt = new Date();

    await attempt.save();

    res.status(200).json({
      success: true,
      message: 'Quiz submitted successfully',
      result: {
        obtainedMarks,
        totalMarks,
        percentage: totalMarks
          ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2))
          : 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const startQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    const existingAttempt = await QuizAttempt.findOne({
      quiz: quiz._id,
      student: req.user.id,
    });

    if (existingAttempt) {
      return res.status(409).json({
        success: false,
        message: 'You have already started or attempted this quiz',
      });
    }

    const totalMarks = quiz.questions.reduce(
      (total, question) => total + question.marks,
      0
    );

    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      student: req.user.id,
      startedAt: new Date(),
      totalMarks,
      status: 'inProgress',
    });

    res.status(201).json({
      success: true,
      message: 'Quiz started successfully',
      attemptId: attempt._id,
      duration: quiz.duration,
      startedAt: attempt.startedAt,
      expiresAt: new Date(
        attempt.startedAt.getTime() + quiz.duration * 60 * 1000
      ),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already started or attempted this quiz',
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 5. Student views own results
export const getMyQuizResults = async (req, res) => {
  try {
    const results = await QuizAttempt.find({
      student: req.user.id,
    })
      .populate('quiz', 'title subject')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Teacher views quiz results
export const getQuizResults = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or unauthorized',
      });
    }

    const results = await QuizAttempt.find({
      quiz: quiz._id,
    })
      .populate('student', 'name email')
      .select('-answers')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. Teacher deletes own quiz
export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or unauthorized',
      });
    }

    await QuizAttempt.deleteMany({ quiz: quiz._id });

    res.json({
      success: true,
      message: 'Quiz and its attempts deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
