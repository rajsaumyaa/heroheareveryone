import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  LayoutDashboard, 
  PlusCircle, 
  Map, 
  ListFilter, 
  Trophy, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Award
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/report', label: 'Report Issue', icon: PlusCircle },
    { path: '/feed', label: 'Feed', icon: ListFilter },
    { path: '/map', label: 'Map View', icon: Map },
    { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ path: '/admin', label: 'Admin Panel', icon: Settings });
  }

  return (
    <nav className="sticky top-0 z-50 glass-nav border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-2 text-primary font-display font-bold text-xl tracking-tight">
              <div className="bg-primary/20 p-2 rounded-lg border border-primary/30">
                <Shield className="h-6 w-6 text-primary animate-pulse" />
              </div>
              <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                Community Hero
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    active 
                      ? 'bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/5' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-primary' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Profile & Logout */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link 
              to="/profile" 
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 transition-all"
            >
              <img 
                src={user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
                alt={user?.displayName} 
                className="h-7 w-7 rounded-full object-cover border border-slate-600"
              />
              <div className="text-left">
                <p className="text-xs font-semibold text-slate-200 max-w-[100px] truncate">{user?.displayName}</p>
                <div className="flex items-center text-[10px] text-emerald-400 font-bold">
                  <Award className="h-3 w-3 mr-0.5" />
                  <span>{user?.points || 0} pts</span>
                </div>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 hover:border-rose-900/30 border border-transparent transition-all duration-200"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-2 pt-2 pb-4 space-y-1 bg-slate-900/95 border-b border-slate-800 backdrop-blur-lg">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${
                  active 
                    ? 'bg-primary/20 text-primary border border-primary/20' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          
          <hr className="border-slate-800 my-2" />

          {/* Profile link for mobile */}
          <div className="flex items-center justify-between px-4 py-3">
            <Link 
              to="/profile" 
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3"
            >
              <img 
                src={user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
                alt={user?.displayName} 
                className="h-10 w-10 rounded-full object-cover border border-slate-700"
              />
              <div>
                <p className="text-sm font-semibold text-slate-200">{user?.displayName}</p>
                <div className="flex items-center text-xs text-emerald-400 font-bold">
                  <Award className="h-3 w-3 mr-0.5" />
                  <span>{user?.points || 0} Points</span>
                </div>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-rose-950/20 text-rose-400 border border-rose-900/30"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
