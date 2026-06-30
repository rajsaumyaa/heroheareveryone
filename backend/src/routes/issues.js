import express from 'express';
import multer from 'multer';
import { 
  getIssues, 
  getIssueById, 
  createIssue, 
  updateIssue, 
  getComments, 
  createComment, 
  awardUserPoints 
} from '../services/db.js';
import { analyzeIssue } from '../services/geminiService.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Analyze description + image with Gemini
router.post('/analyze', upload.single('image'), async (req, res) => {
  try {
    const { description } = req.body;
    let fileBuffer = null;
    let mimeType = null;

    if (req.file) {
      fileBuffer = req.file.buffer;
      mimeType = req.file.mimetype;
    }

    if (!description && !fileBuffer) {
      return res.status(400).json({ error: 'Description or image is required for analysis' });
    }

    const analysis = await analyzeIssue(description || '', fileBuffer, mimeType);
    return res.json(analysis);
  } catch (error) {
    console.error('Failed to analyze issue:', error);
    return res.status(500).json({ error: 'AI analysis failed' });
  }
});

// Get all issues with filters
router.get('/', async (req, res) => {
  try {
    const issues = await getIssues();
    const { category, priority, status, search, reporter, period } = req.query;

    let filtered = [...issues];

    if (category) {
      filtered = filtered.filter(i => i.category === category);
    }
    if (priority) {
      filtered = filtered.filter(i => i.priority === priority);
    }
    if (status) {
      filtered = filtered.filter(i => i.status === status);
    }
    if (reporter) {
      filtered = filtered.filter(i => i.reporter?.uid === reporter);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(i => 
        i.title.toLowerCase().includes(q) || 
        i.description.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q)
      );
    }
    if (period) {
      const now = new Date();
      if (period === 'today') {
        const todayStr = now.toISOString().split('T')[0];
        filtered = filtered.filter(i => i.createdAt.startsWith(todayStr));
      } else if (period === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        filtered = filtered.filter(i => new Date(i.createdAt) >= oneWeekAgo);
      }
    }

    return res.json(filtered);
  } catch (error) {
    console.error('Failed to get issues:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single issue details
router.get('/:id', async (req, res) => {
  try {
    const issue = await getIssueById(req.params.id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }
    const comments = await getComments(req.params.id);
    return res.json({ ...issue, commentsList: comments });
  } catch (error) {
    console.error('Failed to get issue:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new issue
router.post('/', upload.single('imageFile'), async (req, res) => {
  try {
    const { 
      title, 
      description, 
      category, 
      priority, 
      severity, 
      department, 
      location, 
      latitude, 
      longitude, 
      reporterUid, 
      reporterName 
    } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ error: 'Title, description, and location are required' });
    }

    // Handle image file or use a default fallback from Unsplash based on category
    let imageUrl = req.body.image || ''; // Check if text image URL was passed
    if (req.file) {
      // In production, upload to Firebase Storage
      // For MVP/Mock, convert to base64 data URI to support offline display
      imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    if (!imageUrl) {
      // Fallback sample images based on category
      const imageMapping = {
        'Potholes': 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
        'Garbage': 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
        'Water Leakage': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        'Broken Streetlights': 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=800&q=80',
        'Road Damage': 'https://images.unsplash.com/photo-1598263185324-4b77c06563c3?auto=format&fit=crop&w=800&q=80',
        'Illegal Dumping': 'https://images.unsplash.com/photo-1605600611280-1a6b5a19ba0f?auto=format&fit=crop&w=800&q=80',
        'Drainage Problems': 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
        'Traffic Signals': 'https://images.unsplash.com/photo-1510935567341-a67b4ff44ee7?auto=format&fit=crop&w=800&q=80',
        'Fallen Trees': 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
        'Public Infrastructure Issues': 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=800&q=80'
      };
      imageUrl = imageMapping[category] || 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=800&q=80';
    }

    const newIssue = {
      title,
      description,
      category: category || 'Public Infrastructure Issues',
      priority: priority || 'Medium',
      severity: severity || 'Moderate',
      department: department || 'Municipal Corporation',
      status: 'Reported',
      image: imageUrl,
      location,
      latitude: parseFloat(latitude) || 37.7749,
      longitude: parseFloat(longitude) || -122.4194,
      reporter: {
        uid: reporterUid || 'anonymous_user',
        displayName: reporterName || 'Anonymous Citizen'
      },
      votes: [],
      commentsCount: 0,
      verificationCount: 0,
      verifications: []
    };

    const created = await createIssue(newIssue);

    // Award 50 points to reporter for reporting an issue
    if (reporterUid) {
      await awardUserPoints(reporterUid, 50, 'civic_starter');
    }

    return res.status(201).json(created);
  } catch (error) {
    console.error('Failed to create issue:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Upvote an issue
router.post('/:id/vote', async (req, res) => {
  try {
    const { uid } = req.body;
    if (!uid) {
      return res.status(400).json({ error: 'User UID is required' });
    }

    const issue = await getIssueById(req.params.id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const votes = issue.votes || [];
    let updatedVotes;
    let pointsAwarded = 0;

    if (votes.includes(uid)) {
      // Remove vote
      updatedVotes = votes.filter(v => v !== uid);
    } else {
      // Add vote
      updatedVotes = [...votes, uid];
      pointsAwarded = 5; // Award 5 points for voting
    }

    const updatedIssue = await updateIssue(req.params.id, { votes: updatedVotes });
    
    if (pointsAwarded > 0) {
      await awardUserPoints(uid, pointsAwarded);
    }

    return res.json(updatedIssue);
  } catch (error) {
    console.error('Failed to vote:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify an issue
router.post('/:id/verify', async (req, res) => {
  try {
    const { uid, displayName, type, comment } = req.body;
    if (!uid) {
      return res.status(400).json({ error: 'User UID is required' });
    }

    const issue = await getIssueById(req.params.id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const verifications = issue.verifications || [];
    // Check if user already verified
    if (verifications.some(v => v.uid === uid)) {
      return res.status(400).json({ error: 'You have already verified/flagged this issue' });
    }

    const newVerification = {
      uid,
      displayName: displayName || 'Citizen',
      type: type || 'verify', // 'verify' or 'duplicate'
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    const updatedVerifications = [...verifications, newVerification];
    const newStatus = (updatedVerifications.filter(v => v.type === 'verify').length >= 3 && issue.status === 'Reported') 
      ? 'Verified' 
      : issue.status;

    const updatedIssue = await updateIssue(req.params.id, { 
      verifications: updatedVerifications,
      verificationCount: updatedVerifications.length,
      status: newStatus
    });

    // Award 15 points to verifier
    await awardUserPoints(uid, 15, 'eagle_eye');

    return res.json(updatedIssue);
  } catch (error) {
    console.error('Failed to verify:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Add comment to an issue
router.post('/:id/comments', async (req, res) => {
  try {
    const { authorUid, authorName, authorPhoto, content } = req.body;
    if (!content || !authorUid) {
      return res.status(400).json({ error: 'Author UID and content are required' });
    }

    const issue = await getIssueById(req.params.id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const comment = await createComment({
      issueId: req.params.id,
      author: {
        uid: authorUid,
        displayName: authorName || 'Citizen',
        photoURL: authorPhoto || ''
      },
      content
    });

    // Award 10 points for participating in discussions
    await awardUserPoints(authorUid, 10);

    return res.status(201).json(comment);
  } catch (error) {
    console.error('Failed to add comment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update issue status (Admin only in production)
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, department } = req.body;
    const updateData = {};

    if (status) updateData.status = status;
    if (department) updateData.department = department;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'Status or Department must be provided' });
    }

    const updated = await updateIssue(req.params.id, updateData);
    if (!updated) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    return res.json(updated);
  } catch (error) {
    console.error('Failed to update issue status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
