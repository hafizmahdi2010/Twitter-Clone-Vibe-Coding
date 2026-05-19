const express = require('express');
const Tweet = require('../models/Tweet');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Get all tweets (feed)
router.get('/', auth, async (req, res) => {
  try {
    const tweets = await Tweet.find()
      .populate('author', 'name username profilePicture')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(tweets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single tweet
router.get('/:id', auth, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id)
      .populate('author', 'name username profilePicture')
      .populate('replies', 'content author createdAt');
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }
    res.json(tweet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new tweet
router.post('/', auth, upload.array('images', 4), async (req, res) => {
  try {
    const { content } = req.body;
    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const tweet = new Tweet({
      content,
      images,
      author: req.userId
    });

    await tweet.save();

    // Add tweet to user's tweets array
    await User.findByIdAndUpdate(req.userId, {
      $push: { tweets: tweet._id }
    });

    const populatedTweet = await Tweet.findById(tweet._id)
      .populate('author', 'name username profilePicture');

    res.status(201).json(populatedTweet);
  } catch (error) {
    console.error('Error creating tweet:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update tweet (only by author)
router.put('/:id', auth, upload.array('images', 4), async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    if (tweet.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this tweet' });
    }

    const { content } = req.body;
    const newImages = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
    const existingImages = req.body.existingImages ? JSON.parse(req.body.existingImages) : [];

    tweet.content = content || tweet.content;
    tweet.images = [...existingImages, ...newImages];

    await tweet.save();
    await tweet.populate('author', 'name username profilePicture');

    res.json(tweet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete tweet (only by author)
router.delete('/:id', auth, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    if (tweet.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this tweet' });
    }

    // Remove tweet from user's tweets array
    await User.findByIdAndUpdate(req.userId, {
      $pull: { tweets: tweet._id }
    });

    await Tweet.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tweet deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like tweet
router.post('/:id/like', auth, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    const userId = req.userId;
    const isLiked = tweet.likes.includes(userId);

    if (isLiked) {
      // Unlike
      tweet.likes = tweet.likes.filter(id => id.toString() !== userId);
      await User.findByIdAndUpdate(userId, {
        $pull: { likedTweets: tweet._id }
      });
    } else {
      // Like
      tweet.likes.push(userId);
      await User.findByIdAndUpdate(userId, {
        $push: { likedTweets: tweet._id }
      });
    }

    await tweet.save();
    res.json({ likes: tweet.likes.length, isLiked: !isLiked });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Retweet
router.post('/:id/retweet', auth, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    const userId = req.userId;
    const isRetweeted = tweet.retweets.includes(userId);

    if (isRetweeted) {
      // Unretweet
      tweet.retweets = tweet.retweets.filter(id => id.toString() !== userId);
      await User.findByIdAndUpdate(userId, {
        $pull: { retweetedTweets: tweet._id }
      });
    } else {
      // Retweet
      tweet.retweets.push(userId);
      await User.findByIdAndUpdate(userId, {
        $push: { retweetedTweets: tweet._id }
      });
    }

    await tweet.save();
    res.json({ retweets: tweet.retweets.length, isRetweeted: !isRetweeted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get replies for a tweet
router.get('/:id/replies', auth, async (req, res) => {
  try {
    const replies = await Tweet.find({ replyTo: req.params.id })
      .populate('author', 'name username profilePicture')
      .sort({ createdAt: 1 });
    res.json(replies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reply to tweet
router.post('/:id/reply', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const parentTweet = await Tweet.findById(req.params.id);
    if (!parentTweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    const reply = new Tweet({
      content,
      author: req.userId,
      replyTo: req.params.id
    });

    await reply.save();

    // Add reply to parent tweet
    parentTweet.replies.push(reply._id);
    await parentTweet.save();

    // Add tweet to user's tweets
    await User.findByIdAndUpdate(req.userId, {
      $push: { tweets: reply._id }
    });

    const populatedReply = await Tweet.findById(reply._id)
      .populate('author', 'name username profilePicture');

    res.status(201).json(populatedReply);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search tweets
router.get('/search/:query', auth, async (req, res) => {
  try {
    const { query } = req.params;
    const tweets = await Tweet.find({
      content: { $regex: query, $options: 'i' }
    })
      .populate('author', 'name username profilePicture')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(tweets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save/unsave tweet
router.post('/:id/save', auth, async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    const userId = req.userId;
    const user = await User.findById(userId);
    const isSaved = user.savedPosts.includes(req.params.id);

    if (isSaved) {
      // Unsave
      user.savedPosts = user.savedPosts.filter(id => id.toString() !== req.params.id);
    } else {
      // Save
      user.savedPosts.push(req.params.id);
    }

    await user.save();
    res.json({ isSaved: !isSaved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get saved tweets
router.get('/saved/all', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('savedPosts');
    const tweets = await Tweet.find({ _id: { $in: user.savedPosts } })
      .populate('author', 'name username profilePicture')
      .sort({ createdAt: -1 });
    res.json(tweets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;