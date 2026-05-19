import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Tweet from '../components/Tweet';
import Suggestions from '../components/Suggestions';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Profile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [userTweets, setUserTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    website: ''
  });
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [coverPictureFile, setCoverPictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [coverPicturePreview, setCoverPicturePreview] = useState(null);
  const modalRef = useRef(null);

  const isOwnProfile = currentUser?.username === username;

  const fetchProfile = useCallback(async () => {
    try {
      const profileResponse = await axios.get(`http://localhost:3000/users/profile/${username}`);
      const profile = profileResponse.data;
      setProfileUser(profile);
      setFollowersCount(profile.followers?.length || 0);
      setFollowingCount(profile.following?.length || 0);

      if (!isOwnProfile && currentUser) {
        setIsFollowing(profile.followers?.some(follower => follower._id === currentUser.id) || false);
      }

      const tweetsResponse = await axios.get(`http://localhost:3000/users/${profile._id}/tweets`);
      setUserTweets(tweetsResponse.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  }, [username, currentUser, isOwnProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Focus management for modal
  useEffect(() => {
    if (showEditModal) {
      modalRef.current?.focus();
    }
  }, [showEditModal]);

  const handleFollow = async () => {
    try {
      const response = await axios.post(`http://localhost:3000/users/follow/${profileUser._id}`);
      setIsFollowing(response.data.isFollowing);
      setFollowersCount(response.data.followersCount);
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const handleEditProfile = () => {
    setEditForm({
      name: profileUser.name,
      bio: profileUser.bio || '',
      website: profileUser.website || ''
    });
    setProfilePictureFile(null);
    setCoverPictureFile(null);
    setProfilePicturePreview(null);
    setCoverPicturePreview(null);
    setShowEditModal(true);
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCloseModal();
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    setProfilePictureFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setProfilePicturePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setProfilePicturePreview(null);
    }
  };

  const handleCoverPictureChange = (e) => {
    const file = e.target.files[0];
    setCoverPictureFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setCoverPicturePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setCoverPicturePreview(null);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      // Update text fields
      if (editForm.name !== profileUser.name || editForm.bio !== (profileUser.bio || '') || editForm.website !== (profileUser.website || '')) {
        const response = await axios.put('http://localhost:3000/users/profile', editForm);
        setProfileUser(response.data.user);
      }

      // Upload profile picture
      if (profilePictureFile) {
        const formData = new FormData();
        formData.append('profilePicture', profilePictureFile);
        const response = await axios.post('http://localhost:3000/users/upload-profile-picture', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        setProfileUser(response.data.user);
      }

      // Upload cover picture
      if (coverPictureFile) {
        const formData = new FormData();
        formData.append('coverPicture', coverPictureFile);
        const response = await axios.post('http://localhost:3000/users/upload-cover-picture', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        setProfileUser(response.data.user);
      }

      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleLike = async (tweetId) => {
    try {
      const response = await axios.post(`http://localhost:3000/tweets/${tweetId}/like`);
      setUserTweets(tweets => tweets.map(tweet =>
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
      setUserTweets(tweets => tweets.map(tweet =>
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

  const handleDeleteTweet = async (tweetId) => {
    if (!window.confirm('Are you sure you want to delete this tweet?')) return;

    try {
      await axios.delete(`http://localhost:3000/tweets/${tweetId}`);
      setUserTweets(tweets => tweets.filter(tweet => tweet._id !== tweetId));
    } catch (error) {
      console.error('Error deleting tweet:', error);
    }
  };

  const handleEditTweet = (tweet) => {
    // For now, just navigate to tweet detail where they can edit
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--text-primary)]">User not found</div>
      </div>
    );
  }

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
              onClick={() => navigate(`/profile/${currentUser.username}`)}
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
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[var(--text-primary)] font-semibold truncate">{currentUser.name}</p>
              <p className="text-[var(--text-secondary)] text-sm truncate">@{currentUser.username}</p>
            </div>
          </div>
          <Button
            onClick={() => navigate('/logout')}
            variant="ghost"
            className="w-full text-left p-0 hover:bg-transparent text-[var(--text-primary)]"
          >
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 xl:mr-80">
        {/* Right Sidebar */}
        <aside className="w-80 border-l border-[var(--border-primary)] bg-[var(--bg-secondary)] fixed right-0 top-0 h-full z-20 hidden xl:block overflow-y-auto">
          <div className="p-6">
            <Suggestions />
          </div>
        </aside>
        {/* Header */}
        <header className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center">
            <Button
              onClick={() => navigate(-1)}
              variant="ghost"
              size="sm"
              className="mr-4 p-2 hover:bg-[var(--bg-hover)] rounded-full"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">{profileUser.name}</h1>
              <p className="text-[var(--text-secondary)] text-sm">{userTweets.length} posts</p>
            </div>
          </div>
        </header>

        {/* Profile Header */}
        <div className="border-b border-[var(--border-primary)]">
          {/* Cover Photo */}
          <div className="h-48 lg:h-52 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-hover)] relative">
            {profileUser.coverPicture && (
              <img
                src={`http://localhost:3000${profileUser.coverPicture}`}
                alt="Cover"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Profile Info */}
          <div className="px-4 lg:px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start -mt-16 lg:-mt-20 mb-4 gap-4">
              <div className="relative mx-auto sm:mx-0">
                <div className="w-32 h-32 lg:w-36 lg:h-36 bg-[var(--accent-primary)] rounded-full border-4 border-[var(--bg-primary)] flex items-center justify-center text-white text-4xl lg:text-5xl font-bold overflow-hidden">
                  {profileUser.profilePicture ? (
                    <img
                      src={`http://localhost:3000${profileUser.profilePicture}`}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    profileUser.name.charAt(0).toUpperCase()
                  )}
                </div>
                {isOwnProfile && (
                  <button
                    onClick={handleEditProfile}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-full border-2 border-[var(--bg-primary)] flex items-center justify-center text-white transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex justify-center sm:justify-end space-x-3">
                {/* Action Buttons */}
                <div className="flex space-x-2">
                  {/* Share Profile Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="p-2 border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      // You could add a toast notification here
                    }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                    </svg>
                  </Button>

                  {/* More Options Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="p-2 border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-full"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </Button>
                </div>

                {/* Main Action Button */}
                {isOwnProfile ? (
                  <Button
                    onClick={handleEditProfile}
                    variant="outline"
                    className="border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] px-6 py-2 rounded-full font-semibold"
                  >
                    Edit profile
                  </Button>
                ) : (
                  <div className="flex space-x-2">
                    {/* Message Button (if you want to add messaging later) */}
                    <Button
                      variant="outline"
                      className="border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] px-4 py-2 rounded-full"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 01-9 9c-2.31 0-4.4-.89-6-2.35L3 20l1.5-3.64A8.96 8.96 0 013 12a9 9 0 019-9c4.97 0 9 4.03 9 9z" />
                      </svg>
                    </Button>

                    {/* Follow/Unfollow Button */}
                    <Button
                      onClick={handleFollow}
                      className={`${isFollowing
                        ? 'bg-transparent border-2 border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                        : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white'
                      } px-6 py-2 rounded-full font-bold transition-all duration-200`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">{profileUser.name}</h2>
                <p className="text-[var(--text-secondary)] text-lg">@{profileUser.username}</p>
              </div>

              {profileUser.bio && (
                <p className="text-[var(--text-primary)] text-base leading-relaxed">{profileUser.bio}</p>
              )}

              {profileUser.website && (
                <a
                  href={profileUser.website.startsWith('http') ? profileUser.website : `https://${profileUser.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-primary)] hover:underline text-base inline-flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  {profileUser.website}
                </a>
              )}

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[var(--text-secondary)]">
                <button
                  className="flex items-center space-x-1 hover:underline transition-colors"
                  onClick={() => navigate(`/profile/${username}/following`)}
                >
                  <strong className="text-[var(--text-primary)]">{followingCount}</strong>
                  <span>Following</span>
                </button>
                <button
                  className="flex items-center space-x-1 hover:underline transition-colors"
                  onClick={() => navigate(`/profile/${username}/followers`)}
                >
                  <strong className="text-[var(--text-primary)]">{followersCount}</strong>
                  <span>Followers</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
          <div className="max-w-2xl mx-auto">
            <div className="flex">
              <button className="flex-1 py-4 text-center text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)] font-semibold hover:bg-[var(--bg-hover)] transition-colors">
                Posts
              </button>
              <button className="flex-1 py-4 text-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                Replies
              </button>
              <button className="flex-1 py-4 text-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                Media
              </button>
              <button className="flex-1 py-4 text-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                Likes
              </button>
            </div>
          </div>
        </div>

        {/* Tweets */}
        <div className="max-w-2xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
            </div>
          ) : userTweets.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">{isOwnProfile ? '🪶' : '📭'}</div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
                {isOwnProfile ? 'You haven\'t posted yet' : 'No posts yet'}
              </h2>
              <p className="text-[var(--text-secondary)] text-lg">
                {isOwnProfile ? 'Share your first thoughts with the world.' : 'When they post, their posts will appear here.'}
              </p>
            </div>
          ) : (
            userTweets.map((tweet) => (
              <Tweet
                key={tweet._id}
                tweet={tweet}
                onLike={handleLike}
                onRetweet={handleRetweet}
                onReply={() => {}}
                onSave={handleSave}
                onDelete={isOwnProfile ? handleDeleteTweet : undefined}
                onEdit={isOwnProfile ? handleEditTweet : undefined}
                currentUserId={currentUser?.id}
              />
            ))
          )}
        </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onKeyDown={handleKeyDown}
          onClick={handleCloseModal}
          tabIndex={-1}
        >
          <div
            ref={modalRef}
            className="bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header - Fixed */}
            <div className="flex items-center justify-between p-6 border-b border-[var(--border-primary)] flex-shrink-0">
              <div className="flex items-center space-x-3">
                <Button
                  onClick={handleCloseModal}
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-[var(--bg-hover)] rounded-full"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">Edit profile</h3>
              </div>
              <Button
                type="submit"
                form="edit-profile-form"
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white px-6 py-2 rounded-full font-bold"
              >
                Save
              </Button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="flex-1 overflow-y-auto">
              <form id="edit-profile-form" onSubmit={handleSaveProfile} className="p-6 space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Name
                </label>
                <Input
                  id="name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Bio
                </label>
                <textarea
                  id="bio"
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  maxLength="160"
                  rows="4"
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-[var(--accent-primary)] transition-colors resize-none"
                  placeholder="Tell us about yourself..."
                />
                <p className="text-[var(--text-secondary)] text-sm mt-2">{editForm.bio.length}/160</p>
              </div>

              <div>
                <label htmlFor="website" className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Website
                </label>
                <Input
                  id="website"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label htmlFor="profilePicture" className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
                  Profile picture
                </label>
                <div className="space-y-3">
                  {/* Current/Preview Profile Picture */}
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-[var(--accent-primary)] rounded-full border-2 border-[var(--border-primary)] flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                      {profilePicturePreview ? (
                        <img
                          src={profilePicturePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : profileUser.profilePicture ? (
                        <img
                          src={`http://localhost:3000${profileUser.profilePicture}`}
                          alt="Current"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        profileUser.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1">
                      <Input
                        id="profilePicture"
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePictureChange}
                        className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-white hover:file:bg-[var(--accent-hover)] cursor-pointer"
                      />
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Recommended: Square image, at least 400x400px
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="coverPicture" className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
                  Cover photo
                </label>
                <div className="space-y-3">
                  {/* Current/Preview Cover Picture */}
                  <div className="w-full h-32 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-hover)] rounded-lg border-2 border-[var(--border-primary)] overflow-hidden relative">
                    {coverPicturePreview ? (
                      <img
                        src={coverPicturePreview}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : profileUser.coverPicture ? (
                      <img
                        src={`http://localhost:3000${profileUser.coverPicture}`}
                        alt="Current Cover"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">No cover photo</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <Input
                      id="coverPicture"
                      type="file"
                      accept="image/*"
                      onChange={handleCoverPictureChange}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-white hover:file:bg-[var(--accent-hover)] cursor-pointer"
                    />
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Recommended: 1500x500px or larger
                    </p>
                  </div>
                </div>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};

export default Profile;