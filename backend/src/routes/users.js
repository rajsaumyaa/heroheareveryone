import express from 'express';
import { getUsers, createOrUpdateUser } from '../services/db.js';

const router = express.Router();

// GET Leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await getUsers();
    
    // Sort users by points descending
    const rankedUsers = [...users]
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .map((u, idx) => ({
        rank: idx + 1,
        uid: u.uid,
        displayName: u.displayName || 'Citizen Hero',
        photoURL: u.photoURL || '',
        points: u.points || 0,
        badges: u.badges || []
      }));

    return res.json(rankedUsers);
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET profile
router.get('/profile/:uid', async (req, res) => {
  try {
    const users = await getUsers();
    const user = users.find(u => u.uid === req.params.uid);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error('Failed to get profile:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST register or update user profile
router.post('/profile', async (req, res) => {
  try {
    const { uid, email, displayName, photoURL } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ error: 'UID and email are required' });
    }

    const user = await createOrUpdateUser({ uid, email, displayName, photoURL });
    return res.json(user);
  } catch (error) {
    console.error('Failed to update profile:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
