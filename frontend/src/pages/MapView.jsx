import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  MapPin, 
  ThumbsUp, 
  MessageSquare, 
  CheckSquare, 
  MessageCircle,
  XCircle,
  Share2
} from 'lucide-react';
import L from 'leaflet';

export default function MapView() {
  const { user } = useAuth();
  
  // State
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIssue, setActiveIssue] = useState(null); // Detail modal

  // Comments for Modal
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [toast, setToast] = useState('');

  // Refs
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(L.layerGroup());

  // Fetch issues
  const fetchIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      if (res.ok) {
        const data = await res.json();
        setIssues(data);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy map if already exists
    if (mapRef.current) {
      mapRef.current.remove();
    }

    // Centered around San Francisco
    const map = L.map(mapContainerRef.current).setView([37.7749, -122.4194], 12);
    mapRef.current = map;

    // Load OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Add layer group for markers
    markersLayerRef.current.addTo(map);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Markers when issues change
  useEffect(() => {
    if (!mapRef.current || issues.length === 0) return;

    // Clear previous markers
    markersLayerRef.current.clearLayers();

    issues.forEach((issue) => {
      const { latitude, longitude, priority, title, category, id, status, image } = issue;
      
      if (!latitude || !longitude) return;

      // Color coding based on priority
      const color = priority === 'High' ? '#ef4444' : priority === 'Medium' ? '#f59e0b' : '#10b981';
      
      const customIcon = L.divIcon({
        html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color}; animation: pulse 2s infinite;"></div>`,
        className: 'custom-marker',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      // Bind Popup HTML
      const popupHtml = `
        <div style="width: 200px; font-family: sans-serif;">
          <img src="${image}" style="width: 100%; height: 90px; object-cover; border-radius: 8px;" />
          <div style="margin-top: 8px;">
            <span style="font-size: 8px; font-weight: bold; background: rgba(37, 99, 235, 0.2); color: #3b82f6; padding: 2px 6px; border-radius: 4px;">${category}</span>
            <h4 style="margin: 6px 0 2px 0; font-size: 13px; font-weight: bold; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${title}</h4>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #94a3b8; margin-top: 4px;">
              <span>Status: <b>${status}</b></span>
            </div>
            <button id="btn-${id}" style="width: 100%; margin-top: 8px; padding: 5px 0; font-size: 10px; font-weight: bold; color: #fff; background: #2563eb; border: none; border-radius: 6px; cursor: pointer; text-align: center;">View Details</button>
          </div>
        </div>
      `;

      const marker = L.marker([latitude, longitude], { icon: customIcon })
        .bindPopup(popupHtml, { closeButton: false })
        .addTo(markersLayerRef.current);

      // Listen for popup open to attach event handler to button
      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-${id}`);
        if (btn) {
          btn.onclick = () => {
            openDetails(issue);
          };
        }
      });
    });

  }, [issues]);

  const openDetails = async (issue) => {
    setActiveIssue(issue);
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

  // Upvote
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
        if (activeIssue?.id === issueId) {
          setActiveIssue({ ...activeIssue, ...updated });
        }
        showToast('Upvote recorded (+5 Points!)');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Verify
  const handleVerify = async (issueId, type) => {
    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user.uid,
          displayName: user.displayName,
          type
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues(issues.map(i => i.id === issueId ? updated : i));
        if (activeIssue?.id === issueId) {
          setActiveIssue({ ...activeIssue, ...updated });
        }
        showToast(`Verification registered (+15 Points!)`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Comment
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

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-450 animate-bounce">
          <CheckSquare className="h-5 w-5" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            Hyperlocal Issue Map 🗺️
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual map showing active problems. Marker sizes correspond to priority triage.
          </p>
        </div>
        <div className="flex gap-4 text-xs font-semibold bg-slate-900 border border-slate-850 p-2 rounded-xl">
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div><span>High</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div><span>Medium</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div><span>Low</span></div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 rounded-3xl border border-slate-800 overflow-hidden relative z-10">
        {loading && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur z-20 flex flex-col items-center justify-center space-y-3">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary" />
            <span className="text-xs text-slate-450">Loading map markers...</span>
          </div>
        )}
        <div ref={mapContainerRef} className="h-full w-full" />
      </div>

      {/* Modal Detail overlay */}
      {activeIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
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
                      Have you witnessed this issue? Verify it to expedite municipal routing.
                    </p>
                    
                    {activeIssue.verifications?.some(v => v.uid === user?.uid) ? (
                      <div className="text-center py-2 bg-emerald-500/10 text-emerald-450 border border-emerald-900/20 text-xs font-bold rounded-xl">
                        ✓ You have verified this issue
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVerify(activeIssue.id, 'verify')}
                          className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-md transition-colors"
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
                    <div className="flex items-center text-slate-455">
                      <MapPin className="h-4 w-4 mr-1 text-slate-600 flex-shrink-0" />
                      <span className="truncate font-semibold">{activeIssue.location}</span>
                    </div>
                  </div>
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
                  
                  <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
                    {(!activeIssue.commentsList || activeIssue.commentsList.length === 0) ? (
                      <p className="text-xs text-slate-650 py-6 text-center">No comments filed yet.</p>
                    ) : (
                      activeIssue.commentsList.map((comm) => (
                        <div key={comm.id} className="p-3 rounded-xl bg-slate-900/40 border border-slate-850 text-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-350">{comm.author?.displayName}</span>
                            <span className="text-[9px] text-slate-600">{new Date(comm.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-400 pl-1">{comm.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Add Comment Form */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-455 uppercase tracking-wider">Leave a Comment</h3>
                  <form onSubmit={handleAddComment} className="space-y-3">
                    <textarea
                      rows={3}
                      placeholder="Share updates, details or suggestions..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900/60 border border-slate-850 text-slate-200 text-xs focus:outline-none focus:border-primary focus:ring-1"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment || !newComment.trim()}
                      className="w-full py-2 bg-slate-900 text-slate-250 hover:text-white font-semibold text-xs rounded-xl transition-all"
                    >
                      {submittingComment ? 'Sending...' : 'Post Comment (+10 pts)'}
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Animation pulse CSS */}
      <style>{`
        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }
        }
      `}</style>
    </div>
  );
}
