import express from "express";
import { upload } from "../middleware/multer.middleware.js";
import { verifyAdmin, verifyJWT } from "../middleware/auth.middleware.js";

import {
  avatarChange,
  changeCurrentPassword,
  deleteUser,
  getCurrentUser,
  getUserById,
  getUsers,
  google,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateAccountDetails,
} from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", google);
router.post("/logout", verifyJWT, logoutUser);
router.post("/refresh-token", refreshAccessToken);
router.get("/current-user", verifyJWT, getCurrentUser);
router.get("/getUserById/:userId", getUserById);
router.post("/change-password", verifyJWT, changeCurrentPassword);
router.patch("/update-account", verifyJWT, updateAccountDetails);
router.patch("/avatar", verifyJWT, upload.single("avatar"), avatarChange);
router.get("/getUsers", verifyJWT, verifyAdmin, getUsers);
router.delete("/deleteUser/:userId", verifyJWT, verifyAdmin, deleteUser);

export default router;
