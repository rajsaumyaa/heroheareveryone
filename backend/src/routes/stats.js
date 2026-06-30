import express from 'express';
import { getIssues, getUsers } from '../services/db.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Initialize Gemini client for insights
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Local mock AI Insights generator based on real stats
const generateLocalInsights = (issues) => {
  const total = issues.length;
  if (total === 0) {
    return {
      riskSummary: 'No reports filed yet. Start reporting to compile community insights.',
      commonProblems: 'None identified.',
      govActions: 'None recommended.',
      nextHotspots: 'None predicted.',
      healthScore: 100
    };
  }

  const pending = issues.filter(i => ['Reported', 'Verified', 'Assigned', 'In Progress'].includes(i.status)).length;
  const resolved = issues.filter(i => ['Resolved', 'Closed'].includes(i.status)).length;
  
  // Calculate health score: 60 base + 40 * (resolved / total)
  const healthScore = Math.round(60 + (40 * (resolved / total)));

  // Identify top categories
  const catCounts = {};
  issues.forEach(i => { catCounts[i.category] = (catCounts[i.category] || 0) + 1; });
  const topCategories = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);

  // Identify high-risk locations
  const locCounts = {};
  issues.forEach(i => {
    const mainStreet = i.location.split(',')[0];
    locCounts[mainStreet] = (locCounts[mainStreet] || 0) + 1;
  });
  const topLocs = Object.entries(locCounts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);

  return {
    riskSummary: `High-density concern zones identified around ${topLocs.join(' and ') || 'main streets'}. Special attention is needed for ${topCategories[0] || 'infrastructure'} issues, which make up the bulk of community reports in these areas.`,
    commonProblems: `1. Infrastructure Degradation: ${topCategories[0] || 'Civic'} failures account for the largest volume of issues. 2. Utility Failures: High rates of utility outages (like water leaks or streetlights) are causing localized safety concerns.`,
    govActions: `1. Schedule immediate sanitation and maintenance patrols in ${topLocs[0] || 'the core area'}. 2. Re-allocate departmental funding from the Municipal Corporation to Road Maintenance to speed up pothole resolution times.`,
    nextHotspots: `${topLocs[1] || 'Haight St'} is projected to see a 25% uptick in utility-related complaints next month based on nearby historical reports.`,
    healthScore
  };
};

router.get('/dashboard', async (req, res) => {
  try {
    const issues = await getIssues();
    const users = await getUsers();

    const totalIssues = issues.length;
    const resolved = issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length;
    const pending = totalIssues - resolved;
    const verified = issues.filter(i => i.status !== 'Reported').length;

    // Leaderboard preview (top 3 users)
    const leaderboardPreview = [...users]
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .slice(0, 3)
      .map(u => ({
        uid: u.uid,
        displayName: u.displayName,
        photoURL: u.photoURL,
        points: u.points || 0,
        badgesCount: u.badges ? u.badges.length : 0
      }));

    // Stats for charts: Category count
    const categoriesCount = {};
    issues.forEach(issue => {
      categoriesCount[issue.category] = (categoriesCount[issue.category] || 0) + 1;
    });

    const categoryData = Object.entries(categoriesCount).map(([name, value]) => ({
      name,
      value
    }));

    // Stats for charts: Status breakdown
    const statusCounts = {
      Reported: 0,
      Verified: 0,
      Assigned: 0,
      'In Progress': 0,
      Resolved: 0,
      Closed: 0
    };
    issues.forEach(issue => {
      if (statusCounts[issue.status] !== undefined) {
        statusCounts[issue.status]++;
      }
    });

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value
    }));

    // Resolution rate %
    const resolutionRate = totalIssues > 0 ? Math.round((resolved / totalIssues) * 100) : 0;

    return res.json({
      metrics: {
        totalIssues,
        resolved,
        pending,
        verified,
        resolutionRate,
        averageResolutionTime: '3.4 days' // Mock static stat
      },
      charts: {
        categoryData,
        statusData
      },
      leaderboardPreview
    });
  } catch (error) {
    console.error('Failed to compile stats:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET AI Insights
router.get('/insights', async (req, res) => {
  try {
    const issues = await getIssues();
    
    if (!genAI) {
      // Fallback to local heuristic generator
      const localInsights = generateLocalInsights(issues);
      return res.json(localInsights);
    }

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const issuesSummary = issues.map(i => ({
      category: i.category,
      location: i.location,
      status: i.status,
      priority: i.priority,
      createdAt: i.createdAt
    }));

    const prompt = `
You are an advanced urban planning AI engine. Analyze the following civic issues dataset and compile city intelligence.
Dataset: ${JSON.stringify(issuesSummary)}

Provide safety insights, predictions, and recommendations.
You MUST output ONLY a valid JSON object matching this schema:
{
  "riskSummary": "A concise paragraph summarizing major risks in neighborhoods (e.g. which streets have high crime, high potholes, or safety problems).",
  "commonProblems": "A list of the 2-3 most frequent civic infrastructural failures and their underlying causes.",
  "govActions": "A list of 2-3 actionable recommendations for the municipal corporation.",
  "nextHotspots": "A prediction of which neighborhoods or streets are likely to experience issues next and why.",
  "healthScore": number // An overall community safety health score (between 0 and 100)
}
`;

    const result = await model.generateContent([prompt]);
    const textResponse = result.response.text();
    const parsed = JSON.parse(textResponse.trim());
    return res.json(parsed);

  } catch (error) {
    console.error('Failed to generate AI insights, falling back to local model:', error);
    // Safe fallback
    const issues = await getIssues();
    const localInsights = generateLocalInsights(issues);
    return res.json(localInsights);
  }
});

export default router;
