
import Notification from '../models/notification.js';

// Create notification
export const createNotification = async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required',
      });
    }

    const notification = await Notification.create({
      title,
      message,
      targetRole: targetRole || 'all',
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
    });
  }
};

// Get notifications
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      isActive: true,
      $or: [
        { targetRole: 'all' },
        { targetRole: req.user.role },
      ],
    })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
    });
  }
};

// Update notification
export const updateNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    if (notification.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can update only your own notifications',
      });
    }

    const { title, message, targetRole, isActive } = req.body;

    if (title !== undefined) notification.title = title;
    if (message !== undefined) notification.message = message;
    if (targetRole !== undefined) notification.targetRole = targetRole;
    if (isActive !== undefined) notification.isActive = isActive;

    await notification.save();

    res.status(200).json({
      success: true,
      message: 'Notification updated successfully',
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notification',
    });
  }
};

// Delete notification
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    if (notification.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can delete only your own notifications',
      });
    }

    await notification.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
    });
  }
};