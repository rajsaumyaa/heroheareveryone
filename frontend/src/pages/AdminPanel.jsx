import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, ShieldAlert, Check, RefreshCw } from 'lucide-react';

export default function AdminPanel() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAllIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      if (res.ok) {
        const data = await res.json();
        setIssues(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllIssues();
  }, []);

  const handleUpdate = async (id, status, department) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/issues/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, department })
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues(issues.map(i => i.id === id ? updated : i));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-20 text-rose-400 flex flex-col items-center gap-4">
        <ShieldAlert className="h-12 w-12" />
        <h2 className="text-lg font-bold">Access Denied</h2>
        <p className="text-sm text-slate-500">You must be logged in as an Administrator to view this panel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-3 rounded-2xl border border-primary/30 text-primary">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Department Moderator Panel</h1>
            <p className="text-xs text-slate-400 mt-1">
              Triage tickets, re-assign departments, and close resolved cases.
            </p>
          </div>
        </div>

        <button 
          onClick={fetchAllIssues} 
          className="p-2.5 bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl transition-all"
        >
          <RefreshCw className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Moderation Grid / Table */}
      <div className="glass-card rounded-3xl p-6 border border-slate-800">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading incidents database...</div>
        ) : issues.length === 0 ? (
          <div className="text-center py-12 text-slate-500">No issues reported.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 border-b border-slate-850">
                  <th className="pb-3 font-semibold uppercase tracking-wider pl-2">Report Details</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Reporter</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Assigned Department</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider">Triage Status</th>
                  <th className="pb-3 font-semibold uppercase tracking-wider pr-2 text-center">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {issues.map((issue) => {
                  return (
                    <AdminRow 
                      key={issue.id} 
                      issue={issue} 
                      onUpdate={handleUpdate}
                      isUpdating={updatingId === issue.id}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Inner helper component to manage local draft states per row
function AdminRow({ issue, onUpdate, isUpdating }) {
  const [status, setStatus] = useState(issue.status);
  const [department, setDepartment] = useState(issue.department);

  // Sync internal state with external changes
  useEffect(() => {
    setStatus(issue.status);
    setDepartment(issue.department);
  }, [issue]);

  const hasChanges = status !== issue.status || department !== issue.department;

  return (
    <tr className="hover:bg-slate-900/10">
      {/* Title & category */}
      <td className="py-4 pl-2 min-w-[200px]">
        <div className="font-semibold text-slate-200">{issue.title}</div>
        <div className="flex gap-2 items-center mt-1.5">
          <span className="text-[9px] bg-slate-800 text-slate-350 border border-slate-750 px-1.5 py-0.5 rounded font-bold">
            {issue.category}
          </span>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
            issue.priority === 'High' ? 'bg-red-950/20 text-rose-455 border border-red-900/30' : 'bg-slate-850 text-slate-400'
          }`}>
            {issue.priority}
          </span>
        </div>
      </td>

      {/* Reporter */}
      <td className="py-4">
        <span className="font-medium text-slate-300">{issue.reporter?.displayName || 'Citizen'}</span>
      </td>

      {/* Department Dropdown */}
      <td className="py-4">
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none"
        >
          <option value="Municipal Corporation">Municipal Corporation</option>
          <option value="Water Department">Water Department</option>
          <option value="Electricity Department">Electricity Department</option>
          <option value="Road Maintenance">Road Maintenance</option>
          <option value="Sanitation">Sanitation</option>
        </select>
      </td>

      {/* Status Dropdown */}
      <td className="py-4">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none"
        >
          <option value="Reported">Reported</option>
          <option value="Verified">Verified</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </td>

      {/* Save Button */}
      <td className="py-4 pr-2 text-center">
        <button
          onClick={() => onUpdate(issue.id, status, department)}
          disabled={!hasChanges || isUpdating}
          className={`p-2 rounded-lg border transition-all ${
            hasChanges 
              ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 border-emerald-450' 
              : 'bg-slate-900 text-slate-600 border-slate-850'
          }`}
          title="Save changes"
        >
          {isUpdating ? (
            <div className="w-3.5 h-3.5 border-t-2 border-slate-950 rounded-full animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
        </button>
      </td>
    </tr>
  );
}
