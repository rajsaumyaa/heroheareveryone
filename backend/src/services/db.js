import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

let dbType = 'mock'; // 'firestore' or 'mock'
let firestoreDb = null;

const mockDbFile = path.resolve('src/data/db.json');

// Ensure directory and mock database file exist
const initMockDb = () => {
  const dir = path.dirname(mockDbFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(mockDbFile)) {
    fs.writeFileSync(mockDbFile, JSON.stringify({ issues: [], users: [], comments: [] }, null, 2));
  }
};

const getMockData = () => {
  initMockDb();
  try {
    const data = fs.readFileSync(mockDbFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return { issues: [], users: [], comments: [] };
  }
};

const saveMockData = (data) => {
  initMockDb();
  fs.writeFileSync(mockDbFile, JSON.stringify(data, null, 2));
};

// Attempt to load Firebase Admin SDK
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    firestoreDb = admin.firestore();
    dbType = 'firestore';
    console.log('Firebase Admin SDK initialized successfully. Using Firestore.');
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp();
    firestoreDb = admin.firestore();
    dbType = 'firestore';
    console.log('Firebase Admin SDK initialized using default credentials. Using Firestore.');
  } else {
    console.log('No Firebase credentials found. Falling back to local file-based database.');
    initMockDb();
  }
} catch (error) {
  console.error('Failed to initialize Firebase Admin SDK, falling back to local file DB:', error.message);
  initMockDb();
}

export const getDbConnection = () => {
  return {
    type: dbType,
    firestore: firestoreDb,
    mock: {
      getCollection: (collectionName) => {
        const data = getMockData();
        return data[collectionName] || [];
      },
      saveCollection: (collectionName, items) => {
        const data = getMockData();
        data[collectionName] = items;
        saveMockData(data);
      }
    }
  };
};

// Database CRUD Helpers
export const getIssues = async () => {
  const conn = getDbConnection();
  if (conn.type === 'firestore') {
    const snapshot = await conn.firestore.collection('issues').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else {
    return conn.mock.getCollection('issues').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

export const getIssueById = async (id) => {
  const conn = getDbConnection();
  if (conn.type === 'firestore') {
    const doc = await conn.firestore.collection('issues').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } else {
    const items = conn.mock.getCollection('issues');
    return items.find(item => item.id === id) || null;
  }
};

export const createIssue = async (issueData) => {
  const conn = getDbConnection();
  const id = issueData.id || `issue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const finalIssue = {
    id,
    ...issueData,
    createdAt: issueData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (conn.type === 'firestore') {
    await conn.firestore.collection('issues').doc(id).set(finalIssue);
    return finalIssue;
  } else {
    const items = conn.mock.getCollection('issues');
    items.push(finalIssue);
    conn.mock.saveCollection('issues', items);
    return finalIssue;
  }
};

export const updateIssue = async (id, updateData) => {
  const conn = getDbConnection();
  const updatedAt = new Date().toISOString();

  if (conn.type === 'firestore') {
    await conn.firestore.collection('issues').doc(id).update({ ...updateData, updatedAt });
    const doc = await conn.firestore.collection('issues').doc(id).get();
    return { id: doc.id, ...doc.data() };
  } else {
    const items = conn.mock.getCollection('issues');
    const idx = items.findIndex(item => item.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...updateData, updatedAt };
      conn.mock.saveCollection('issues', items);
      return items[idx];
    }
    return null;
  }
};

export const getComments = async (issueId) => {
  const conn = getDbConnection();
  if (conn.type === 'firestore') {
    const snapshot = await conn.firestore.collection('comments')
      .where('issueId', '==', issueId)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else {
    const items = conn.mock.getCollection('comments');
    return items.filter(item => item.issueId === issueId).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }
};

export const createComment = async (commentData) => {
  const conn = getDbConnection();
  const id = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const finalComment = {
    id,
    ...commentData,
    createdAt: new Date().toISOString()
  };

  if (conn.type === 'firestore') {
    await conn.firestore.collection('comments').doc(id).set(finalComment);
    // Increment commentsCount in issue
    await conn.firestore.collection('issues').doc(commentData.issueId).update({
      commentsCount: admin.firestore.FieldValue.increment(1)
    });
    return finalComment;
  } else {
    const comments = conn.mock.getCollection('comments');
    comments.push(finalComment);
    conn.mock.saveCollection('comments', comments);

    const issues = conn.mock.getCollection('issues');
    const idx = issues.findIndex(i => i.id === commentData.issueId);
    if (idx !== -1) {
      issues[idx].commentsCount = (issues[idx].commentsCount || 0) + 1;
      conn.mock.saveCollection('issues', issues);
    }
    return finalComment;
  }
};

export const getUsers = async () => {
  const conn = getDbConnection();
  if (conn.type === 'firestore') {
    const snapshot = await conn.firestore.collection('users').get();
    return snapshot.docs.map(doc => doc.data());
  } else {
    return conn.mock.getCollection('users');
  }
};

export const createOrUpdateUser = async (userData) => {
  const conn = getDbConnection();
  const uid = userData.uid;

  if (conn.type === 'firestore') {
    const userRef = conn.firestore.collection('users').doc(uid);
    const doc = await userRef.get();
    if (!doc.exists) {
      const newUser = {
        uid,
        email: userData.email,
        displayName: userData.displayName || 'Community Hero',
        photoURL: userData.photoURL || '',
        role: 'user',
        points: 0,
        badges: [],
        createdAt: new Date().toISOString()
      };
      await userRef.set(newUser);
      return newUser;
    } else {
      await userRef.update({
        displayName: userData.displayName || doc.data().displayName,
        photoURL: userData.photoURL || doc.data().photoURL
      });
      const updated = await userRef.get();
      return updated.data();
    }
  } else {
    const users = conn.mock.getCollection('users');
    const idx = users.findIndex(u => u.uid === uid);
    if (idx === -1) {
      const newUser = {
        uid,
        email: userData.email,
        displayName: userData.displayName || 'Community Hero',
        photoURL: userData.photoURL || '',
        role: 'user',
        points: 0,
        badges: [],
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      conn.mock.saveCollection('users', users);
      return newUser;
    } else {
      users[idx] = {
        ...users[idx],
        displayName: userData.displayName || users[idx].displayName,
        photoURL: userData.photoURL || users[idx].photoURL
      };
      conn.mock.saveCollection('users', users);
      return users[idx];
    }
  }
};

export const awardUserPoints = async (uid, pointsEarned, badgeName = null) => {
  const conn = getDbConnection();
  if (conn.type === 'firestore') {
    const userRef = conn.firestore.collection('users').doc(uid);
    const doc = await userRef.get();
    if (doc.exists) {
      const data = doc.data();
      const currentBadges = data.badges || [];
      const updates = {
        points: admin.firestore.FieldValue.increment(pointsEarned)
      };
      if (badgeName && !currentBadges.includes(badgeName)) {
        updates.badges = admin.firestore.FieldValue.arrayUnion(badgeName);
      }
      await userRef.update(updates);
    }
  } else {
    const users = conn.mock.getCollection('users');
    const idx = users.findIndex(u => u.uid === uid);
    if (idx !== -1) {
      users[idx].points = (users[idx].points || 0) + pointsEarned;
      if (badgeName && !users[idx].badges.includes(badgeName)) {
        users[idx].badges.push(badgeName);
      }
      conn.mock.saveCollection('users', users);
    }
  }
};
