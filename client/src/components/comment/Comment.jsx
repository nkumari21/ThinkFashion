import React, { useEffect, useState } from "react";
import moment from "moment";
import { useSelector } from "react-redux";
import { FaThumbsUp, FaUserCircle } from "react-icons/fa";
import { Button } from "flowbite-react";
import { apiJson, assetUrl } from "../../utils/api";
import Avatar from "../utils/Avatar";

const Comment = ({ comment, onLike, onEdit, onDelete }) => {
  const [user, setUser] = useState(null);
  const { currentUser } = useSelector((state) => state.user);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    apiJson(`/api/users/getUserById/${comment.userId}`)
      .then((data) => active && setUser(data.data))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
    };
  }, [comment.userId]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditedContent(comment.content);
    setError(null);
  };

  const handleSave = async () => {
    if (!editedContent.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await apiJson(`/api/comment/editComment/${comment._id}`, {
        method: "PATCH",
        body: { content: editedContent.trim() },
      });
      setIsEditing(false);
      onEdit(comment, editedContent.trim());
    } catch (err) {
      setError(err.message || "Could not save the comment.");
    } finally {
      setSaving(false);
    }
  };

  const likes = comment.likes || [];
  const liked = currentUser && likes.includes(currentUser._id);
  const canModify = currentUser && (currentUser._id === comment.userId || currentUser.isAdmin);

  return (
    <article className="flex gap-3 py-5 text-sm sm:gap-4">
      <div className="shrink-0">
        {user?.avatar ? (
          <Avatar src={user.avatar} name={user.fullName || user.username} className="h-10 w-10 text-sm" />
        ) : (
          <FaUserCircle className="h-10 w-10 text-gray-300 dark:text-gray-600" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2">
          <span className="truncate font-semibold text-ink dark:text-gray-100">{user?.username ? `@${user.username}` : "Anonymous"}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400">{moment(comment.createdAt).fromNow()}</span>
        </div>
        {isEditing ? (
          <>
            <textarea
              className="mb-2 block w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-white dark:focus:ring-white"
              rows="3"
              value={editedContent}
              maxLength={200}
              aria-label="Edit review"
              onChange={(e) => setEditedContent(e.target.value)}
            />
            {error && <p className="mb-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
            <div className="flex justify-end gap-2 text-xs">
              <Button type="button" size="sm" color="dark" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              <Button type="button" size="sm" color="gray" onClick={() => setIsEditing(false)} disabled={saving}>
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="break-words leading-relaxed text-gray-700 dark:text-gray-300">{comment.content}</p>
            <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
              <button
                type="button"
                aria-label={liked ? "Unlike" : "Like"}
                aria-pressed={Boolean(liked)}
                onClick={() => onLike(comment._id)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition hover:bg-gray-100 dark:hover:bg-gray-800 ${
                  liked ? "text-accent dark:text-orange-300" : ""
                }`}
              >
                <FaThumbsUp className="text-sm" />
                {comment.numberOfLikes > 0 && (
                  <span>
                    {comment.numberOfLikes} {comment.numberOfLikes === 1 ? "like" : "likes"}
                  </span>
                )}
              </button>
              {canModify && (
                <>
                  <button type="button" onClick={handleEdit} className="rounded-full px-2.5 py-1.5 transition hover:bg-gray-100 hover:text-ink dark:hover:bg-gray-800 dark:hover:text-white">
                    Edit
                  </button>
                  <button type="button" onClick={() => onDelete(comment._id)} className="rounded-full px-2.5 py-1.5 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400">
                    Delete
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  );
};

export default Comment;
