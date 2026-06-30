import React, { useEffect, useState } from 'react';
import { Trophy, Award, Sparkles, Shield, User, ThumbsUp } from 'lucide-react';

export default function Leaderboard() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch('/api/users/leaderboard');
        if (res.ok) {
          const data = await res.json();
          setLeaders(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const badgeDetails = {
    'clean_up_hero': {
      title: 'Sanitation Hero',
      desc: 'Reported or resolved 5+ sanitation and garbage dumping issues.',
      color: 'bg-emerald-500/10 text-emerald-450 border border-emerald-900/30'
    },
    'eagle_eye': {
      title: 'Eagle Eye',
      desc: 'First to verify or flag 5+ reported issues.',
      color: 'bg-blue-500/10 text-blue-400 border border-blue-900/30'
    },
    'top_verifier': {
      title: 'Civic Moderator',
      desc: 'Provided 10+ constructive comments and verifications.',
      color: 'bg-amber-500/10 text-amber-500 border border-amber-900/20'
    },
    'civic_starter': {
      title: 'First Action',
      desc: 'Created your first community report.',
      color: 'bg-purple-500/10 text-purple-400 border border-purple-900/30'
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900 rounded-3xl border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 bg-slate-900 rounded-3xl border border-slate-800" />
          <div className="h-96 bg-slate-900 rounded-3xl border border-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="relative glass-card rounded-3xl p-6 md:p-8 overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/10 p-3 rounded-2xl border border-amber-550/20 text-amber-500">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Hero Leaderboard 🏆</h1>
            <p className="text-xs text-slate-400 mt-1">
              Top community contributors ranked by civic action score.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Table list */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-slate-800">
          <h2 className="text-sm font-semibold text-slate-305 border-b border-slate-800 pb-3 mb-4">
            Weekly Standings
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 border-b border-slate-850">
                  <th className="pb-3 font-semibold uppercase tracking-wider pl-2">Rank</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">User</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Score</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider pr-2">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {leaders.map((leader, index) => (
                  <tr key={leader.uid} className="hover:bg-slate-900/30">
                    <td className="py-4 pl-2 font-bold">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        index === 0 ? 'bg-amber-500 text-slate-950 font-bold' :
                        index === 1 ? 'bg-slate-300 text-slate-950' :
                        index === 2 ? 'bg-amber-700 text-slate-100' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {index + 1}
                      </div>
                    </td>
                    <td className="py-4 flex items-center space-x-3">
                      <img 
                        src={leader.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'} 
                        alt={leader.displayName} 
                        className="w-8 h-8 rounded-full object-cover border border-slate-700"
                      />
                      <span className="font-semibold text-slate-200">{leader.displayName}</span>
                    </td>
                    <td className="py-4 font-bold text-emerald-450">
                      {leader.points} pts
                    </td>
                    <td className="py-4 pr-2">
                      <div className="flex gap-1">
                        {leader.badges?.map(b => (
                          <span 
                            key={b} 
                            className="bg-slate-800 text-slate-350 px-2 py-0.5 rounded text-[9px] font-bold border border-slate-750"
                            title={badgeDetails[b]?.title}
                          >
                            {badgeDetails[b]?.title.split(' ')[0]}
                          </span>
                        ))}
                        {(!leader.badges || leader.badges.length === 0) && (
                          <span className="text-slate-600 text-[10px]">No badges yet</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Badge description panel */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-300">Badges & Achievements</h2>
            <p className="text-xs text-slate-500 mt-1">Earn points and unlock badges to gain municipal credibility.</p>
          </div>

          <div className="space-y-4">
            {Object.entries(badgeDetails).map(([key, item]) => (
              <div key={key} className="flex gap-3 items-start p-3 rounded-2xl bg-slate-900/40 border border-slate-850">
                <div className={`p-2 rounded-xl ${item.color} flex-shrink-0 mt-0.5`}>
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-200">{item.title}</h3>
                  <p className="text-[10px] text-slate-450 mt-1 leading-normal">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Gamification Points Rules */}
          <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>How Points Work</span>
            </h3>
            <ul className="text-[10px] text-slate-450 space-y-2 list-disc pl-4 leading-normal">
              <li><b>+50 Points</b> for filing a new community report.</li>
              <li><b>+15 Points</b> for verifying an active issue.</li>
              <li><b>+10 Points</b> for leaving a discussion comment.</li>
              <li><b>+5 Points</b> for upvoting another report.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
