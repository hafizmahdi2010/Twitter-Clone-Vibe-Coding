import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Tweet from '../components/Tweet';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      performSearch(q);
    }
  }, [searchParams]);

  const performSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const [postsResponse, usersResponse] = await Promise.all([
        axios.get(`http://localhost:3000/tweets/search/${encodeURIComponent(searchQuery)}`),
        axios.get(`http://localhost:3000/users/search/${encodeURIComponent(searchQuery)}`)
      ]);

      setPosts(postsResponse.data);
      setUsers(usersResponse.data);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query });
      performSearch(query);
    }
  };

  const handleLike = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/like`);
      setPosts(posts => posts.map(tweet =>
        tweet._id === tweetId
          ? { ...tweet, likes: response.data.isLiked ? [...tweet.likes, currentUser.id] : tweet.likes.filter(id => id !== currentUser.id) }
          : tweet
      ));
      return response.data;
    } catch (error) {
      console.error('Error liking tweet:', error);
      throw error;
    }
  };

  const handleRetweet = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/retweet`);
      setPosts(posts => posts.map(tweet =>
        tweet._id === tweetId
          ? { ...tweet, retweets: response.data.isRetweeted ? [...tweet.retweets, currentUser.id] : tweet.retweets.filter(id => id !== currentUser.id) }
          : tweet
      ));
      return response.data;
    } catch (error) {
      console.error('Error retweeting:', error);
      throw error;
    }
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

  const tabs = [
    { id: 'posts', label: 'Posts', count: posts.length },
    { id: 'accounts', label: 'Accounts', count: users.length }
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] fixed left-0 top-0 h-full z-20">
        <div className="p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">Twitter Clone</h2>
          <nav className="space-y-2">
            <button
              onClick={() => navigate('/home')}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Home</span>
            </button>
            <button
              onClick={() => navigate('/search')}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left bg-[var(--accent-primary)] text-white rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Search</span>
            </button>
            <button
              onClick={() => navigate(`/profile/${currentUser.username}`)}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Profile</span>
            </button>
            <button
              onClick={() => navigate('/saved-posts')}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <span>Saved Posts</span>
            </button>
          </nav>
        </div>
        <div className="absolute bottom-6 left-6 right-6">
          <Button
            onClick={() => {}}
            variant="outline"
            className="w-full border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center">
            <form onSubmit={handleSearch} className="flex-1">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Twitter"
                className="w-full bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--input-text)]"
              />
            </form>
          </div>
        </header>

      {/* Tabs */}
      <div className="border-b border-[var(--border-primary)]">
        <div className="max-w-2xl mx-auto flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 text-center border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-secondary)]'
              }`}
            >
              <span className="font-medium">{tab.label}</span>
              {tab.count > 0 && (
                <span className="ml-2 text-sm">({tab.count})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
          </div>
        ) : (
          <>
            {activeTab === 'posts' && (
              <div>
                {posts.length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-secondary)]">
                    No posts found for "{query}"
                  </div>
                ) : (
                  posts.map((tweet) => (
                    <Tweet
                      key={tweet._id}
                      tweet={tweet}
                      onLike={handleLike}
                      onRetweet={handleRetweet}
                      onReply={() => {}}
                      onSave={handleSave}
                      currentUserId={currentUser?.id}
                    />
                  ))
                )}
              </div>
            )}

            {activeTab === 'accounts' && (
              <div>
                {users.length === 0 ? (
                  <div className="text-center py-8 text-[var(--text-secondary)]">
                    No accounts found for "{query}"
                  </div>
                ) : (
                  users.map((user) => (
                    <div
                      key={user._id}
                      onClick={() => navigate(`/profile/${user.username}`)}
                      className="border-b border-[var(--border-primary)] p-4 hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-[var(--accent-primary)] rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                          {user.profilePicture ? (
                            <img
                              src={`http://localhost:3000${user.profilePicture}`}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            user.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-1">
                            <h3 className="font-bold text-[var(--text-primary)]">{user.name}</h3>
                            <span className="text-[var(--text-secondary)]">@{user.username}</span>
                          </div>
                          {user.bio && (
                            <p className="text-[var(--text-secondary)] text-sm mt-1">{user.bio}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
      </div>
    </div>
  );
};

export default Search;