import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  ThumbsUp, 
  MessageSquare, 
  CheckSquare, 
  MapPin, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  MessageCircle,
  AlertTriangle,
  X,
  Share2
} from 'lucide-react';

export default function Feed() {
  const { user } = useAuth();
  
  // Data State
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIssue, setActiveIssue] = useState(null); // For detail modal

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [period, setPeriod] = useState('all');

  // Comment input
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [toast, setToast] = useState('');

  const fetchIssues = async () => {
    try {
      let url = `/api/issues?search=${search}&category=${category}&priority=${priority}&status=${status}`;
      if (period !== 'all') {
        url += `&period=${period}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setIssues(data);
      }
    } catch (error) {
      console.error('Failed to fetch issues:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [search, category, priority, status, period]);

  // Handle Upvote
  const handleUpvote = async (issueId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/issues/${issueId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid })
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues(issues.map(i => i.id === issueId ? updated : i));
        // Update modal if open
        if (activeIssue?.id === issueId) {
          setActiveIssue({ ...activeIssue, ...updated });
        }
        showToast('Upvote recorded (+5 Points awarded!)');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Verification
  const handleVerify = async (issueId, type, comment = '') => {
    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user.uid,
          displayName: user.displayName,
          type,
          comment
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues(issues.map(i => i.id === issueId ? updated : i));
        if (activeIssue?.id === issueId) {
          setActiveIssue({ ...activeIssue, ...updated });
        }
        showToast(`Verification registered (+15 Points!)`);
      } else {
        const data = await res.json();
        alert(data.error || 'Verification failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Comments Submit
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/issues/${activeIssue.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorUid: user.uid,
          authorName: user.displayName,
          authorPhoto: user.photoURL,
          content: newComment
        })
      });

      if (res.ok) {
        const comment = await res.json();
        const updatedComments = [...(activeIssue.commentsList || []), comment];
        const updatedIssue = { 
          ...activeIssue, 
          commentsList: updatedComments,
          commentsCount: (activeIssue.commentsCount || 0) + 1
        };
        setActiveIssue(updatedIssue);
        setIssues(issues.map(i => i.id === activeIssue.id ? updatedIssue : i));
        setNewComment('');
        showToast('Comment posted (+10 Points!)');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const openDetails = async (issue) => {
    setActiveIssue(issue);
    // Fetch comments list
    try {
      const res = await fetch(`/api/issues/${issue.id}`);
      if (res.ok) {
        const detailed = await res.json();
        setActiveIssue(detailed);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Timeline Stepper Setup
  const statusSteps = ['Reported', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
  const getStatusIndex = (currentStatus) => statusSteps.indexOf(currentStatus);

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-450 animate-bounce">
          <CheckSquare className="h-5 w-5" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          Public Issues Feed 📋
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Search, filter, upvote and verify community complaints directly.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 h-4.5 w-4.5" />
            <input
              type="text"
              placeholder="Search by keywords, street address, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* Quick period buttons */}
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            {['all', 'today', 'week'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  period === p 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Dropdown filters row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-850 text-slate-350 text-xs focus:outline-none focus:border-primary"
            >
              <option value="">All Categories</option>
              <option value="Potholes">Potholes</option>
              <option value="Garbage">Garbage</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Broken Streetlights">Broken Streetlights</option>
              <option value="Road Damage">Road Damage</option>
              <option value="Illegal Dumping">Illegal Dumping</option>
              <option value="Drainage Problems">Drainage Problems</option>
              <option value="Traffic Signals">Traffic Signals</option>
              <option value="Fallen Trees">Fallen Trees</option>
              <option value="Public Infrastructure Issues">Public Infrastructure Issues</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-850 text-slate-350 text-xs focus:outline-none focus:border-primary"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-span-2 sm:col-span-1">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-850 text-slate-350 text-xs focus:outline-none focus:border-primary"
            >
              <option value="">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Verified">Verified</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-96 bg-slate-900 rounded-3xl border border-slate-800" />
          ))}
        </div>
      ) : issues.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/10 border border-slate-850 rounded-3xl">
          <p className="text-slate-450">No reports matched your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {issues.map((issue) => (
            <div
              key={issue.id}
              onClick={() => openDetails(issue)}
              className="glass-card rounded-3xl border border-slate-800/80 overflow-hidden cursor-pointer hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image & Badges */}
              <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                <img 
                  src={issue.image} 
                  alt={issue.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                  <span className="text-[9px] font-bold bg-slate-950/80 backdrop-blur text-slate-200 border border-slate-800 px-2 py-0.5 rounded">
                    {issue.category}
                  </span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded backdrop-blur ${
                    issue.priority === 'High' ? 'bg-rose-950/80 text-rose-400 border border-rose-900/30' :
                    issue.priority === 'Medium' ? 'bg-amber-950/80 text-amber-450 border border-amber-900/20' :
                    'bg-emerald-950/80 text-emerald-400 border border-emerald-900/20'
                  }`}>
                    {issue.priority}
                  </span>
                </div>

                <div className="absolute bottom-3 right-3">
                  <span className="text-[10px] font-bold bg-primary/95 text-white px-2.5 py-1 rounded shadow-md border border-blue-400/20">
                    {issue.status}
                  </span>
                </div>
              </div>

              {/* Text Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-slate-200 text-base leading-snug line-clamp-1">{issue.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{issue.description}</p>
                  
                  <div className="flex items-center text-[10px] text-slate-500 mt-3">
                    <MapPin className="h-3 w-3 mr-1 text-slate-600 flex-shrink-0" />
                    <span className="truncate">{issue.location}</span>
                  </div>
                </div>

                <hr className="border-slate-850" />

                {/* Footer Buttons */}
                <div className="flex items-center justify-between text-xs text-slate-450">
                  <button
                    onClick={(e) => handleUpvote(issue.id, e)}
                    className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg border transition-colors ${
                      issue.votes?.includes(user?.uid)
                        ? 'bg-primary/20 text-primary border-primary/30 font-bold'
                        : 'bg-slate-900/40 hover:bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{issue.votes?.length || 0}</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5 text-slate-550" />
                      <span>{issue.commentsCount || 0}</span>
                    </span>
                    <span className="flex items-center gap-1" title="Verifications count">
                      <CheckSquare className="h-3.5 w-3.5 text-slate-550" />
                      <span>{issue.verificationCount || 0}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details & Interactive Modal */}
      {activeIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl glass-card rounded-3xl border border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div className="min-w-0">
                <span className="text-[10px] font-bold bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded">
                  {activeIssue.category}
                </span>
                <h2 className="text-base font-bold text-slate-200 truncate mt-1.5">{activeIssue.title}</h2>
              </div>
              <button
                onClick={() => setActiveIssue(null)}
                className="p-1.5 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Row 1: Image and Specs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <img 
                    src={activeIssue.image} 
                    alt={activeIssue.title} 
                    className="w-full aspect-video rounded-2xl object-cover border border-slate-850 shadow-md bg-slate-950"
                  />
                  
                  {/* Verification Quick Action */}
                  <div className="mt-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <p className="text-xs font-bold text-slate-350">Crowdsourced Verification</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Have you witnessed this issue? Verify it to expedite municipal routing, or report a duplicate.
                    </p>
                    
                    {activeIssue.verifications?.some(v => v.uid === user?.uid) ? (
                      <div className="text-center py-2 bg-emerald-500/10 text-emerald-450 border border-emerald-900/20 text-xs font-bold rounded-xl">
                        ✓ You have verified this issue
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVerify(activeIssue.id, 'verify')}
                          className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-md shadow-primary/10 transition-colors"
                        >
                          Verify Exist
                        </button>
                        <button
                          onClick={() => handleVerify(activeIssue.id, 'duplicate')}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-750 text-xs font-bold rounded-xl transition-colors"
                        >
                          Duplicate / Flag
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</h3>
                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{activeIssue.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/20 p-3 rounded-xl border border-slate-900">
                    <div>
                      <span className="text-slate-500 block">Department Assigned</span>
                      <span className="font-bold text-slate-300 block mt-0.5">{activeIssue.department}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Status</span>
                      <span className="font-bold text-primary block mt-0.5">{activeIssue.status}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Priority</span>
                      <span className="font-bold text-slate-300 block mt-0.5">{activeIssue.priority}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Severity</span>
                      <span className="font-bold text-slate-300 block mt-0.5">{activeIssue.severity}</span>
                    </div>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="flex items-center text-slate-450">
                      <MapPin className="h-4 w-4 mr-1 text-slate-600 flex-shrink-0" />
                      <span className="truncate font-semibold">{activeIssue.location}</span>
                    </div>
                    <div className="flex items-center text-slate-500 pl-5">
                      <span>Lat: {activeIssue.latitude}</span>
                      <span className="mx-2">•</span>
                      <span>Lng: {activeIssue.longitude}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="border-t border-slate-900 pt-6">
                <h3 className="text-xs font-semibold text-slate-450 uppercase tracking-wider mb-4">Triage Status Flow</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {statusSteps.map((step, idx) => {
                    const activeIdx = getStatusIndex(activeIssue.status);
                    const completed = idx <= activeIdx;
                    const activeStep = idx === activeIdx;

                    return (
                      <div key={step} className="flex flex-row sm:flex-col items-center flex-1 w-full relative">
                        <div className="flex items-center justify-center">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                            activeStep ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30 animate-pulse' :
                            completed ? 'bg-emerald-500/20 border-emerald-450 text-emerald-450' :
                            'bg-slate-900 border-slate-800 text-slate-600'
                          }`}>
                            {completed ? '✓' : idx + 1}
                          </div>
                        </div>
                        
                        <div className="ml-3 sm:ml-0 sm:mt-2 text-left sm:text-center min-w-0">
                          <span className={`text-[10px] font-bold block ${completed ? 'text-slate-200 font-semibold' : 'text-slate-650'}`}>
                            {step}
                          </span>
                        </div>

                        {/* Connector line (desktop only) */}
                        {idx < statusSteps.length - 1 && (
                          <div className={`hidden sm:block absolute top-3 left-[calc(50%+12px)] right-[calc(-50%+12px)] h-0.5 ${
                            idx < activeIdx ? 'bg-emerald-500/40' : 'bg-slate-800'
                          }`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Comments & Discussion Log */}
              <div className="border-t border-slate-900 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Comments List */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-slate-450 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageCircle className="h-4 w-4" />
                    <span>Discussions ({activeIssue.commentsList?.length || 0})</span>
                  </h3>
                  
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {(!activeIssue.commentsList || activeIssue.commentsList.length === 0) ? (
                      <p className="text-xs text-slate-600 py-6 text-center">No comments filed yet. Start the conversation.</p>
                    ) : (
                      activeIssue.commentsList.map((comm) => (
                        <div key={comm.id} className="p-3 rounded-xl bg-slate-900/40 border border-slate-850 text-xs">
                          <div className="flex justify-between items-center mb-1.5">
                            <div className="flex items-center gap-1.5 font-bold text-slate-300">
                              <img 
                                src={comm.author?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'} 
                                alt={comm.author?.displayName}
                                className="w-5 h-5 rounded-full object-cover"
                              />
                              <span>{comm.author?.displayName}</span>
                            </div>
                            <span className="text-[9px] text-slate-600">{new Date(comm.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-400 leading-normal pl-6">{comm.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Add Comment Form */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Leave a Comment</h3>
                  <form onSubmit={handleAddComment} className="space-y-3">
                    <textarea
                      rows={3}
                      placeholder="Share updates, details or suggestions about this issue..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900/60 border border-slate-850 text-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment || !newComment.trim()}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs rounded-xl transition-all"
                    >
                      {submittingComment ? 'Sending...' : 'Post Comment (+10 Points)'}
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
