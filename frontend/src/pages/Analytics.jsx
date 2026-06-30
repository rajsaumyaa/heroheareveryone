import React, { useEffect, useState } from 'react';
import { 
  BarChart, 
  BrainCircuit, 
  TrendingUp, 
  MapPin, 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Wrench,
  HelpCircle
} from 'lucide-react';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const [statsRes, insightsRes] = await Promise.all([
          fetch('/api/stats/dashboard'),
          fetch('/api/stats/insights')
        ]);
        if (statsRes.ok && insightsRes.ok) {
          const statsData = await statsRes.json();
          const insightsData = await insightsRes.json();
          setStats(statsData);
          setInsights(insightsData);
        }
      } catch (err) {
        console.error('Failed to load analytics data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900 rounded-3xl border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-900 rounded-3xl border border-slate-800" />
          <div className="h-80 bg-slate-900 rounded-3xl border border-slate-800" />
        </div>
        <div className="h-96 bg-slate-900 rounded-3xl border border-slate-800" />
      </div>
    );
  }

  const categoryData = stats?.charts?.categoryData || [];
  const statusData = stats?.charts?.statusData || [];
  const metrics = stats?.metrics || {};

  // Find max category value for SVG scaling
  const maxCatValue = categoryData.length > 0 ? Math.max(...categoryData.map(c => c.value)) : 1;

  // Resolved vs Pending Doughnut calculations
  const resolved = metrics.resolved || 0;
  const pending = metrics.pending || 0;
  const total = metrics.totalIssues || 1;
  const resolvedPercentage = Math.round((resolved / total) * 100);
  const pendingPercentage = 100 - resolvedPercentage;
  
  // SVG circular stroke offsets
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const resolvedOffset = circumference - (resolvedPercentage / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* AI Overview Header */}
      <div className="relative glass-card rounded-3xl p-6 md:p-8 overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-indigo-500/10 p-3 rounded-2xl border border-indigo-500/20 text-indigo-400 mt-1">
              <BrainCircuit className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                Urban AI Insights & Analytics 📊
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                Gemini AI periodically triages global city reports to synthesize safety scores, pinpoint structural failures and predict upcoming hotspots.
              </p>
            </div>
          </div>

          {/* Health Score Circular Badge */}
          <div className="flex items-center space-x-3 bg-slate-900/60 border border-slate-850 p-4 rounded-2xl flex-shrink-0 self-start md:self-auto">
            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Health Grade</span>
              <span className={`text-2xl font-extrabold block mt-0.5 ${
                insights?.healthScore >= 80 ? 'text-emerald-450' : 
                insights?.healthScore >= 50 ? 'text-amber-500' : 'text-rose-500'
              }`}>
                {insights?.healthScore || 'N/A'}/100
              </span>
            </div>
            <div className="w-12 h-12 flex items-center justify-center">
              {/* Simple health progress circle */}
              <svg className="w-10 h-10 transform -rotate-95">
                <circle cx="20" cy="20" r="16" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle 
                  cx="20" 
                  cy="20" 
                  r="16" 
                  stroke={insights?.healthScore >= 80 ? '#10b981' : '#f59e0b'} 
                  strokeWidth="4" 
                  fill="transparent" 
                  strokeDasharray="100.5" 
                  strokeDashoffset={100 - (insights?.healthScore || 0)}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Row 1: AI Risk Summary Card */}
      <div className="bg-gradient-to-r from-indigo-950/20 to-blue-950/10 border border-indigo-900/30 p-5 rounded-2xl flex gap-4 items-start">
        <ShieldAlert className="h-6 w-6 text-indigo-400 mt-0.5 flex-shrink-0" />
        <div>
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Area Risk Summary</h3>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            {insights?.riskSummary || 'Loading AI Risk Triage...'}
          </p>
        </div>
      </div>

      {/* Row 2: Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Horizontal Bar Chart (Categories) */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-300">Report Categories Breakdown</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Volume count per civic department category.</p>
          </div>

          <div className="space-y-4">
            {categoryData.length === 0 ? (
              <p className="text-xs text-slate-600 py-12 text-center">No category metrics loaded.</p>
            ) : (
              categoryData.map((cat) => {
                const widthPercent = (cat.value / maxCatValue) * 100;
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span className="font-medium truncate max-w-[180px]">{cat.name}</span>
                      <span className="font-bold text-slate-200">{cat.value} reports</span>
                    </div>
                    {/* Bar track */}
                    <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
                      <div 
                        style={{ width: `${widthPercent}%` }} 
                        className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full transition-all duration-500" 
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Doughnut Chart (Status ratios) */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-300">Resolution Progress Rate</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Ratio of resolved vs pending community issues.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            {/* Doughnut SVG */}
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Track */}
                <circle 
                  cx="80" 
                  cy="80" 
                  r={radius} 
                  stroke="#1e293b" 
                  strokeWidth="16" 
                  fill="transparent" 
                />
                {/* Resolved Stroke (Emerald) */}
                <circle 
                  cx="80" 
                  cy="80" 
                  r={radius} 
                  stroke="#10b981" 
                  strokeWidth="16" 
                  fill="transparent" 
                  strokeDasharray={circumference}
                  strokeDashoffset={resolvedOffset}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              {/* Inner Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-100">{resolvedPercentage}%</span>
                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Solved</span>
              </div>
            </div>

            {/* Labels log */}
            <div className="space-y-4 text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-emerald-500 rounded-md" />
                <div>
                  <span className="text-slate-500 block">Resolved / Closed</span>
                  <span className="font-bold text-slate-200 mt-0.5">{resolved} issues ({resolvedPercentage}%)</span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-slate-800 border border-slate-700 rounded-md" />
                <div>
                  <span className="text-slate-500 block">Pending Triage</span>
                  <span className="font-bold text-slate-200 mt-0.5">{pending} issues ({pendingPercentage}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Row 3: Bulleted AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Common Problems & Government Actions */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-5">
          <div className="flex items-center gap-2 text-indigo-400 border-b border-slate-800 pb-3">
            <Wrench className="h-5 w-5" />
            <h3 className="text-sm font-bold text-slate-200">Recommended Government Actions</h3>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
            {insights?.govActions || 'Compiling recommended city adjustments...'}
          </div>
        </div>

        {/* Hotspot Predictions */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-5">
          <div className="flex items-center gap-2 text-amber-500 border-b border-slate-800 pb-3">
            <Activity className="h-5 w-5" />
            <h3 className="text-sm font-bold text-slate-200">AI Predicted Next Hotspots</h3>
          </div>
          <div className="text-xs text-slate-400 leading-relaxed">
            {insights?.nextHotspots || 'Calculating geographic density variations...'}
          </div>
        </div>
      </div>

    </div>
  );
}
