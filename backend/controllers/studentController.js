// Student APIs go here:
// M1: Quiz attempt & results
// M3: View attendance
// M4: View video lectures
// M5: View notifications

export const studentStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Student API ready.',
  });
};
