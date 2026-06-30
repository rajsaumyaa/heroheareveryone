import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  Users, 
  MapPin, 
  ShieldAlert,
  ArrowRight,
  Flame,
  Award
} from 'lucide-react';

export default function Dashboard() {
  const { user, refreshUserProfile } = useAuth();
  const [data, setData] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      refreshUserProfile(user.uid);
    }
    
    const fetchDashboardData = async () => {
      try {
        const [statsRes, issuesRes] = await Promise.all([
          fetch('/api/stats/dashboard'),
          fetch('/api/issues?limit=3')
        ]);
        
        if (statsRes.ok && issuesRes.ok) {
          const stats = await statsRes.json();
          const issues = await issuesRes.json();
          setData(stats);
          // Only show top 3 recent issues
          setRecentIssues(issues.slice(0, 3));
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.uid]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900 rounded-3xl border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-900 rounded-3xl border border-slate-800" />
          <div className="h-96 bg-slate-900 rounded-3xl border border-slate-800" />
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {
    totalIssues: 0,
    resolved: 0,
    pending: 0,
    verified: 0,
    resolutionRate: 0,
    averageResolutionTime: '0 days'
  };

  const leaderboard = data?.leaderboardPreview || [];

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="relative glass-card rounded-3xl p-6 md:p-8 overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-100 flex items-center gap-2">
            Welcome back, {user?.displayName || 'Citizen'}! 🛡️
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-xl">
            You have contributed <span className="text-emerald-450 font-bold">{user?.points || 0} points</span> to your community. 
            Report new issues or verify reports in your neighborhood to climb the leaderboard!
          </p>
        </div>

        <Link
          to="/report"
          className="mt-4 md:mt-0 self-start md:self-auto flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-3 rounded-2xl shadow-xl shadow-primary/20 transition-all duration-300 transform hover:-translate-y-0.5"
        >
          <Plus className="h-5 w-5" />
          <span>Quick Report Issue</span>
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reports */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Reports</span>
            <span className="text-2xl font-bold text-slate-100 block mt-1">{metrics.totalIssues}</span>
            <span className="text-[10px] text-slate-500 mt-1 block">Hyperlocal issues submitted</span>
          </div>
          <div className="bg-blue-500/10 p-3.5 rounded-xl border border-blue-500/20 text-primary">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>

        {/* Resolved */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Resolved Cases</span>
            <span className="text-2xl font-bold text-emerald-450 block mt-1">
              {metrics.resolved} <span className="text-sm font-medium text-slate-400">({metrics.resolutionRate}%)</span>
            </span>
            <span className="text-[10px] text-slate-500 mt-1 block">Completed maintenance works</span>
          </div>
          <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 text-emerald-450">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        {/* Pending */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Pending Action</span>
            <span className="text-2xl font-bold text-amber-500 block mt-1">{metrics.pending}</span>
            <span className="text-[10px] text-slate-500 mt-1 block">Awaiting department triage</span>
          </div>
          <div className="bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/20 text-amber-550">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        {/* Citizen verification */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Verified Reports</span>
            <span className="text-2xl font-bold text-indigo-400 block mt-1">{metrics.verified}</span>
            <span className="text-[10px] text-slate-500 mt-1 block">Endorsed by community votes</span>
          </div>
          <div className="bg-indigo-500/10 p-3.5 rounded-xl border border-indigo-500/20 text-indigo-400">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent / Nearby Issues */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-200">Recent Issues Nearby</h2>
                <p className="text-xs text-slate-400 mt-0.5">Keep an eye on reported incidents in your area.</p>
              </div>
              <Link to="/feed" className="flex items-center text-xs font-semibold text-primary hover:underline">
                <span>View Feed</span>
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>

            {recentIssues.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No active issues reported yet.
              </div>
            ) : (
              <div className="space-y-4">
                {recentIssues.map((issue) => (
                  <div 
                    key={issue.id} 
                    className="flex gap-4 p-4 rounded-xl bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/50 hover:border-slate-800 transition-all"
                  >
                    <img 
                      src={issue.image} 
                      alt={issue.title}
                      className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover border border-slate-800"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold bg-slate-800 text-slate-350 px-2 py-0.5 rounded">
                            {issue.category}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            issue.priority === 'High' ? 'bg-red-950/20 text-rose-450 border border-red-900/30' :
                            issue.priority === 'Medium' ? 'bg-amber-950/20 text-amber-500 border border-amber-900/20' :
                            'bg-emerald-950/20 text-emerald-450 border border-emerald-900/20'
                          }`}>
                            {issue.priority}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-200 mt-2 truncate">{issue.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-slate-500" />
                          <span className="truncate">{issue.location}</span>
                        </p>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2">
                        <span>Reported by {issue.reporter?.displayName}</span>
                        <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-6 pt-4 border-t border-slate-900 text-center">
            <Link 
              to="/map" 
              className="text-xs font-semibold bg-slate-900 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-slate-350 px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition-all"
            >
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span>Explore Interactive Map View</span>
            </Link>
          </div>
        </div>

        {/* Leaderboard Preview */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-200">Community Leaders</h2>
                <p className="text-xs text-slate-400 mt-0.5">Top contributors in your area.</p>
              </div>
              <Link to="/leaderboard" className="flex items-center text-xs font-semibold text-primary hover:underline">
                <span>Leaderboard</span>
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>

            <div className="space-y-3">
              {leaderboard.map((leader, index) => (
                <div 
                  key={leader.uid}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/30 border border-slate-850"
                >
                  <div className="flex items-center space-x-3">
                    {/* Rank Circle */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' :
                      index === 1 ? 'bg-slate-300 text-slate-950' :
                      index === 2 ? 'bg-amber-700 text-slate-100' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {index + 1}
                    </div>
                    
                    <img 
                      src={leader.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'} 
                      alt={leader.displayName} 
                      className="h-8 w-8 rounded-full object-cover border border-slate-700"
                    />

                    <div>
                      <p className="text-xs font-bold text-slate-200">{leader.displayName}</p>
                      <p className="text-[10px] text-slate-500">{leader.badgesCount} badges earned</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 text-xs text-emerald-450 font-bold">
                    <Award className="h-4 w-4" />
                    <span>{leader.points} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-950/20 to-indigo-950/20 border border-blue-900/20 rounded-2xl p-4 mt-6 flex items-center space-x-3">
            <Flame className="h-6 w-6 text-amber-500 animate-pulse flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-250">Weekly Double Points</p>
              <p className="text-[10px] text-slate-450 mt-0.5 leading-normal">Verifications filed on drainage and traffic signals get 2X points this week!</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
