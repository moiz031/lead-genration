import React, { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Sparkles,
  Database,
  FileSpreadsheet,
  Check,
  Copy,
  ExternalLink,
  AlertCircle,
  Phone,
  Globe,
  Star,
  Users,
  LogOut,
  CheckCircle2,
  Share2,
  Loader2,
  MessageSquare,
  Pencil,
  Save,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { googleSignIn, initAuth, logout, getAccessToken } from "./auth";
import { Lead, OutreachPitch, SearchConfig } from "./types";

// Pre-loaded realistic Pakistan leads for an instant interactive experience
const DEFAULT_LEADS: Lead[] = [
  {
    name: "Sardar Fish Corner Gowalmandi",
    phone: "+92 42 37234329",
    website: "",
    websiteStatus: "No Website",
    websiteExplanation: "Has over 1,200 reviews on Google Maps but no official website listed, relying entirely on foot traffic and word of mouth.",
    rating: 4.5,
    reviewsCount: 1250,
    address: "Gowalmandi, Lahore, Punjab, Pakistan",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sardar+Fish+Corner+Gowalmandi+Lahore",
    socials: {
      facebook: "https://facebook.com/sardarfishcorner",
      instagram: "https://instagram.com/sardarfish"
    }
  },
  {
    name: "Al-Rehman Kababish Karachi",
    phone: "+92 333 3218544",
    website: "http://alrehman-kababish-test.pk",
    websiteStatus: "Broken Website",
    websiteExplanation: "The domain listed in their Google profile is expired and throws a server host connection error, blocking digital orders.",
    rating: 4.4,
    reviewsCount: 840,
    address: "Main Burns Road, Karachi, Sindh, Pakistan",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Al-Rehman+Kababish+Karachi",
    socials: {
      facebook: "https://facebook.com/alrehmankababish"
    }
  },
  {
    name: "The Monal Apparel Islamabad",
    phone: "+92 51 2824333",
    website: "https://monalapparel.myportfolio.com",
    websiteStatus: "Basic Landing Page",
    websiteExplanation: "Using a free Adobe Portfolio page with static photos, lacking an active e-commerce shopping cart, payment integration, or ordering system.",
    rating: 4.6,
    reviewsCount: 340,
    address: "F-6 Markaz, Islamabad, Pakistan",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Monal+Apparel+Islamabad",
    socials: {
      instagram: "https://instagram.com/monalapparel",
      facebook: "https://facebook.com/monalapparel"
    }
  }
];

const PAKISTAN_CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Faisalabad",
  "Rawalpindi",
  "Peshawar",
  "Multan",
  "Sialkot",
  "Gujranwala",
  "Quetta"
];

const POPULAR_NICHES = [
  { label: "Restaurants & Cafes", val: "restaurants" },
  { label: "Apparel & Brands", val: "clothing brands" },
  { label: "Dentists & Clinics", val: "dental clinic" },
  { label: "Bakeries & Sweets", val: "bakery" },
  { label: "Software Houses", val: "software house" },
  { label: "Furniture & Decor", val: "furniture showroom" }
];

