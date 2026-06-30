import { seedIssues, seedUsers } from './seedData';

// Initialize LocalStorage Database if empty
const getLocalDB = () => {
  let issues = localStorage.getItem('hero_issues');
  let users = localStorage.getItem('hero_users');

  if (!issues) {
    localStorage.setItem('hero_issues', JSON.stringify(seedIssues));
    issues = JSON.stringify(seedIssues);
  }
  if (!users) {
    localStorage.setItem('hero_users', JSON.stringify(seedUsers));
    users = JSON.stringify(seedUsers);
  }

  return {
    issues: JSON.parse(issues),
    users: JSON.parse(users)
  };
};

const saveLocalDB = (db) => {
  localStorage.setItem('hero_issues', JSON.stringify(db.issues));
  localStorage.setItem('hero_users', JSON.stringify(db.users));
};

// Keyword AI classification rules
const runLocalAI = (description) => {
  const desc = (description || '').toLowerCase();
  
  let category = 'Public Infrastructure Issues';
  let priority = 'Medium';
  let severity = 'Moderate';
  let department = 'Municipal Corporation';

  if (desc.includes('pothole') || desc.includes('road') || desc.includes('asphalt') || desc.includes('street damage')) {
    category = 'Potholes';
    priority = 'High';
    severity = 'Severe';
    department = 'Road Maintenance';
  } else if (desc.includes('garbage') || desc.includes('trash') || desc.includes('waste') || desc.includes('dumping')) {
    category = desc.includes('dumping') ? 'Illegal Dumping' : 'Garbage';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Sanitation';
  } else if (desc.includes('leak') || desc.includes('water') || desc.includes('pipe') || desc.includes('burst')) {
    category = 'Water Leakage';
    priority = 'High';
    severity = 'Severe';
    department = 'Water Department';
  } else if (desc.includes('light') || desc.includes('streetlight') || desc.includes('dark') || desc.includes('bulb')) {
    category = 'Broken Streetlights';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Electricity Department';
  } else if (desc.includes('drain') || desc.includes('clog') || desc.includes('sewer') || desc.includes('overflow')) {
    category = 'Drainage Problems';
    priority = 'High';
    severity = 'Severe';
    department = 'Water Department';
  } else if (desc.includes('signal') || desc.includes('traffic') || desc.includes('stoplight')) {
    category = 'Traffic Signals';
    priority = 'High';
    severity = 'Severe';
    department = 'Electricity Department';
  } else if (desc.includes('tree') || desc.includes('branch') || desc.includes('fallen')) {
    category = 'Fallen Trees';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Municipal Corporation';
  }

  return {
    category,
    priority,
    severity,
    department,
    confidence: 0.92,
    summary: description.slice(0, 40) + '...'
  };
};

// Check if we should use mock interceptor
const isStaticFirebaseHosting = window.location.hostname.includes('web.app') || 
                               window.location.hostname.includes('firebaseapp.com') ||
                               localStorage.getItem('force_mock_mode') === 'true';

