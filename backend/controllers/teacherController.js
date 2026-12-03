// Teacher APIs go here:
// M1: Create & manage quizzes
// M3: Mark & manage attendance
// M4: Upload & manage video lectures
// M5: Post class notices

export const teacherStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Teacher API ready.',
  });
};
