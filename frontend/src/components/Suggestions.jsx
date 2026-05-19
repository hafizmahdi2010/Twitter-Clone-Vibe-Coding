import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';

const Suggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      // For now, we'll mock some suggestions. In a real app, you'd fetch from the API
      const mockSuggestions = [
        {
          _id: '1',
          name: 'John Doe',
          username: 'johndoe',
          profilePicture: null,
          isFollowing: false
        },
        {
          _id: '2',
          name: 'Jane Smith',
          username: 'janesmith',
          profilePicture: null,
          isFollowing: false
        },
        {
          _id: '3',
          name: 'Tech Guru',
          username: 'techguru',
          profilePicture: null,
          isFollowing: false
        }
      ];
      setSuggestions(mockSuggestions);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      // Mock follow functionality
      setSuggestions(suggestions.map(suggestion =>
        suggestion._id === userId
          ? { ...suggestion, isFollowing: !suggestion.isFollowing }
          : suggestion
      ));
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const trendingTopics = [
    { topic: '#ReactJS', posts: '12.5K posts' },
    { topic: '#WebDev', posts: '8.2K posts' },
    { topic: '#JavaScript', posts: '15.1K posts' },
    { topic: '#CSS', posts: '6.8K posts' }
  ];

  return (
    <div className="space-y-6">
      {/* Who to Follow */}
      <div className="bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] p-4">
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">Who to follow</h3>
        <div className="space-y-3">
          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[var(--bg-tertiary)] rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[var(--bg-tertiary)] rounded w-3/4"></div>
                    <div className="h-3 bg-[var(--bg-tertiary)] rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            suggestions.map((suggestion) => (
              <div key={suggestion._id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-[var(--accent-primary)] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {suggestion.profilePicture ? (
                      <img
                        src={`http://localhost:3000${suggestion.profilePicture}`}
                        alt={suggestion.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      suggestion.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--text-primary)] font-semibold truncate">{suggestion.name}</p>
                    <p className="text-[var(--text-secondary)] text-sm truncate">@{suggestion.username}</p>
                  </div>
                </div>
                <Button
                  onClick={() => handleFollow(suggestion._id)}
                  className={`px-4 py-1 text-sm font-semibold rounded-full transition-all ${
                    suggestion.isFollowing
                      ? 'bg-transparent border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                      : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white'
                  }`}
                  size="sm"
                >
                  {suggestion.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </div>
            ))
          )}
        </div>
        <button className="text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] px-2 py-1 rounded-md text-sm font-medium mt-3 transition-colors">
          Show more
        </button>
      </div>

      {/* Trending Topics */}
      <div className="bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] p-4">
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">What's happening</h3>
        <div className="space-y-3">
          {trendingTopics.map((trend, index) => (
            <div key={index} className="hover:bg-[var(--bg-hover)] p-2 rounded-lg cursor-pointer transition-colors">
              <p className="text-[var(--text-primary)] font-semibold">{trend.topic}</p>
              <p className="text-[var(--text-secondary)] text-sm">{trend.posts}</p>
            </div>
          ))}
        </div>
        <button className="text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] px-2 py-1 rounded-md text-sm font-medium mt-3 transition-colors">
          Show more
        </button>
      </div>

      {/* Footer */}
      <div className="px-4 py-3">
        <div className="flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Cookie Policy</a>
          <a href="#" className="hover:underline">Accessibility</a>
          <a href="#" className="hover:underline">Ads info</a>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-2">© 2026 Vibecoding.</p>
      </div>
    </div>
  );
};

export default Suggestions;