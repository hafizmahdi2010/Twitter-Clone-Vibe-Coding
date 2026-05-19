import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import Tweet from '../components/Tweet';
import axios from 'axios';

const TweetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tweet, setTweet] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [replying, setReplying] = useState(false);
  const [editingTweet, setEditingTweet] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editImages, setEditImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);

  const fetchTweetDetails = useCallback(async () => {
    try {
      const [tweetResponse, repliesResponse] = await Promise.all([
        axios.get(`http://localhost:3000/tweets/${id}`),
        axios.get(`http://localhost:3000/tweets/${id}/replies`)
      ]);
      setTweet(tweetResponse.data);
      setReplies(repliesResponse.data || []);
    } catch (error) {
      console.error('Error fetching tweet details:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTweetDetails();
  }, [fetchTweetDetails]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setReplying(true);
    try {
      await axios.post(`http://localhost:3000/tweets/${id}/reply`, { content: replyContent });
      setReplyContent('');
      fetchTweetDetails(); // Refresh to show new reply
    } catch (error) {
      console.error('Error posting reply:', error);
    } finally {
      setReplying(false);
    }
  };

  const handleEditTweet = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    try {
      const formData = new FormData();
      formData.append('content', editContent);
      formData.append('existingImages', JSON.stringify(editImages));

      // Add new image files
      newImageFiles.forEach((file) => {
        formData.append('images', file);
      });

      await axios.put(`http://localhost:3000/tweets/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Clean up object URLs
      newImageFiles.forEach(file => URL.revokeObjectURL(URL.createObjectURL(file)));

      setEditingTweet(false);
      setNewImageFiles([]);
      fetchTweetDetails(); // Refresh to show updated tweet
    } catch (error) {
      console.error('Error editing tweet:', error);
    }
  };

  const startEditing = () => {
    setEditContent(tweet?.content || '');
    setEditImages(tweet?.images || []);
    setNewImageFiles([]);
    setEditingTweet(true);
  };

  const handleNewImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setNewImageFiles(prev => [...prev, ...files]);
  };

  const removeExistingImage = (imageIndex) => {
    setEditImages(prev => prev.filter((_, idx) => idx !== imageIndex));
  };

  const removeNewImage = (fileIndex) => {
    setNewImageFiles(prev => prev.filter((_, idx) => idx !== fileIndex));
  };

  const handleDeleteTweet = async (tweetId) => {
    try {
      await axios.delete(`http://localhost:3000/tweets/${tweetId}`);
      navigate('/home'); // Navigate back to home after deleting
    } catch (error) {
      console.error('Error deleting tweet:', error);
    }
  };

  const handleLike = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/like`);
      // Update the specific tweet/reply in state
      if (tweet._id === tweetId) {
        setTweet(prev => ({
          ...prev,
          likes: response.data.isLiked
            ? [...prev.likes, user.id]
            : prev.likes.filter(id => id !== user.id)
        }));
      } else {
        setReplies(prev => prev.map(reply =>
          reply._id === tweetId
            ? {
                ...reply,
                likes: response.data.isLiked
                  ? [...reply.likes, user.id]
                  : reply.likes.filter(id => id !== user.id)
              }
            : reply
        ));
      }
      return response.data;
    } catch (error) {
      console.error('Error liking:', error);
      throw error;
    }
  };

  const handleRetweet = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/retweet`);
      if (tweet._id === tweetId) {
        setTweet(prev => ({
          ...prev,
          retweets: response.data.isRetweeted
            ? [...prev.retweets, user.id]
            : prev.retweets.filter(id => id !== user.id)
        }));
      } else {
        setReplies(prev => prev.map(reply =>
          reply._id === tweetId
            ? {
                ...reply,
                retweets: response.data.isRetweeted
                  ? [...reply.retweets, user.id]
                  : reply.retweets.filter(id => id !== user.id)
              }
            : reply
        ));
      }
      return response.data;
    } catch (error) {
      console.error('Error retweeting:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
      </div>
    );
  }

  if (!tweet) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--text-primary)]">Tweet not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Header */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] sticky top-0 z-10"
      >
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center">
          <Button
            onClick={() => navigate(-1)}
            variant="ghost"
            size="sm"
            className="mr-4 p-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Button>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Tweet</h1>
        </div>
      </motion.header>

      <div className="max-w-2xl mx-auto">
        {/* Main Tweet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative"
        >
          {tweet?.author?._id === user?.id && (
            <div className="absolute top-4 right-4 z-10 flex space-x-2">
              <Button
                onClick={editingTweet ? () => {
                  setEditingTweet(false);
                  // Clean up object URLs
                  newImageFiles.forEach(file => URL.revokeObjectURL(URL.createObjectURL(file)));
                  setNewImageFiles([]);
                } : startEditing}
                variant="outline"
                size="sm"
                className="bg-[var(--bg-secondary)] border-[var(--border-primary)]"
              >
                {editingTweet ? 'Cancel' : 'Edit'}
              </Button>
              <Button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this tweet?')) {
                    handleDeleteTweet(tweet._id);
                  }
                }}
                variant="outline"
                size="sm"
                className="bg-red-500 border-red-500 text-white hover:bg-red-600"
              >
                Delete
              </Button>
            </div>
          )}

          {editingTweet ? (
            <div className="border-b border-[var(--border-primary)] p-4">
              <form onSubmit={handleEditTweet}>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-transparent text-[var(--text-primary)] placeholder-[var(--text-secondary)] resize-none focus:outline-none text-lg mb-4"
                  rows="4"
                  maxLength="280"
                  placeholder="What's happening?"
                />

                {/* Existing Images */}
                {editImages.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Current Images:</h4>
                    <div className={`grid gap-2 ${editImages.length === 1 ? 'grid-cols-1 max-w-md' : 'grid-cols-2'}`}>
                      {editImages.map((image, index) => (
                        <div key={`existing-${index}`} className="relative group">
                          <img
                            src={`http://localhost:3000${image}`}
                            alt={`Existing ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border border-[var(--border-primary)]"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Images Preview */}
                {newImageFiles.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">New Images:</h4>
                    <div className={`grid gap-2 ${newImageFiles.length === 1 ? 'grid-cols-1 max-w-md' : 'grid-cols-2'}`}>
                      {newImageFiles.map((file, index) => (
                        <div key={`new-${index}`} className="relative group">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`New ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border border-[var(--border-primary)]"
                          />
                          <button
                            type="button"
                            onClick={() => removeNewImage(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Images Button */}
                <div className="mb-4">
                  <label htmlFor="image-upload" className="inline-flex items-center space-x-2 text-[var(--accent-primary)] hover:text-[var(--accent-hover)] cursor-pointer">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Add images</span>
                  </label>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleNewImageSelect}
                    className="hidden"
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditingTweet(false);
                      // Clean up object URLs
                      newImageFiles.forEach(file => URL.revokeObjectURL(URL.createObjectURL(file)));
                      setNewImageFiles([]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white"
                    disabled={!editContent.trim() && editImages.length === 0 && newImageFiles.length === 0}
                  >
                    Save
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <Tweet
              tweet={tweet}
              onLike={handleLike}
              onRetweet={handleRetweet}
              onReply={() => {}} // Disable inline reply, handled below
              currentUserId={user.id}
              showReplyButton={false} // Hide reply button in detailed view
            />
          )}
        </motion.div>

        {/* Reply Composer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="border-b border-[var(--border-primary)] p-4"
        >
          <form onSubmit={handleReply} className="space-y-4">
            <div className="flex space-x-4">
              <div className="w-10 h-10 bg-[var(--accent-primary)] rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Tweet your reply"
                  className="w-full bg-transparent text-[var(--text-primary)] placeholder-[var(--text-secondary)] resize-none focus:outline-none text-lg"
                  rows="3"
                  maxLength="280"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!replyContent.trim() || replying}
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white px-6"
              >
                {replying ? 'Replying...' : 'Reply'}
              </Button>
            </div>
          </form>
        </motion.div>

        {/* Replies/Comments Section */}
        <div className="divide-y divide-[var(--border-primary)]">
          {replies.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-secondary)]">
              No replies yet. Be the first to reply!
            </div>
          ) : (
            replies.map((reply) => (
              <motion.div
                key={reply._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="pl-4 border-l-2 border-[var(--border-primary)] ml-6"
              >
                <Tweet
                  tweet={reply}
                  onLike={handleLike}
                  onRetweet={handleRetweet}
                  onReply={() => {}}
                  currentUserId={user.id}
                  showReplyButton={false}
                  isReply={true}
                />
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TweetDetail;