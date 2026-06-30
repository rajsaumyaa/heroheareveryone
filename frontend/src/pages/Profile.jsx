import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, Shield, Mail, Calendar, MapPin, CheckCircle, Clock } from 'lucide-react';

export default function Profile() {
  const { user, refreshUserProfile } = useAuth();
  const [userIssues, setUserIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const badgeDetails = {
    'clean_up_hero': {
      title: 'Sanitation Hero',
      desc: 'Active cleanup reports',
      color: 'bg-emerald-500/10 text-emerald-450 border border-emerald-950/20'
    },
    'eagle_eye': {
      title: 'Eagle Eye',
      desc: 'First responder validator',
      color: 'bg-blue-500/10 text-blue-400 border border-blue-950/20'
    },
    'top_verifier': {
      title: 'Civic Moderator',
      desc: 'Frequent discussion poster',
      color: 'bg-amber-500/10 text-amber-500 border border-amber-950/20'
    },
    'civic_starter': {
      title: 'First Action',
      desc: 'Created first community report',
      color: 'bg-purple-500/10 text-purple-400 border border-purple-950/20'
    }
  };

  useEffect(() => {
    if (!user) return;
    refreshUserProfile(user.uid);

    const fetchMyIssues = async () => {
      try {
        const res = await fetch(`/api/issues?reporter=${user.uid}`);
        if (res.ok) {
          const data = await res.json();
          setUserIssues(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyIssues();
  }, [user?.uid]);

  if (!user) {
    return <div className="text-center py-12">Please log in to view your profile.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Profile Info Card */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-slate-800 flex flex-col md:flex-row items-center gap-6 relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Avatar */}
        <img 
          src={user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
          alt={user.displayName} 
          className="w-24 h-24 rounded-full object-cover border-2 border-slate-700 shadow-xl"
        />

        {/* User details */}
        <div className="flex-1 text-center md:text-left min-w-0">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-100">{user.displayName}</h1>
            <span className="self-center md:self-auto text-[10px] font-bold uppercase tracking-wider bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded-full">
              {user.role}
            </span>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 mt-3 text-xs text-slate-400">
            <span className="flex items-center justify-center md:justify-start gap-1">
              <Mail className="h-4 w-4 text-slate-500" />
              <span>{user.email}</span>
            </span>
            <span className="flex items-center justify-center md:justify-start gap-1">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span>Joined June 2026</span>
            </span>
          </div>
        </div>

        {/* Score box */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center space-x-3 self-stretch md:self-auto justify-center">
          <div className="bg-emerald-500/10 p-2.5 border border-emerald-950/20 rounded-xl text-emerald-450">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Civic Points</span>
            <span className="text-xl font-bold text-slate-200 mt-0.5 block">{user.points || 0} pts</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Badges block */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-200">Unlocked Badges ({user.badges?.length || 0})</h2>
            <p className="text-xs text-slate-500 mt-0.5">Badges earned through community triages.</p>
          </div>

          <div className="space-y-3">
            {(!user.badges || user.badges.length === 0) ? (
              <p className="text-xs text-slate-600 py-6 text-center">No badges unlocked yet. Start reporting to earn points!</p>
            ) : (
              user.badges.map(b => {
                const badge = badgeDetails[b];
                if (!badge) return null;
                return (
                  <div key={b} className="flex gap-3 items-center p-3 rounded-2xl bg-slate-950/40 border border-slate-900">
                    <div className={`p-2 rounded-xl ${badge.color}`}>
                      <Award className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-250">{badge.title}</h3>
                      <p className="text-[9px] text-slate-500 mt-0.5 leading-normal">{badge.desc}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* History of reports */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
            My Incident Reports History
          </h2>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-slate-900 rounded-xl" />
              ))}
            </div>
          ) : userIssues.length === 0 ? (
            <p className="text-xs text-slate-600 py-12 text-center">You have not filed any reports yet.</p>
          ) : (
            <div className="space-y-3">
              {userIssues.map(issue => (
                <div 
                  key={issue.id}
                  className="p-4 rounded-2xl bg-slate-950/40 border border-slate-900 flex gap-4 hover:border-slate-800 transition-colors"
                >
                  <img 
                    src={issue.image} 
                    alt={issue.title}
                    className="w-14 h-14 rounded-xl object-cover border border-slate-900"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xs font-bold text-slate-250 truncate">{issue.title}</h3>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        issue.status === 'Resolved' || issue.status === 'Closed' ? 'bg-emerald-950/20 text-emerald-450 border border-emerald-900/20' :
                        'bg-blue-950/20 text-primary border border-blue-900/25'
                      }`}>
                        {issue.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-0.5 text-slate-600" />
                        <span className="truncate max-w-[150px]">{issue.location}</span>
                      </div>
                      <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
