import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Camera, 
  MapPin, 
  Sparkles, 
  Send, 
  AlertCircle, 
  Check,
  Brain,
  Trash2,
  Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import L from 'leaflet';

export default function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState(37.7749);
  const [longitude, setLongitude] = useState(-122.4194);

  // AI-populated Fields
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [severity, setSeverity] = useState('Moderate');
  const [department, setDepartment] = useState('Municipal Corporation');
  
  // Status Flags
  const [loadingAI, setLoadingAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiAnalysisDone, setAiAnalysisDone] = useState(false);
  const [confidence, setConfidence] = useState(null);
  const [error, setError] = useState('');

  // Map Refs
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Initializing Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy existing map instance if it exists
    if (mapRef.current) {
      mapRef.current.remove();
    }

    // Initialize Map centered at SF or detected coords
    const map = L.map(mapContainerRef.current).setView([latitude, longitude], 13);
    mapRef.current = map;

    // Load OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Custom Blue Pin icon
    const customIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    // Create marker
    const marker = L.marker([latitude, longitude], {
      draggable: true,
      icon: customIcon
    }).addTo(map);
    markerRef.current = marker;

    // On Drag End, update coordinates
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      setLatitude(position.lat.toFixed(6));
      setLongitude(position.lng.toFixed(6));
    });

    // On Map Click, move marker and update coordinates
    map.on('click', (e) => {
      const position = e.latlng;
      marker.setLatLng(position);
      setLatitude(position.lat.toFixed(6));
      setLongitude(position.lng.toFixed(6));
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update map marker when latitude/longitude changes externally
  const updateMapMarker = (lat, lng) => {
    if (mapRef.current && markerRef.current) {
      const latLng = new L.LatLng(lat, lng);
      markerRef.current.setLatLng(latLng);
      mapRef.current.setView(latLng, 14);
    }
  };

  // Image Upload handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  // Geolocation detector
  const detectLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          // Pre-fill location string
          setLocation(`Nearby Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          updateMapMarker(lat, lng);
        },
        (error) => {
          console.warn('Geolocation denied or failed, falling back to mock SF address.');
          // Use SF mock coords
          const mockLat = 37.7749 + (Math.random() - 0.5) * 0.02;
          const mockLng = -122.4194 + (Math.random() - 0.5) * 0.02;
          setLatitude(mockLat.toFixed(6));
          setLongitude(mockLng.toFixed(6));
          setLocation('850 Valencia St, San Francisco, CA');
          updateMapMarker(mockLat, mockLng);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  // Run Gemini AI analysis
  const analyzeWithAI = async () => {
    if (!description && !imageFile) {
      return setError('Please provide either a text description or an image first to run AI Triage.');
    }
    setError('');
    setLoadingAI(true);

    try {
      const formData = new FormData();
      formData.append('description', description);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch('/api/issues/analyze', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const result = await res.json();
        setCategory(result.category);
        setPriority(result.priority);
        setSeverity(result.severity);
        setDepartment(result.department);
        setConfidence(result.confidence);
        setAiAnalysisDone(true);

        // Autofill title if it was empty
        if (!title && result.summary) {
          setTitle(result.summary);
        }
      } else {
        throw new Error('Analysis endpoint returned error status.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to analyze with AI. Please set classifications manually.');
    } finally {
      setLoadingAI(false);
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !location) {
      return setError('Please fill in Title, Description, and Location.');
    }
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category || 'Public Infrastructure Issues');
      formData.append('priority', priority);
      formData.append('severity', severity);
      formData.append('department', department);
      formData.append('location', location);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);
      formData.append('reporterUid', user?.uid || '');
      formData.append('reporterName', user?.displayName || 'Citizen');

      if (imageFile) {
        formData.append('imageFile', imageFile);
      }

      const res = await fetch('/api/issues', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        // Trigger Confetti!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });

        // Redirect to feed after 1.5 seconds
        setTimeout(() => {
          navigate('/feed');
        }, 1500);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to submit report. Please try again.');
        setSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Failed to file report.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          Report Hyperlocal Civic Issue 🛡️
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload details and let our AI engine triage, categorize, and assign your report to departments.
        </p>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-450 text-xs p-4 rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Image, Description, AI Trigger */}
        <div className="space-y-6 glass-card p-6 rounded-3xl border border-slate-800">
          <h2 className="text-sm font-semibold text-slate-300 border-b border-slate-800 pb-3">
            1. Describe & Capture
          </h2>

          {/* Image Uploader */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Upload Image of Issue
            </label>
            
            {imagePreview ? (
              <div className="relative group rounded-2xl overflow-hidden border border-slate-800 aspect-video bg-slate-950 flex items-center justify-center">
                <img 
                  src={imagePreview} 
                  alt="Issue Preview" 
                  className="max-h-full object-contain w-full"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview('');
                  }}
                  className="absolute top-3 right-3 p-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-900/30 text-rose-400 rounded-xl transition-all"
                  title="Remove Image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-800 hover:border-slate-700/80 rounded-2xl p-8 text-center bg-slate-900/20 transition-all relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Camera className="h-10 w-10 text-slate-500 mx-auto mb-4" />
                <p className="text-sm font-medium text-slate-300">Click or drag image file here</p>
                <p className="text-[10px] text-slate-500 mt-2">Supports JPG, PNG (Max 5MB)</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              rows={4}
              placeholder="Please describe what the problem is, where exactly it is located, and any hazards associated with it..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* AI Triage Trigger */}
          <div className="pt-2">
            <button
              type="button"
              onClick={analyzeWithAI}
              disabled={loadingAI}
              className={`w-full py-3.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 border transition-all ${
                aiAnalysisDone 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-550/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500/30 shadow-lg shadow-indigo-600/10'
              }`}
            >
              {loadingAI ? (
                <>
                  <Brain className="h-4 w-4 animate-spin text-white" />
                  <span>Gemini Triage Analyzing Report...</span>
                </>
              ) : aiAnalysisDone ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>Triage Complete (Confidence: {Math.round(confidence * 100)}%) - Re-run AI</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Analyze & Classify with Gemini AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Outputs, Location Detection, Map */}
        <div className="space-y-6 glass-card p-6 rounded-3xl border border-slate-800">
          <h2 className="text-sm font-semibold text-slate-300 border-b border-slate-800 pb-3">
            2. Classification & Location
          </h2>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Report Title
            </label>
            <input
              type="text"
              placeholder="e.g. Broken Water Pipe near central park"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* AI Autofilled parameters grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-900">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Category {aiAnalysisDone && <span className="text-indigo-400 font-bold ml-1">AI</span>}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-250 text-xs focus:outline-none"
              >
                <option value="">Select Category</option>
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

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Department {aiAnalysisDone && <span className="text-indigo-400 font-bold ml-1">AI</span>}
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-250 text-xs focus:outline-none"
              >
                <option value="Municipal Corporation">Municipal Corporation</option>
                <option value="Water Department">Water Department</option>
                <option value="Electricity Department">Electricity Department</option>
                <option value="Road Maintenance">Road Maintenance</option>
                <option value="Sanitation">Sanitation</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Priority {aiAnalysisDone && <span className="text-indigo-400 font-bold ml-1">AI</span>}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-250 text-xs focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Severity {aiAnalysisDone && <span className="text-indigo-400 font-bold ml-1">AI</span>}
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-250 text-xs focus:outline-none"
              >
                <option value="Minor">Minor</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>
          </div>

          {/* Location details */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Street Address / Location
              </label>
              <button
                type="button"
                onClick={detectLocation}
                className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
              >
                <MapPin className="h-3 w-3" />
                <span>Auto-detect location</span>
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. 500 Market St, San Francisco, CA"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* Mini Interactive Map container */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Drag marker to pinpoint exact location coordinates
            </label>
            <div 
              ref={mapContainerRef} 
              className="h-[180px] w-full rounded-2xl border border-slate-800/80 overflow-hidden relative z-10" 
            />
            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2 px-1">
              <span>Latitude: {latitude}</span>
              <span>Longitude: {longitude}</span>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-2xl shadow-xl shadow-emerald-500/10 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-slate-950" />
              ) : (
                <>
                  <Send className="h-5 w-5 text-slate-950" />
                  <span>Submit Community Report</span>
                </>
              )}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
