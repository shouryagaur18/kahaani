import React, { useState, useEffect } from 'react';
import { commentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { MessageSquare, Send, Reply, Edit2, Trash2, CornerDownRight } from 'lucide-react';

export default function CommentSection({ storyId }) {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [storyId]);

  const fetchComments = async () => {
    try {
      const res = await commentService.getByStory(storyId);
      if (res.success) {
        setComments(res.comments || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please sign in to join the conversation', 'error');
      return;
    }
    if (!newComment.trim()) return;

    try {
      const res = await commentService.addComment({
        storyId,
        content: newComment
      });
      if (res.success) {
        addToast('Comment posted', 'success');
        setNewComment('');
        fetchComments();
      }
    } catch (err) {
      addToast('Failed to post comment', 'error');
    }
  };

  const handlePostReply = async (parentId) => {
    if (!user) {
      addToast('Please sign in to reply', 'error');
      return;
    }
    if (!replyText.trim()) return;

    try {
      const res = await commentService.addComment({
        storyId,
        content: replyText,
        parentId
      });
      if (res.success) {
        addToast('Reply added', 'success');
        setReplyToId(null);
        setReplyText('');
        fetchComments();
      }
    } catch (err) {
      addToast('Failed to post reply', 'error');
    }
  };

  const handleEditSubmit = async (commentId) => {
    if (!editText.trim()) return;
    try {
      const res = await commentService.editComment(commentId, editText);
      if (res.success) {
        addToast('Comment updated', 'success');
        setEditingId(null);
        fetchComments();
      }
    } catch (err) {
      addToast('Failed to update comment', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const res = await commentService.deleteComment(commentId);
      if (res.success) {
        addToast('Comment deleted', 'success');
        fetchComments();
      }
    } catch (err) {
      addToast('Failed to delete comment', 'error');
    }
  };

  return (
    <section className="pt-8 space-y-8 border-t border-sand-300 dark:border-charcoal-700">
      
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-terracotta-500" />
        <h3 className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
          Reader Reflections ({comments.length})
        </h3>
      </div>

      {/* New Comment Input */}
      {user ? (
        <form onSubmit={handlePostComment} className="flex gap-3">
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${user.username}`}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover border border-sand-300"
          />
          <div className="flex-1 space-y-2">
            <textarea
              rows="3"
              placeholder="Share your thoughts over coffee..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 text-sm focus:outline-none focus:border-terracotta-500 transition-colors"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium shadow-cozy flex items-center gap-2 transition-all"
              >
                <span>Post Comment</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="p-6 rounded-2xl bg-beige-100 dark:bg-charcoal-800 text-center space-y-2">
          <p className="text-sm text-charcoal-600 dark:text-cream-300">
            Sign in to share your thoughts and reply to fellow readers.
          </p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {loading ? (
          <p className="text-xs text-charcoal-500 animate-pulse">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-charcoal-500 italic">No reflections yet. Be the first to start the conversation!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="space-y-4">
              
              {/* Main Comment */}
              <div className="p-4 rounded-2xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-200 dark:border-charcoal-700 space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={comment.user_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${comment.user_username}`}
                      alt={comment.user_name}
                      className="w-7 h-7 rounded-full object-cover border border-sand-300"
                    />
                    <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100">
                      {comment.user_name}
                    </span>
                    <span className="text-[10px] text-charcoal-400">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {user && (user.id === comment.user_id || user.role === 'admin') && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditText(comment.content);
                        }}
                        className="text-xs text-charcoal-400 hover:text-coffee-900"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-xs text-charcoal-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {editingId === comment.id ? (
                  <div className="space-y-2 pt-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingId(null)} className="text-xs">Cancel</button>
                      <button onClick={() => handleEditSubmit(comment.id)} className="text-xs font-bold text-terracotta-600">Save</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-charcoal-700 dark:text-cream-200 leading-relaxed font-sans pl-9">
                    {comment.content}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => {
                      setReplyToId(replyToId === comment.id ? null : comment.id);
                      setReplyText('');
                    }}
                    className="text-[11px] font-medium text-terracotta-600 flex items-center gap-1 hover:underline"
                  >
                    <Reply className="w-3 h-3" /> Reply
                  </button>
                </div>
              </div>

              {/* Reply Form */}
              {replyToId === comment.id && (
                <div className="pl-8 flex gap-2">
                  <CornerDownRight className="w-4 h-4 text-terracotta-400 mt-2" />
                  <input
                    type="text"
                    placeholder="Write a reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-sand-300 focus:outline-none"
                  />
                  <button
                    onClick={() => handlePostReply(comment.id)}
                    className="px-3 py-1.5 rounded-xl bg-terracotta-500 text-white text-xs font-medium"
                  >
                    Send
                  </button>
                </div>
              )}

              {/* Nested Replies */}
              {comment.replies && comment.replies.map((reply) => (
                <div key={reply.id} className="pl-8 flex items-start gap-2">
                  <CornerDownRight className="w-4 h-4 text-sand-400 mt-2 shrink-0" />
                  <div className="flex-1 p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700/60 border border-sand-200 dark:border-charcoal-700 space-y-1">
                    <div className="flex items-center gap-2">
                      <img
                        src={reply.user_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${reply.user_username}`}
                        alt={reply.user_name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100">{reply.user_name}</span>
                    </div>
                    <p className="text-xs text-charcoal-700 dark:text-cream-200 pl-8">{reply.content}</p>
                  </div>
                </div>
              ))}

            </div>
          ))
        )}
      </div>

    </section>
  );
}
