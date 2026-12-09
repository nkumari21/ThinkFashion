const authMiddleware = () => (next) => (action) => {
  if (action.type === "user/signInSuccess" || action.type === "user/updateSuccess") {
    const token = action.payload?.accessToken;
    if (token) localStorage.setItem("accessToken", token);
  }

  if (action.type === "user/signOut" || action.type === "user/deleteUserSuccess") {
    localStorage.removeItem("accessToken");
  }

  return next(action);
};

export default authMiddleware;
