
import Doubt from '../models/doubt.js';

// 1. Student creates doubt
export const createDoubt = async (req, res) => {
  try {
    const { subject, title, description } = req.body;

    if (!subject || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subject, title and description',
      });
    }

    const doubt = await Doubt.create({
      student: req.user.id,
      subject,
      title,
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Doubt submitted successfully',
      doubt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Student views own doubts
export const getMyDoubts = async (req, res) => {
  try {
    const doubts = await Doubt.find({
      student: req.user.id,
    })
      .populate('repliedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: doubts.length,
      doubts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Teacher views all doubts
export const getAllDoubts = async (req, res) => {
  try {
    const doubts = await Doubt.find()
      .populate('student', 'name email')
      .populate('repliedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: doubts.length,
      doubts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Teacher replies to doubt
export const replyToDoubt = async (req, res) => {
  try {
    const { reply } = req.body;

    if (!reply || !reply.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a reply',
      });
    }

    const doubt = await Doubt.findById(req.params.id);

    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found',
      });
    }

    doubt.reply = reply.trim();
    doubt.repliedBy = req.user._id;
    doubt.status = 'answered';

    await doubt.save();

    res.status(200).json({
      success: true,
      message: 'Reply submitted successfully',
      doubt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Teacher updates doubt status
export const updateDoubtStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ['pending', 'answered', 'closed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doubt status',
      });
    }

    const doubt = await Doubt.findById(req.params.id);

    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found',
      });
    }

    doubt.status = status;
    await doubt.save();

    res.status(200).json({
      success: true,
      message: 'Doubt status updated successfully',
      doubt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
