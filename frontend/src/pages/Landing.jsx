import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  BrainCircuit, 
  MapPin, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Users, 
  TrendingUp, 
  Play
} from 'lucide-react';

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 100 } 
    }
  };

  const features = [
    {
      title: "AI Categorization",
      description: "Gemini AI instantly parses images and descriptions to classify issues, tag severity, and assign them to the correct department.",
      icon: BrainCircuit,
      color: "from-blue-500 to-indigo-600"
    },
    {
      title: "Live Tracking & Updates",
      description: "Keep track of issues in real-time as they transition from reported to resolved. Get email and push notifications at every stage.",
      icon: MapPin,
      color: "from-emerald-400 to-teal-600"
    },
    {
      title: "Community Verification",
      description: "Citizens upvote issues, flags duplicates, and verify resolutions. Together we crowdsource civic accountability.",
      icon: Users,
      color: "from-amber-400 to-orange-500"
    },
    {
      title: "Impact Dashboard",
      description: "Get real-time analytics, maps, and AI insights on area risks, common failures, and hotspot forecasts.",
      icon: TrendingUp,
      color: "from-rose-500 to-red-600"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[150px] -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[180px] -z-10" />

      {/* Header / Navbar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-primary font-display font-bold text-xl">
          <div className="bg-primary/20 p-2 rounded-lg border border-primary/30">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Community Hero</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-slate-400 hover:text-slate-100 text-sm font-medium transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="bg-primary hover:bg-primary-hover px-4 py-2 rounded-lg text-sm font-medium shadow-lg shadow-primary/20 transition-all">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 md:pt-24 md:pb-32">
        <motion.div 
          className="text-center max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-full text-xs font-semibold text-primary mb-6 animate-bounce">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI-Powered Civic Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-display font-black tracking-tight leading-none mb-6">
            Empowering Citizens.<br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              Solving Communities.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-450 mb-10 max-w-2xl mx-auto leading-relaxed">
            Report potholes, broken streetlights, leakage, and illegal dumping in seconds. 
            Our Gemini AI automatically routes problems to municipal departments while the community verifys resolution.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/login" 
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary hover:bg-primary-hover text-white font-medium px-8 py-4 rounded-xl shadow-xl shadow-primary/30 transition-all transform hover:-translate-y-0.5"
            >
              <span>Report an Issue</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-200 hover:text-white font-medium px-8 py-4 rounded-xl transition-all"
            >
              <span>Explore Public Feed</span>
            </Link>
          </div>
        </motion.div>

        {/* Dashboard Preview / Illustration */}
        <motion.div 
          className="mt-16 md:mt-24 relative max-w-5xl mx-auto"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
          <div className="border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl bg-slate-900/50 backdrop-blur p-2">
            <img 
              src="https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=1200&q=80" 
              alt="Community Hero Dashboard Mockup" 
              className="w-full rounded-xl object-cover h-[300px] md:h-[450px] opacity-75 grayscale hover:grayscale-0 transition-all duration-700"
            />
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <Link 
                to="/login"
                className="bg-primary/95 text-white p-5 rounded-full shadow-2xl hover:scale-110 transition-all border border-blue-400/30 backdrop-blur-sm"
              >
                <Play className="h-8 w-8 fill-current text-white translate-x-0.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-900/80">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-display font-bold">Smart Infrastructure. Stronger Neighbourhoods.</h2>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto">Everything you need to keep your local neighborhood clean, safe, and beautiful.</p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div 
                key={idx} 
                className="glass-card p-6 rounded-2xl border border-slate-800/50 hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between"
                variants={itemVariants}
                whileHover={{ y: -5 }}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Live Statistics Section */}
      <section className="bg-slate-900/40 py-20 border-t border-b border-slate-900/85">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl md:text-5xl font-black font-display text-primary">2,500+</p>
              <p className="text-slate-450 mt-2 text-sm uppercase tracking-wider">Issues Reported</p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-black font-display text-emerald-450">94%</p>
              <p className="text-slate-450 mt-2 text-sm uppercase tracking-wider">Resolution Rate</p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-black font-display text-amber-500">12 mins</p>
              <p className="text-slate-450 mt-2 text-sm uppercase tracking-wider">Average AI Response</p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-black font-display text-indigo-400">15,000</p>
              <p className="text-slate-450 mt-2 text-sm uppercase tracking-wider">Active Heroes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-display font-bold">Voices of the Community</h2>
          <p className="text-slate-400 mt-2">What local residents and municipal officers are saying.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-2xl border border-slate-800/40">
            <p className="text-sm text-slate-350 italic mb-6">
              "A pothole on my kids' route to school was getting ignored for months. I uploaded a picture, Gemini AI categorized it, and it was filled in 3 days!"
            </p>
            <div className="flex items-center space-x-3">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80" alt="Jane" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-bold text-slate-200">Jane Miller</p>
                <p className="text-xs text-slate-500">Parent & Resident</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-slate-800/40">
            <p className="text-sm text-slate-350 italic mb-6">
              "As a municipal manager, the AI categorization is a lifesaver. It automatically routes issues to our maintenance backlog, skipping manual sorting entirely."
            </p>
            <div className="flex items-center space-x-3">
              <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=80&q=80" alt="Dan" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-bold text-slate-200">Daniel Harris</p>
                <p className="text-xs text-slate-500">Sanitation Supervisor</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-slate-800/40">
            <p className="text-sm text-slate-350 italic mb-6">
              "The verification system makes it a game. I get points for verifying trash cleanups in my neighborhood. Getting badges makes me feel proud of my town!"
            </p>
            <div className="flex items-center space-x-3">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80" alt="Toby" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-bold text-slate-200">Toby Jenkins</p>
                <p className="text-xs text-slate-500">High School Student</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 mb-20 text-center relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600/20 to-emerald-600/10 border border-slate-800">
        <div className="absolute inset-0 bg-slate-900/60 -z-10" />
        <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">Ready to become a Community Hero?</h2>
        <p className="text-slate-400 mb-8 max-w-xl mx-auto text-sm sm:text-base">
          Join thousands of citizens cleaning up streets, fixing streetlights, and building safer, healthier neighborhoods.
        </p>
        <Link 
          to="/register" 
          className="inline-flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-8 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105"
        >
          <span>Create Free Account</span>
          <ArrowRight className="h-5 w-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Community Hero Inc. Built for Google Cloud Platform. All rights reserved.</p>
      </footer>

    </div>
  );
}
