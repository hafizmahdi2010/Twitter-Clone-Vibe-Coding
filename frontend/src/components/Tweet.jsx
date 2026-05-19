import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from './ui/Button';

const Tweet = ({ tweet, onLike, onRetweet, onReply, currentUserId, showReplyButton = true, isReply = false, onDelete, onEdit, onSave }) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(tweet.likes?.includes(currentUserId));
  const [isRetweeted, setIsRetweeted] = useState(tweet.retweets?.includes(currentUserId));
  const [isSaved, setIsSaved] = useState(false); // Will be managed by parent
  const [likesCount, setLikesCount] = useState(tweet.likes?.length || 0);
  const [retweetsCount, setRetweetsCount] = useState(tweet.retweets?.length || 0);
  const [showOptions, setShowOptions] = useState(false);

  const isAuthor = tweet.author?._id === currentUserId;

  const handleLike = async () => {
    try {
      const result = await onLike(tweet._id);
      setIsLiked(result.isLiked);
      setLikesCount(result.likes);
    } catch (error) {
      console.error('Error liking tweet:', error);
    }
  };

  const handleRetweet = async () => {
    try {
      const result = await onRetweet(tweet._id);
      setIsRetweeted(result.isRetweeted);
      setRetweetsCount(result.retweets);
    } catch (error) {
      console.error('Error retweeting:', error);
    }
  };

  const handleSave = async () => {
    try {
      const result = await onSave(tweet._id);
      setIsSaved(result.isSaved);
    } catch (error) {
      console.error('Error saving tweet:', error);
    }
  };



  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  const handleTweetClick = (e) => {
    // Don't navigate if clicking on action buttons
    if (e.target.closest('button')) return;
    navigate(`/tweet/${tweet._id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${isReply ? '' : 'p-4 border-b border-[var(--border-primary)]'} hover:bg-[var(--bg-hover)] transition-colors ${isReply ? 'cursor-default' : 'cursor-pointer'}`}
      onClick={!isReply ? handleTweetClick : undefined}
    >
      <div className="flex space-x-3">
        <div className="w-12 h-12 bg-[var(--accent-primary)] rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
          {tweet.author?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/profile/${tweet.author?.username}`);
              }}
              className="font-bold text-[var(--text-primary)] hover:underline truncate text-left"
            >
              {tweet.author?.name || 'Unknown'}
            </button>
            <span className="text-[var(--text-secondary)] truncate">
              @{tweet.author?.username || 'unknown'}
            </span>
            <span className="text-[var(--text-secondary)]">·</span>
            <span className="text-[var(--text-secondary)]">
              {formatDate(tweet.createdAt)}
            </span>
          </div>

          <p className="text-[var(--text-primary)] mb-3 whitespace-pre-wrap break-words">
            {tweet.content}
          </p>

          {/* Images */}
          {tweet.images && tweet.images.length > 0 && (
            <div className={`mb-3 ${tweet.images.length === 1 ? 'max-w-md' : 'grid grid-cols-2 gap-2'}`}>
              {tweet.images.map((image, index) => (
                <motion.img
                  key={index}
                  src={`http://localhost:3000${image}`}
                  alt={`Tweet image ${index + 1}`}
                  className={`rounded-lg border border-[var(--border-primary)] object-cover ${
                    tweet.images.length === 1 ? 'w-full max-h-96' : 'w-full h-48'
                  }`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                />
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between max-w-md">
            {showReplyButton && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/tweet/${tweet._id}`);
                }}
                className="flex items-center space-x-2 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors group"
              >
                <div className="p-2 rounded-full group-hover:bg-[var(--accent-light)] transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <span className="text-sm">{tweet.replies?.length || 0}</span>
              </button>
            )}

            <button
              onClick={handleRetweet}
              className={`flex items-center space-x-2 transition-colors group ${
                isRetweeted ? 'text-green-500' : 'text-[var(--text-secondary)] hover:text-green-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isRetweeted ? 'bg-green-500/10' : 'group-hover:bg-green-500/10'
              }`}>
                <svg className="w-5 h-5" fill={isRetweeted ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <span className="text-sm">{retweetsCount}</span>
            </button>

            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 transition-colors group ${
                isLiked ? 'text-red-500' : 'text-[var(--text-secondary)] hover:text-red-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isLiked ? 'bg-red-500/10' : 'group-hover:bg-red-500/10'
              }`}>
                <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <span className="text-sm">{likesCount}</span>
            </button>

            <button
              onClick={handleSave}
              className={`flex items-center space-x-2 transition-colors group ${
                isSaved ? 'text-blue-500' : 'text-[var(--text-secondary)] hover:text-blue-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isSaved ? 'bg-blue-500/10' : 'group-hover:bg-blue-500/10'
              }`}>
                <svg className="w-5 h-5" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
            </button>

            {isAuthor && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowOptions(!showOptions);
                  }}
                  className="p-2 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] rounded-full hover:bg-[var(--accent-light)] transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>

                {showOptions && (
                  <div className="absolute right-0 mt-2 w-48 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg shadow-lg z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit?.(tweet);
                        setShowOptions(false);
                      }}
                      className="w-full text-left px-4 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      Edit Tweet
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete?.(tweet._id);
                        setShowOptions(false);
                      }}
                      className="w-full text-left px-4 py-2 text-red-500 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      Delete Tweet
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>


        </div>
      </div>
    </motion.div>
  );
};

export default Tweet;