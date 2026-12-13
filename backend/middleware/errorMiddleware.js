
import multer from 'multer';

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server Error';

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      status = 413;
      message = 'Video size must not exceed 100 MB';
    } else {
      status = 400;
      message = 'Video upload failed';
    }
  } else if (err.message === 'Only MP4 video files are allowed') {
    status = 400;
    message = err.message;
  } else if (status >= 500) {
    message = 'Internal Server Error';
  }

  res.status(status).json({
    success: false,
    message,
  });
};
