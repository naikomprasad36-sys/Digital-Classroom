// Admin APIs go here:
// M5: Post & schedule institutional notices

export const adminStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Admin API ready.',
  });
};
