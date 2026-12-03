// M2 (Login & Auth) works here
// Future APIs: loginUser, registerUser, getMyProfile

export const authStatus = (req, res) => {
  res.json({
    success: true,
    message: 'Auth API ready. M2 will add /login and JWT authentication here.',
  });
};