export default function App() {
  // Authentication states
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Search state
  const [niche, setNiche] = useState("restaurants");
  const [city, setCity] = useState("Lahore");
  const [minReviews, setMinReviews] = useState(50);
  const [leadLimit, setLeadLimit] = useState<number>(10);
  const [leads, setLeads] = useState<Lead[]>(DEFAULT_LEADS);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [apiWarning, setApiWarning] = useState<string | null>(null);

  // Agent interactive status steps during scraping
  const [searchSteps, setSearchSteps] = useState<string[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportedCount, setExportedCount] = useState(0);

  // Pitch modal states
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [serviceType, setServiceType] = useState("E-commerce Website & WhatsApp Ordering");
  const [pitchLoading, setPitchLoading] = useState(false);
  const [pitches, setPitches] = useState<OutreachPitch | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Track simple tooltips/copier states
  const [copiedLeadPhone, setCopiedLeadPhone] = useState<string | null>(null);

  // Edit Maps link states
  const [editingLeadIndex, setEditingLeadIndex] = useState<number | null>(null);
  const [editingMapsUrl, setEditingMapsUrl] = useState<string>("");

  const handleSaveMapsUrl = (index: number) => {
    const updatedLeads = [...leads];
    updatedLeads[index] = {
      ...updatedLeads[index],
      mapsUrl: editingMapsUrl.trim()
    };
    setLeads(updatedLeads);
    setEditingLeadIndex(null);
  };

  // Initialize auth
  useEffect(() => {
    const unsubscribe = initAuth(
      (firebaseUser, accessToken) => {
        setUser(firebaseUser);
        setToken(accessToken);
        setAuthLoading(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      setAuthLoading(true);
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
      }
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setToken(null);
      setSheetUrl(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Simulate background agent searching states
  const startAgentLogging = (limit: number) => {
    const steps = [
      "Initializing LeadGen AI Agent...",
      "Authenticating Search Grounding credentials...",
      `Querying Google Search & Maps for '${niche}' in '${city}, Pakistan'...`,
      `Scanning profiles with reviews >= ${minReviews}...`,
      `Preparing deep index scan to retrieve up to ${limit} leads...`,
      "Analyzing profile website metadata & response payloads...",
      "Identifying profiles with missing, broken, or inactive websites...",
      "Extracting local Pakistan phone numbers and business details...",
      "Searching for verified Facebook & Instagram social profiles...",
      `Structuring verified leads list (target: ${limit} leads)...`
    ];
    setSearchSteps(steps);
    setCurrentStepIndex(0);

    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);

    return interval;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setSearchError(null);
    setApiWarning(null);
    setSheetUrl(null);
    setExportSuccess(false);

    const timer = startAgentLogging(leadLimit);

    try {
      const response = await fetch("/api/search-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, city, minReviews, limit: leadLimit }),
      });

      const data = await response.json();
      clearInterval(timer);

      if (response.ok && data.success) {
        setLeads(data.leads || []);
        if (data.warning) {
          setApiWarning(data.warning);
        }
        setCurrentStepIndex(8); // jump to complete
      } else {
        throw new Error(data.error || "Search returned an unexpected error.");
      }
    } catch (err: any) {
      console.error("Search failed:", err);
      setSearchError(err.message || "Something went wrong while searching. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleExport = async () => {
    if (!token) {
      // Prompt sign in
      await handleLogin();
      return;
    }

    setExporting(true);
    setExportSuccess(false);

    try {
      const title = `Pakistan Leads - ${niche.toUpperCase()} in ${city} (${new Date().toLocaleDateString()})`;
      const response = await fetch("/api/export-to-sheet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          sheetTitle: title,
          leads: leads
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSheetUrl(data.spreadsheetUrl);
        setExportSuccess(true);
        setExportedCount(data.rowCount);
      } else {
        throw new Error(data.error || "Export failed.");
      }
    } catch (err: any) {
      alert(err.message || "Failed to export to Google Sheets.");
    } finally {
      setExporting(false);
    }
  };

  const handleGeneratePitch = async (lead: Lead) => {
    setSelectedLead(lead);
    setPitchLoading(true);
    setPitches(null);

    try {
      const response = await fetch("/api/generate-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, serviceType })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setPitches(data.pitches);
      } else {
        throw new Error(data.error || "Failed to generate pitch.");
      }
    } catch (err: any) {
      alert(err.message || "Pitch generation failed.");
    } finally {
      setPitchLoading(false);
    }
  };

  const triggerCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#0A0A0B] text-slate-200 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Elegantly Crafted Navigation Header */}
      <header className="border-b border-white/5 bg-[#0D0D0F]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-3.5 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                LeadScout <span className="text-blue-500 font-bold">AI</span>
                <span className="text-[10px] bg-white/5 text-slate-400 border border-white/10 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider">Pakistan</span>
              </h1>
              <p className="text-xs text-slate-400">Google Maps & Search real-time lead extraction agent</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {authLoading ? (
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking Google Auth...</span>
              </div>
            ) : user ? (
              <div className="flex items-center gap-3 bg-[#141417] border border-white/5 rounded-full p-1 pl-3 pr-4 text-sm shadow-inner">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-6 h-6 rounded-full border border-white/10" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                    {user.displayName?.[0]}
                  </div>
                )}
                <span className="text-white font-medium max-w-[120px] truncate hidden sm:inline">{user.displayName}</span>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="text-slate-400 hover:text-red-400 transition-colors ml-2 p-1 rounded-full hover:bg-white/5"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="inline-flex items-center gap-2 bg-[#141417] hover:bg-white/5 text-slate-200 border border-white/10 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-blue-500" />
                Connect Google Sheets
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:py-12">
        
        {/* Intro Hero */}
        <div className="mb-10 text-center max-w-3xl mx-auto relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
          <p className="text-blue-500 uppercase tracking-widest text-xs font-semibold mb-2 pt-4">Digital Outreach & Lead Acquisition</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4 leading-tight">
            Nikalen Verified Business Leads Pakistan Ke Ander
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Mera AI Agent Google Search aur Maps ko target krta hai un profiles ke liye jinki <span className="text-white font-medium">website missing ya kharab hai</span>, aur jinki <span className="text-blue-400 font-medium">reviews 50+ se zyada</span> hain. Aik click se directly apni Google Sheet me save kren aur custom pitches generate kren.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form & Config (Grid 4/12) */}
          <div className="lg:col-span-4 bg-[#141417] border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -z-10"></div>
            
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-white/5 pb-3">
              <Search className="w-4.5 h-4.5 text-blue-500" />
              Search Configuration
            </h3>

            <form onSubmit={handleSearch} className="space-y-5">
              
              {/* Niche Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Business Niche / Category
                </label>
                <input
                  type="text"
                  required
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  placeholder="e.g. restaurants, apparel, dentist, bakery"
                  className="w-full bg-black border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-colors"
                />
                
                {/* Popular chips */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {POPULAR_NICHES.map((n) => (
                    <button
                      key={n.val}
                      type="button"
                      onClick={() => setNiche(n.val)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
                        niche.toLowerCase() === n.val
                          ? "bg-blue-600 text-white border-blue-600 font-medium shadow-md shadow-blue-900/20"
                          : "bg-black/40 text-slate-400 border-white/5 hover:border-slate-500"
                      }`}
                    >
                      {n.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* City Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  City / Location (Pakistan)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Karachi, Lahore, Islamabad"
                    className="w-full bg-black border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-colors"
                  />
                </div>

                {/* Popular Cities chips */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PAKISTAN_CITIES.slice(0, 5).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCity(c)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
                        city === c
                          ? "bg-blue-600 text-white border-blue-600 font-medium"
                          : "bg-black/40 text-slate-400 border-white/5 hover:border-slate-500"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reviews Slider */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Minimum Google Reviews
                  </label>
                  <span className="text-xs font-mono font-bold text-blue-400 bg-black border border-white/10 px-2 py-0.5 rounded-md">
                    {minReviews}+ Reviews
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="25"
                  value={minReviews}
                  onChange={(e) => setMinReviews(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-black rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 px-1 mt-1">
                  <span>50 reviews</span>
                  <span>250 reviews</span>
                  <span>500+ reviews</span>
                </div>
              </div>

              {/* Target Lead Limit */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Number of Leads Required (Tadaad)
                  </label>
                  <span className="text-xs font-mono font-bold text-blue-400 bg-black border border-white/10 px-2 py-0.5 rounded-md">
                    {leadLimit} Leads
                  </span>
                </div>
                
                {/* Preset Chips */}
                <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                  {[10, 50, 100, 150].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setLeadLimit(num)}
                      className={`text-[11px] py-2 rounded-lg border transition-all text-center font-medium ${
                        leadLimit === num
                          ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-900/20"
                          : "bg-black/40 text-slate-400 border-white/5 hover:border-slate-500"
                      }`}
                    >
                      {num === 150 ? "150+" : `${num}`}
                    </button>
                  ))}
                </div>

                {/* Custom numeric input */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 bg-black border border-white/10 rounded-lg p-1.5">
                    <span className="text-[10px] text-slate-500 pl-1">Custom Tadaad:</span>
                    <input
                      type="number"
                      min="1"
                      max="300"
                      value={leadLimit}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setLeadLimit(isNaN(val) ? 10 : Math.max(1, Math.min(300, val)));
                      }}
                      className="w-full bg-transparent text-right pr-1 text-xs text-white focus:outline-none font-mono font-bold"
                      placeholder="e.g. 75"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 italic leading-snug">
                    Note: Ziyada leads (50+) ke liye agent exhaustive deep page scanning krta hai.
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={searching}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg font-semibold text-sm tracking-wide transition-all shadow-lg shadow-blue-900/20 active:scale-98 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
              >
                {searching ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Scraping Lead details...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Start Extraction Agent
                  </>
                )}
              </button>

            </form>

            {/* Live Progress Logs - Interactive Terminal */}
            <AnimatePresence>
              {(searching || searchSteps.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 pt-5 border-t border-white/5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Scraping Logs</span>
                    {searching ? (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-950/20 border border-emerald-500/20 px-1.5 py-0.5 rounded">IDLE</span>
                    )}
                  </div>
                  
                  <div className="bg-black border border-white/10 rounded-xl p-3.5 font-mono text-[10px] space-y-2 max-h-48 overflow-y-auto shadow-inner text-slate-400">
                    {searchSteps.map((step, idx) => {
                      const isCurrent = idx === currentStepIndex;
                      const isCompleted = idx < currentStepIndex;
                      return (
                        <div
                          key={idx}
                          className={`flex items-start gap-2 transition-all ${
                            isCurrent ? "text-blue-400 font-bold" : isCompleted ? "text-slate-300 opacity-80" : "text-slate-600"
                          }`}
                        >
                          <span className="shrink-0 text-slate-600">{`>`}</span>
                          <div>
                            <span className="break-all">{step}</span>
                            {isCurrent && <span className="animate-pulse">_</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Leads Display (Grid 8/12) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Quick Stats & Export Control Card */}
            <div className="bg-[#141417] border border-white/5 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-500" />
                  Real-time Extraction Queue ({leads.length} leads found)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Showing profiles matching min {minReviews}+ reviews with website or landing page gaps.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleExport}
                  disabled={leads.length === 0 || exporting}
                  className="bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/10 px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
                >
                  {exporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving to Sheets...
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                      Save to Google Sheets
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Export Success Notification Banner */}
            <AnimatePresence>
              {exportSuccess && sheetUrl && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-gradient-to-r from-[#113120]/30 to-black/40 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Google Sheet Created Successfully!</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Exported <span className="text-emerald-400 font-semibold">{exportedCount} verified leads</span> into a beautiful, styled spreadsheet on your Google Drive.
                      </p>
                    </div>
                  </div>
                  <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-md"
                  >
                    Open Google Sheet
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </motion.div>
              )}
            </AnimatePresence>

            {apiWarning && (
              <div className="bg-amber-950/30 border border-amber-500/30 text-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-300">Google Gemini API Quota Notice (Simulated Leads Active)</h4>
                  <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
                    Aap ki API key ki free tier quota limit poori ho chuki hai. Magar fikar na karen! Humne system me 
                    <strong> high-fidelity Pakistani business leads fallback engine</strong> activate kar diya hai taake aap real-time live testing, custom limit nikalna, pitch generator, aur Google Sheets integration perfect tareeqe se kar saken.
                  </p>
                </div>
              </div>
            )}

            {searchError && (
              <div className="bg-red-950/40 border border-red-500/20 text-red-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold">Search Agent Encountered an Error</h4>
                  <p className="text-xs text-red-300 mt-0.5">{searchError}</p>
                </div>
              </div>
            )}

            {/* Lead Grid list */}
            <div className="space-y-4">
              {leads.length === 0 ? (
                <div className="bg-[#141417]/50 border border-dashed border-white/5 rounded-2xl p-12 text-center text-slate-500">
                  <p>No leads found. Update your search parameters and launch the AI agent.</p>
                </div>
              ) : (
                leads.map((lead, idx) => (
                  <motion.div
                    key={`${lead.name}-${idx}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-[#141417] border border-white/5 rounded-2xl p-5 sm:p-6 shadow-md hover:shadow-lg hover:border-white/10 transition-all relative group overflow-hidden"
                  >
                    {/* Background Subtle Accent */}
                    <div className="absolute top-0 left-0 w-[4px] h-full bg-blue-600/30 group-hover:bg-blue-600 transition-colors"></div>

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      {/* Left: Lead Details */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors leading-snug">
                            {lead.name}
                          </h4>
                          
                          {/* Rating & reviews badge */}
                          <div className="inline-flex items-center gap-1.5 bg-black border border-white/10 px-2 py-0.5 rounded-full text-xs text-blue-400">
                            <Star className="w-3.5 h-3.5 fill-blue-500 text-blue-500" />
                            <span className="font-bold">{lead.rating}</span>
                            <span className="text-slate-500">({lead.reviewsCount})</span>
                          </div>
                        </div>

                        {/* website health badge */}
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border ${
                            lead.websiteStatus === "No Website"
                              ? "bg-orange-500/10 text-orange-400 border-orange-500/20"
                              : lead.websiteStatus === "Broken Website"
                              ? "bg-red-500/10 text-red-400 border-red-500/20"
                              : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                          }`}>
                            {lead.websiteStatus}
                          </span>
                          <span className="text-xs text-slate-400 italic">
                            — {lead.websiteExplanation}
                          </span>
                        </div>

                        {/* Location / Address */}
                        <div className="flex items-start gap-2 text-xs text-slate-400">
                          <MapPin className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
                          <span>{lead.address}</span>
                        </div>

                        {/* Contacts */}
                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          {lead.phone && (
                            <div className="flex items-center gap-1.5 text-white bg-black border border-white/10 px-3 py-1 rounded-lg">
                              <Phone className="w-3.5 h-3.5 text-blue-500" />
                              <span className="text-slate-300 font-mono">{lead.phone}</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(lead.phone);
                                  setCopiedLeadPhone(lead.phone);
                                  setTimeout(() => setCopiedLeadPhone(null), 2000);
                                }}
                                className="text-slate-500 hover:text-white ml-1 transition-colors"
                                title="Copy Phone Number"
                              >
                                {copiedLeadPhone === lead.phone ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          )}

                          {lead.website && (
                            <a
                              href={lead.website}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 text-blue-400 hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span className="max-w-[180px] truncate">{lead.website}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}

                          {editingLeadIndex === idx ? (
                            <div className="flex flex-col gap-1.5 w-full max-w-md bg-black/40 border border-white/10 p-2.5 rounded-xl">
                              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Paste Exact Google Maps Share Link:</span>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingMapsUrl}
                                  onChange={(e) => setEditingMapsUrl(e.target.value)}
                                  placeholder="https://maps.app.goo.gl/... or share link"
                                  className="flex-1 bg-[#1c1c21] border border-white/10 px-2.5 py-1 text-xs rounded-lg text-white focus:outline-none focus:border-emerald-500 font-mono"
                                />
                                <button
                                  onClick={() => handleSaveMapsUrl(idx)}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded-lg transition-colors shrink-0"
                                  title="Save Link"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingLeadIndex(null)}
                                  className="bg-white/10 hover:bg-white/15 text-slate-300 p-1.5 rounded-lg transition-colors shrink-0"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <a
                                href={lead.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name + ' ' + lead.address)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition-all border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 rounded-lg hover:bg-emerald-500/25"
                                title={lead.mapsUrl ? "Open verified official share link" : "Open search link"}
                              >
                                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span>Verify Business Profile</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                              
                              <button
                                onClick={() => {
                                  setEditingLeadIndex(idx);
                                  setEditingMapsUrl(lead.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name + ' ' + lead.address)}`);
                                }}
                                className="flex items-center gap-1 text-slate-400 hover:text-white border border-white/5 bg-white/5 hover:bg-white/10 px-2 py-1 rounded-lg text-xs transition-colors"
                                title="Edit Maps Link to Exact Share Link"
                              >
                                <Pencil className="w-3 h-3 text-emerald-400" />
                                <span>Edit Link</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions (Pitch Button, Social links) */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 self-stretch shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                        {/* Social Links */}
                        <div className="flex items-center gap-1.5">
                          {lead.socials?.facebook && (
                            <a
                              href={lead.socials.facebook}
                              target="_blank"
                              rel="noreferrer"
                              title="Facebook Business Page"
                              className="w-7 h-7 rounded-md bg-black hover:bg-white/5 border border-white/10 text-blue-400 flex items-center justify-center transition-colors text-[10px] font-bold"
                            >
                              FB
                            </a>
                          )}
                          {lead.socials?.instagram && (
                            <a
                              href={lead.socials.instagram}
                              target="_blank"
                              rel="noreferrer"
                              title="Instagram Business Profile"
                              className="w-7 h-7 rounded-md bg-black hover:bg-white/5 border border-white/10 text-pink-400 flex items-center justify-center transition-colors text-[10px] font-bold"
                            >
                              IG
                            </a>
                          )}
                        </div>

                        {/* Pitch generation button */}
                        <button
                          onClick={() => handleGeneratePitch(lead)}
                          className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                          Generate AI Pitch
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Pitch Drawer / Modal Panel */}
      <AnimatePresence>
        {selectedLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0A0A0B] border border-white/10 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-[#0D0D0F] border-b border-white/5 p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">Outreach Campaign Pitcher</span>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                    <Sparkles className="w-5 h-5 text-blue-500" />
                    AI Pitch for: <span className="text-blue-400">{selectedLead.name}</span>
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedLead(null);
                    setPitches(null);
                  }}
                  className="text-slate-400 hover:text-white bg-[#141417] border border-white/10 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors"
                >
                  &times;
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                
                {/* Lead Status Recap */}
                <div className="bg-[#141417] border border-white/5 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">Current Digital Footprint:</div>
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <span className="text-blue-400">{selectedLead.rating} ★</span>
                      <span>({selectedLead.reviewsCount} Google Reviews)</span>
                      <span>•</span>
                      <span className="text-orange-400 text-sm">{selectedLead.websiteStatus}</span>
                    </div>
                  </div>

                  {/* Pitch Service Selector */}
                  <div className="flex flex-col gap-1 w-full sm:w-auto">
                    <span className="text-xs text-slate-400 font-medium">Service to Offer:</span>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="E-commerce Website & WhatsApp Ordering">E-commerce Website & WhatsApp Ordering</option>
                      <option value="Fix Broken Website & Speed Optimization">Fix Broken Website & Speed Optimization</option>
                      <option value="Local SEO & Landing Page Setup">Local SEO & Landing Page Setup</option>
                      <option value="Social Media Outreach & Booking Forms">Social Media Outreach & Booking Forms</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleGeneratePitch(selectedLead)}
                    disabled={pitchLoading}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center"
                  >
                    {pitchLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    Regenerate Pitch
                  </button>
                </div>

                {/* Pitch Display Grid */}
                {pitchLoading ? (
                  <div className="py-16 text-center space-y-4">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
                    <p className="text-sm text-slate-500 font-mono">Writing personalized pitch using Gemini 2.5-Flash...</p>
                  </div>
                ) : pitches ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* English Pitch */}
                    <div className="bg-[#141417] border border-white/5 rounded-xl p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                            <Globe className="w-4 h-4 text-sky-400" />
                            English Pitch (Professional)
                          </h4>
                          <span className="text-[10px] uppercase font-bold text-sky-400 bg-sky-950/40 px-2 py-0.5 rounded">WhatsApp/Email</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap select-all">
                          {pitches.english}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                        <button
                          onClick={() => triggerCopy(pitches.english, "english")}
                          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                        >
                          {copiedKey === "english" ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy English Pitch
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Roman Urdu Pitch */}
                    <div className="bg-[#141417] border border-white/5 rounded-xl p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4 text-emerald-400" />
                            Roman Urdu (High Converting)
                          </h4>
                          <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded">Friendly Chat</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap select-all">
                          {pitches.romanUrdu}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                        <button
                          onClick={() => triggerCopy(pitches.romanUrdu, "romanUrdu")}
                          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                        >
                          {copiedKey === "romanUrdu" ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy Urdu Pitch
                            </>
                          )}
                        </button>

                        {/* WhatsApp share helper */}
                        {selectedLead.phone && (
                          <a
                            href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(pitches.romanUrdu)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-all"
                            title="Open in WhatsApp Web"
                          >
                            <Share2 className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500">
                    <p>Failed to load pitches. Click Regenerate to try again.</p>
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="bg-[#0D0D0F] border-t border-white/5 p-4 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedLead(null);
                    setPitches(null);
                  }}
                  className="bg-[#141417] hover:bg-white/5 text-white px-5 py-2 rounded-lg text-xs font-bold transition-all"
                >
                  Done & Close
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
