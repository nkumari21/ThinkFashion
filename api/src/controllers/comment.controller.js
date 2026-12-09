import { Comment } from "../models/comment.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const canModify = (comment, user) => comment.userId?.equals(user._id) || user.isAdmin;

const addComment = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const existProduct = await Product.exists({ _id: productId });

  if (!existProduct) {
    throw new ApiError(404, "Product is not found");
  }

  const content = req.body.content?.trim();

  if (!content) {
    throw new ApiError(400, "Content field is required");
  }

  const comment = await Comment.create({
    content,
    productId,
    userId: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, comment, "Comment added successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (!canModify(comment, req.user)) {
    throw new ApiError(403, "You are not allowed to delete this comment");
  }

  await comment.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Comment deleted successfully"));
});

const getProductComment = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const existProduct = await Product.exists({ _id: productId });

  if (!existProduct) {
    throw new ApiError(404, "Product is not found");
  }

  const comments = await Comment.find({ productId }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, comments, "Comment retrieve successfully"));
});

const likeComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const userId = req.user._id.toString();
  const userIndex = comment.likes.findIndex((id) => id.toString() === userId);

  if (userIndex === -1) {
    comment.likes.push(userId);
  } else {
    comment.likes.splice(userIndex, 1);
  }
  comment.numberOfLikes = comment.likes.length;
  comment.markModified("likes");

  await comment.save();

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "Like to a comment successfully"));
});

const editComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (!canModify(comment, req.user)) {
    throw new ApiError(403, "You are not allowed to edit this comment");
  }

  const content = req.body.content?.trim();

  if (!content) {
    throw new ApiError(400, "Content field is required");
  }

  comment.content = content;
  await comment.save();

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "comment edited successfully"));
});

const getAllComments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = parseInt(req.query.perPage) || 9;
  const sortDirection = req.query.sort === "asc" ? 1 : -1;

  const comments = await Comment.find()
    .sort({ createdAt: sortDirection })
    .skip((page - 1) * perPage)
    .limit(perPage);

  const totalComments = await Comment.countDocuments();

  res.status(200).json({
    success: true,
    comments,
    totalComments,
  });
});

export {
  addComment,
  deleteComment,
  getProductComment,
  likeComment,
  editComment,
  getAllComments
};