if (isStaticFirebaseHosting || window.location.port === '') {
  console.warn('⚠️ Community Hero running in Static Client-side Cloud Mode (No Backend Connection required).');

  const originalFetch = window.fetch;

  window.fetch = async function (url, options) {
    const urlStr = typeof url === 'string' ? url : url.url;

    // Only intercept requests going to /api/
    if (urlStr.startsWith('/api')) {
      const db = getLocalDB();
      const method = (options?.method || 'GET').toUpperCase();
      
      try {
        // 1. GET /api/stats/dashboard
        if (urlStr.includes('/api/stats/dashboard')) {
          const metrics = {
            totalIssues: db.issues.length,
            resolved: db.issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length,
            pending: db.issues.filter(i => i.status === 'Reported' || i.status === 'Assigned' || i.status === 'In Progress').length,
            verified: db.issues.filter(i => i.status !== 'Reported').length,
            resolutionRate: Math.round((db.issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length / db.issues.length) * 100) || 0,
            averageResolutionTime: '3.4 days'
          };
          
          const sortedUsers = [...db.users].sort((a, b) => b.points - a.points).slice(0, 3);

          return new Response(JSON.stringify({
            metrics,
            leaderboardPreview: sortedUsers
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }

        // 2. POST /api/issues/analyze
        if (urlStr.includes('/api/issues/analyze') && method === 'POST') {
          // Parse multipart form
          const body = options.body;
          let description = '';
          if (body instanceof FormData) {
            description = body.get('description') || '';
          }
          const analysis = runLocalAI(description);
          return new Response(JSON.stringify(analysis), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }

        // 3. POST /api/issues (Submit new issue)
        if (urlStr === '/api/issues' && method === 'POST') {
          const body = options.body;
          let newIssue = {};

          if (body instanceof FormData) {
            newIssue = {
              id: 'issue_' + Date.now(),
              title: body.get('title'),
              description: body.get('description'),
              category: body.get('category'),
              priority: body.get('priority'),
              severity: body.get('severity'),
              department: body.get('department'),
              location: body.get('location'),
              latitude: parseFloat(body.get('latitude')),
              longitude: parseFloat(body.get('longitude')),
              status: 'Reported',
              image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80',
              reporter: {
                uid: body.get('reporterUid'),
                displayName: body.get('reporterName')
              },
              votes: [],
              verificationCount: 0,
              verifications: [],
              commentsCount: 0,
              commentsList: [],
              createdAt: new Date().toISOString()
            };
          }

          db.issues.unshift(newIssue);

          // Add points to user
          const reporterUid = newIssue.reporter?.uid;
          if (reporterUid) {
            const userIndex = db.users.findIndex(u => u.uid === reporterUid);
            if (userIndex !== -1) {
              db.users[userIndex].points += 50;
              if (!db.users[userIndex].badges.includes('civic_starter')) {
                db.users[userIndex].badges.push('civic_starter');
              }
            }
          }

          saveLocalDB(db);
          return new Response(JSON.stringify(newIssue), { status: 201, headers: { 'Content-Type': 'application/json' } });
        }

        // 4. GET /api/issues
        if (urlStr.startsWith('/api/issues') && method === 'GET' && !urlStr.includes('/vote') && !urlStr.includes('/verify') && !urlStr.includes('/comments') && !urlStr.includes('/status')) {
          // Parse queries manually
          const urlObj = new URL(urlStr, window.location.origin);
          const search = urlObj.searchParams.get('search') || '';
          const categoryQuery = urlObj.searchParams.get('category') || '';
          const priorityQuery = urlObj.searchParams.get('priority') || '';
          const statusQuery = urlObj.searchParams.get('status') || '';
          const reporterQuery = urlObj.searchParams.get('reporter') || '';

          // If detail path (e.g. /api/issues/issue_123)
          const segments = urlObj.pathname.split('/');
          const lastSegment = segments[segments.length - 1];
          if (lastSegment !== 'issues') {
            const issueId = lastSegment;
            const issue = db.issues.find(i => i.id === issueId);
            if (issue) {
              return new Response(JSON.stringify(issue), { status: 200, headers: { 'Content-Type': 'application/json' } });
            } else {
              return new Response(JSON.stringify({ error: 'Issue not found' }), { status: 404 });
            }
          }

          let filtered = [...db.issues];
          if (search) {
            const q = search.toLowerCase();
            filtered = filtered.filter(i => 
              i.title.toLowerCase().includes(q) || 
              i.description.toLowerCase().includes(q) || 
              i.location.toLowerCase().includes(q)
            );
          }
          if (categoryQuery) {
            filtered = filtered.filter(i => i.category === categoryQuery);
          }
          if (priorityQuery) {
            filtered = filtered.filter(i => i.priority === priorityQuery);
          }
          if (statusQuery) {
            filtered = filtered.filter(i => i.status === statusQuery);
          }
          if (reporterQuery) {
            filtered = filtered.filter(i => i.reporter?.uid === reporterQuery);
          }

          return new Response(JSON.stringify(filtered), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }

        // 5. POST /api/issues/:id/vote
        if (urlStr.includes('/vote') && method === 'POST') {
          const issueId = urlStr.split('/')[3];
          const { uid } = JSON.parse(options.body);

          const issueIndex = db.issues.findIndex(i => i.id === issueId);
          if (issueIndex !== -1) {
            const votes = db.issues[issueIndex].votes || [];
            if (votes.includes(uid)) {
              // remove upvote
              db.issues[issueIndex].votes = votes.filter(id => id !== uid);
            } else {
              db.issues[issueIndex].votes.push(uid);
              // Give points to user
              const uIdx = db.users.findIndex(u => u.uid === uid);
              if (uIdx !== -1) db.users[uIdx].points += 5;
            }
            saveLocalDB(db);
            return new Response(JSON.stringify(db.issues[issueIndex]), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        }

        // 6. POST /api/issues/:id/verify
        if (urlStr.includes('/verify') && method === 'POST') {
          const issueId = urlStr.split('/')[3];
          const { uid, displayName, type } = JSON.parse(options.body);

          const issueIndex = db.issues.findIndex(i => i.id === issueId);
          if (issueIndex !== -1) {
            const verifications = db.issues[issueIndex].verifications || [];
            if (!verifications.some(v => v.uid === uid)) {
              verifications.push({ uid, displayName, type, createdAt: new Date().toISOString() });
              db.issues[issueIndex].verifications = verifications;
              db.issues[issueIndex].verificationCount = verifications.length;

              // Automatically shift status to Verified at 3 verifications
              if (verifications.length >= 3 && db.issues[issueIndex].status === 'Reported') {
                db.issues[issueIndex].status = 'Verified';
              }

              // Give points to validator
              const uIdx = db.users.findIndex(u => u.uid === uid);
              if (uIdx !== -1) {
                db.users[uIdx].points += 15;
                if (!db.users[uIdx].badges.includes('eagle_eye')) {
                  db.users[uIdx].badges.push('eagle_eye');
                }
              }
            }
            saveLocalDB(db);
            return new Response(JSON.stringify(db.issues[issueIndex]), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        }

        // 7. POST /api/issues/:id/comments
        if (urlStr.includes('/comments') && method === 'POST') {
          const issueId = urlStr.split('/')[3];
          const { authorUid, authorName, content } = JSON.parse(options.body);

          const issueIndex = db.issues.findIndex(i => i.id === issueId);
          if (issueIndex !== -1) {
            const comments = db.issues[issueIndex].commentsList || [];
            const newComment = {
              id: 'c_' + Date.now(),
              author: { displayName: authorName, uid: authorUid },
              content,
              createdAt: new Date().toISOString()
            };
            comments.push(newComment);
            db.issues[issueIndex].commentsList = comments;
            db.issues[issueIndex].commentsCount = comments.length;

            // Award points for comment
            const uIdx = db.users.findIndex(u => u.uid === authorUid);
            if (uIdx !== -1) {
              db.users[uIdx].points += 10;
              if (!db.users[uIdx].badges.includes('top_verifier')) {
                db.users[uIdx].badges.push('top_verifier');
              }
            }

            saveLocalDB(db);
            return new Response(JSON.stringify(newComment), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        }

        // 8. PATCH /api/issues/:id/status (Admin updates)
        if (urlStr.includes('/status') && method === 'PATCH') {
          const issueId = urlStr.split('/')[3];
          const { status, department } = JSON.parse(options.body);

          const issueIndex = db.issues.findIndex(i => i.id === issueId);
          if (issueIndex !== -1) {
            db.issues[issueIndex].status = status;
            db.issues[issueIndex].department = department;
            saveLocalDB(db);
            return new Response(JSON.stringify(db.issues[issueIndex]), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        }

        // 9. GET /api/stats/insights
        if (urlStr.includes('/api/stats/insights')) {
          return new Response(JSON.stringify({
            healthScore: 78,
            riskSummary: "Potholes and broken streetlights represent 65% of regional safety logs. Area risks are concentrated around Mission Street.",
            govActions: "1. Prioritize pothole repairs near 24th and Mission.\n2. Re-lamp streetlights along 16th corridor.",
            nextHotspots: "Predicting elevated traffic signal failure density along central market blocks within 14 days."
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }

        // 10. GET /api/users/leaderboard
        if (urlStr.includes('/api/users/leaderboard')) {
          const sorted = [...db.users].sort((a, b) => b.points - a.points);
          return new Response(JSON.stringify(sorted), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }

        // 11. GET /api/users/:uid
        if (urlStr.startsWith('/api/users/')) {
          const uid = urlStr.split('/')[3];
          const user = db.users.find(u => u.uid === uid);
          if (user) {
            return new Response(JSON.stringify(user), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        }

        // Fallback 404
        return new Response(JSON.stringify({ error: 'Endpoint not simulated client-side' }), { status: 404 });
        
      } catch (err) {
        console.error('Local mock interceptor crash:', err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
      }
    }

    return originalFetch.apply(this, arguments);
  };
}
