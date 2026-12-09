import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadImage } from "../utils/uploadImage.js";
import { verifyFirebaseIdToken } from "../utils/verifyFirebaseToken.js";

const cookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: config.isProduction ? "none" : "lax",
};

const isBlank = (value) => typeof value !== "string" || value.trim() === "";

const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating refresh and access token"
    );
  }
};

const sendAuthResponse = async (res, user, statusCode, message) => {
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);
  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(statusCode)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        statusCode,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        message
      )
    );
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, username, password } = req.body;

  if ([fullName, email, username, password].some(isBlank)) {
    throw new ApiError(400, "All fields are required");
  }

  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const existedUser = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists");
  }

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    password,
    username: normalizedUsername,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered Successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (isBlank(email) && isBlank(username)) {
    throw new ApiError(400, "username or email is required");
  }

  if (isBlank(password)) {
    throw new ApiError(400, "Password is required");
  }

  const user = await User.findOne(
    isBlank(email)
      ? { username: username.trim().toLowerCase() }
      : { email: email.trim().toLowerCase() }
  );

  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid user credentials");
  }

  return sendAuthResponse(res, user, 200, "User logged In Successfully");
});

const google = asyncHandler(async (req, res) => {
  if (!config.firebaseProjectId) {
    throw new ApiError(503, "Google sign-in is not configured on the server");
  }

  const { idToken } = req.body;

  if (isBlank(idToken)) {
    throw new ApiError(400, "idToken is required");
  }

  const payload = await verifyFirebaseIdToken(idToken, config.firebaseProjectId);

  if (!payload.email || payload.email_verified === false) {
    throw new ApiError(401, "Google account email is not verified");
  }

  const email = payload.email.toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendAuthResponse(res, existingUser, 200, "User logged In Successfully");
  }

  const fullName = payload.name || email.split("@")[0];
  const baseUsername = fullName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "user";

  const user = await User.create({
    fullName,
    email,
    avatar: payload.picture,
    password: crypto.randomBytes(16).toString("hex"),
    username: `${baseUsername}${crypto.randomBytes(4).toString("hex")}`,
  });

  return sendAuthResponse(res, user, 201, "User created Successfully");
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $unset: {
      refreshToken: 1,
    },
  });

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "User logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "unauthorized request");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }

  const user = await User.findById(decodedToken?._id);

  if (!user) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (incomingRefreshToken !== user.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or used");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { accessToken, refreshToken },
        "Access token refreshed"
      )
    );
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (isBlank(oldPassword) || isBlank(newPassword)) {
    throw new ApiError(400, "oldPassword and newPassword are required");
  }

  if (newPassword.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const user = await User.findById(req.user._id);
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid old password");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, email, username } = req.body;
  const updates = {};

  if (!isBlank(fullName)) updates.fullName = fullName.trim();
  if (!isBlank(email)) updates.email = email.trim().toLowerCase();
  if (!isBlank(username)) updates.username = username.trim().toLowerCase();

  if (!Object.keys(updates).length) {
    throw new ApiError(400, "At least one field is required for update");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Account details updated successfully"));
});

const getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = parseInt(req.query.perPage) || 9;
  const sortDirection = req.query.sort === "asc" ? 1 : -1;

  const users = await User.find()
    .select("-password -refreshToken")
    .sort({ createdAt: sortDirection })
    .skip((page - 1) * perPage)
    .limit(perPage);

  const totalUsers = await User.countDocuments();

  res.status(200).json({
    success: true,
    users,
    totalUsers,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (req.user._id.equals(userId)) {
    throw new ApiError(400, "You cannot delete your own account");
  }

  const deletedUser = await User.findByIdAndDelete(userId);

  if (!deletedUser) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(new ApiResponse(200, {}, "User deleted"));
});

const getUserById = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const user = await User.findById(userId).select("username fullName avatar isAdmin createdAt");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User retrieved successfully"));
});

const avatarChange = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No file provided");
  }

  const imageUrl = await uploadImage(req.file);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        avatar: imageUrl,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(new ApiResponse(200, user, "Avatar image updated successfully"));
});

export {
  registerUser,
  loginUser,
  google,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  changeCurrentPassword,
  updateAccountDetails,
  getUsers,
  deleteUser,
  getUserById,
  avatarChange
};
