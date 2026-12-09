import { Alert, Button, Modal } from "flowbite-react";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import { FaUserCircle } from "react-icons/fa";
import Comment from "./Comment";
import { apiJson, assetUrl } from "../../utils/api";
import Avatar from "../utils/Avatar";

const CommentSection = ({ productId }) => {
  const { currentUser } = useSelector((state) => state.user);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [comments, setComments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiJson(`/api/comment/getProductComment/${productId}`)
      .then((data) => active && setComments(Array.isArray(data.data) ? data.data : []))
      .catch(() => active && setComments([]));
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = comment.trim();
    if (!content || content.length > 200) return;
    setSubmitting(true);
    setCommentError(null);
    try {
      const data = await apiJson(`/api/comment/addComment/${productId}`, {
        method: "POST",
        body: { content },
      });
      setComments((prev) => [data.data, ...prev]);
      setComment("");
    } catch (err) {
      setCommentError(err.message || "Could not post your comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (commentId) => {
    if (!currentUser) {
      navigate("/login", { state: { from: `/product/${productId}` } });
      return;
    }
    try {
      const { data } = await apiJson(`/api/comment/likeComment/${commentId}`, { method: "PUT" });
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? { ...c, likes: data.likes, numberOfLikes: data.likes.length } : c))
      );
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const handleEdit = (edited, editedContent) => {
    setComments((prev) => prev.map((c) => (c._id === edited._id ? { ...c, content: editedContent } : c)));
  };

  const handleDelete = async (commentId) => {
    setShowModal(false);
    try {
      await apiJson(`/api/comment/deleteComment/${commentId}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setCommentError(err.message || "Could not delete the comment.");
    }
  };

  return (
    <section id="reviews" className="w-full">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Community</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-ink dark:text-white sm:text-3xl">Reviews</h2>
        </div>
        {comments.length > 0 && (
          <span className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-300">
            {comments.length} {comments.length === 1 ? "review" : "reviews"}
          </span>
        )}
      </div>

      {currentUser ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5"
        >
          <div className="mb-3 flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            {currentUser.avatar ? (
              <Avatar src={currentUser.avatar} name={currentUser.fullName || currentUser.username} className="h-8 w-8 text-xs" />
            ) : (
              <FaUserCircle className="h-8 w-8 text-gray-300 dark:text-gray-600" />
            )}
            <span>
              Posting as{" "}
              <Link to="/dashboard?tab=profile" className="font-semibold text-ink hover:underline dark:text-white">
                @{currentUser.username}
              </Link>
            </span>
          </div>
          <textarea
            placeholder="Share your thoughts on fit, fabric and style..."
            rows="3"
            maxLength={200}
            onChange={(e) => setComment(e.target.value)}
            value={comment}
            aria-label="Write a review"
            className="block w-full resize-none rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-ink placeholder:text-gray-400 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-white dark:focus:ring-white"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">{200 - comment.length} characters left</p>
            <button type="submit" className="tf-btn min-h-[40px] px-5 text-xs disabled:cursor-not-allowed disabled:opacity-50" disabled={submitting || !comment.trim()}>
              {submitting ? "Posting..." : "Post review"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl bg-cream p-5 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-300 sm:flex-row sm:items-center sm:justify-between">
          <p>Sign in to share your review of this piece.</p>
          <Link className="tf-btn-outline min-h-[40px] px-5 text-xs" to="/login" state={{ from: `/product/${productId}` }}>
            Sign in
          </Link>
        </div>
      )}
      {commentError && (
        <Alert color="failure" className="mt-4">
          {commentError}
        </Alert>
      )}
      {comments.length === 0 ? (
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">No reviews yet. Be the first to share your thoughts.</p>
      ) : (
        <div className="mt-6 divide-y divide-gray-200 dark:divide-gray-800">
          {comments.map((c) => (
            <Comment
              key={c._id}
              comment={c}
              onLike={handleLike}
              onEdit={handleEdit}
              onDelete={(commentId) => {
                setShowModal(true);
                setCommentToDelete(commentId);
              }}
            />
          ))}
        </div>
      )}
      <Modal show={showModal} onClose={() => setShowModal(false)} popup size="md">
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <HiOutlineExclamationCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg text-gray-500 dark:text-gray-400">Are you sure you want to delete this comment?</h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={() => handleDelete(commentToDelete)}>
                Yes, I&apos;m sure
              </Button>
              <Button color="gray" onClick={() => setShowModal(false)}>
                No, cancel
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </section>
  );
};

export default CommentSection;
