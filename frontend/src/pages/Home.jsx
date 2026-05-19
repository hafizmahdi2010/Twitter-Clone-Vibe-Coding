import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import Tweet from '../components/Tweet';
import ComposeTweet from '../components/ComposeTweet';
import Suggestions from '../components/Suggestions';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTweets();
  }, []);

  const fetchTweets = async () => {
    try {
      const response = await axios.get('http://localhost:3000/tweets');
      setTweets(response.data);
    } catch (error) {
      console.error('Error fetching tweets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTweet = async (formData) => {
    try {
      const response = await axios.post('http://localhost:3000/tweets', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setTweets([response.data, ...tweets]);
    } catch (error) {
      console.error('Error posting tweet:', error);
      throw error;
    }
  };

  const handleLike = async (tweetId) => {
    const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/like`);
    // Update the tweet in the state
    setTweets(tweets.map(tweet =>
      tweet._id === tweetId
        ? { ...tweet, likes: response.data.isLiked ? [...tweet.likes, user.id] : tweet.likes.filter(id => id !== user.id) }
        : tweet
    ));
    return response.data;
  };

  const handleRetweet = async (tweetId) => {
    const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/retweet`);
    setTweets(tweets.map(tweet =>
      tweet._id === tweetId
        ? { ...tweet, retweets: response.data.isRetweeted ? [...tweet.retweets, user.id] : tweet.retweets.filter(id => id !== user.id) }
        : tweet
    ));
    return response.data;
  };

  const handleReply = async (tweetId, content) => {
    const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/reply`, { content });
    // Optionally refresh tweets or update state
    fetchTweets();
  };

  const handleDeleteTweet = async (tweetId) => {
    if (!window.confirm('Are you sure you want to delete this tweet?')) return;

    try {
      await axios.delete(`http://localhost:3000/tweets/${tweetId}`);
      setTweets(tweets => tweets.filter(tweet => tweet._id !== tweetId));
    } catch (error) {
      console.error('Error deleting tweet:', error);
    }
  };

  const handleEditTweet = (tweet) => {
    // For now, navigate to tweet detail where they can edit
    navigate(`/tweet/${tweet._id}`);
  };

  const handleSave = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/save`);
      return response.data;
    } catch (error) {
      console.error('Error saving tweet:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex">
      {/* Left Sidebar */}
      <aside className="w-64 border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] fixed left-0 top-0 h-full z-20 hidden lg:block">
        <div className="p-6">
          {/* Logo */}
          <div className="mb-8">
            <svg className="w-8 h-8 text-[var(--accent-primary)]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <button
              onClick={() => navigate('/home')}
              className="w-full flex items-center space-x-4 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-xl">Home</span>
            </button>
            <button
              onClick={() => navigate('/search')}
              className="w-full flex items-center space-x-4 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-xl">Explore</span>
            </button>
            <button
              onClick={() => navigate(`/profile/${user.username}`)}
              className="w-full flex items-center space-x-4 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-xl">Profile</span>
            </button>
            <button
              onClick={() => navigate('/saved-posts')}
              className="w-full flex items-center space-x-4 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <span className="text-xl">Bookmarks</span>
            </button>
          </nav>

          {/* Tweet Button */}
          <div className="mt-6">
            <Button
              className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-bold py-3 rounded-full text-lg"
              onClick={() => document.querySelector('[data-compose-trigger]')?.click()}
            >
              Tweet
            </Button>
          </div>
        </div>

        {/* User Profile Section */}
        <div className="absolute bottom-6 left-6 right-6 p-4 bg-[var(--bg-tertiary)] rounded-2xl">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)] rounded-full flex items-center justify-center text-white font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[var(--text-primary)] font-semibold truncate">{user.name}</p>
              <p className="text-[var(--text-secondary)] text-sm truncate">@{user.username}</p>
            </div>
          </div>
          <Button
            onClick={logout}
            variant="ghost"
            className="w-full text-left p-0 hover:bg-transparent text-[var(--text-primary)]"
          >
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 xl:mr-80">
        {/* Header */}
        <header className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Home</h1>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] rounded-full transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-[var(--border-primary)]">
              <button className="flex-1 py-4 text-center text-[var(--accent-primary)] border-b-2 border-[var(--accent-primary)] font-semibold">
                For you
              </button>
              <button className="flex-1 py-4 text-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                Following
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto">
          {/* Tweet Composer */}
          <ComposeTweet onTweet={handleTweet} user={user} />

          {/* Tweet Feed */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
            </div>
          ) : (
            <div>
              {tweets.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🕊️</div>
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Welcome to Vibecoding</h2>
                  <p className="text-[var(--text-secondary)] text-lg mb-6">This is the best place to share your thoughts and connect with others.</p>
                  <Button
                    className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white px-8 py-3 rounded-full font-semibold"
                    onClick={() => document.querySelector('[data-compose-trigger]')?.click()}
                  >
                    Write your first tweet
                  </Button>
                </div>
              ) : (
                tweets.map((tweet) => (
                  <Tweet
                    key={tweet._id}
                    tweet={tweet}
                    onLike={handleLike}
                    onRetweet={handleRetweet}
                    onReply={handleReply}
                    onDelete={handleDeleteTweet}
                    onEdit={handleEditTweet}
                    onSave={handleSave}
                    currentUserId={user.id}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <aside className="w-80 border-l border-[var(--border-primary)] bg-[var(--bg-secondary)] fixed right-0 top-0 h-full z-20 hidden xl:block overflow-y-auto">
        <div className="p-6">
          <Suggestions />
        </div>
      </aside>
    </div>
  );
};

export default Home;