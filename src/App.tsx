import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  CloudIcon, 
  ChevronRight,
  ChevronLeft,
  Stars,
  Vote as VoteIcon,
  LogOut,
  ArrowUpRight,
  TrendingUp,
  Award,
  Menu,
  X
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { CATEGORIES } from "./constants";

type Vote = {
  category: string;
  option: string;
};

type Stats = Record<string, Record<string, number>>;

// Passwords (Examples)
const ADMIN_PASSWORD = "ADMIN_STATS_2026";

export default function App() {
  const [currentPage, setCurrentPage] = useState<"landing" | "login_admin" | "vote" | "stats">("landing");
  const [selectedVotes, setSelectedVotes] = useState<Record<string, string>>({});
  const [stats, setStats] = useState<Stats>({});
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Load any local votes
  useEffect(() => {
    const savedVotes = localStorage.getItem("my_star_votes");
    if (savedVotes) setSelectedVotes(JSON.parse(savedVotes));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const gasUrl = (import.meta as any).env.VITE_GOOGLE_APPS_SCRIPT_URL;
    if (!gasUrl || gasUrl.includes("...")) return;

    try {
      setIsRefreshing(true);
      const response = await fetch(gasUrl);
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error("Stats fetch error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPage === "login_admin") {
      if (password.toUpperCase() === ADMIN_PASSWORD) {
        setCurrentPage("stats");
        setError(null);
        setPassword("");
      } else {
        setError("Access Denied: Incorrect Admin Key");
      }
    }
  };

  const handleVote = (categoryId: string, option: string) => {
    const newVotes = { ...selectedVotes, [categoryId]: option };
    setSelectedVotes(newVotes);
    localStorage.setItem("my_star_votes", JSON.stringify(newVotes));
  };

  const handleSubmitVotes = async () => {
    const votesArray: Vote[] = Object.entries(selectedVotes).map(([categoryId, option]) => ({
      category: categoryId,
      option: option as string
    }));

    if (votesArray.length === 0) return;

    setIsSubmitting(true);
    setError(null);

    const gasUrl = (import.meta as any).env.VITE_GOOGLE_APPS_SCRIPT_URL;
    if (!gasUrl || gasUrl.includes("...")) {
      setShowSuccess(true);
      setError("Dev Mode: GAS URL not configured. Votes saved locally.");
      setTimeout(() => setShowSuccess(false), 5000);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ votes: votesArray }),
      });

      if (!response.ok) throw new Error("Server error");
      
      const result = await response.json();
      if (result.status === "error") throw new Error(result.message);

      setShowSuccess(true);
      setSelectedVotes({});
      localStorage.removeItem("my_star_votes");
      
      // Scroll to top to "refresh" the view
      window.scrollTo({ top: 0, behavior: 'smooth' });

      setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
      fetchStats();
    } catch (err) {
      console.error("Submission error:", err);
      setError("Communication failure. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalGlobalVotes = useMemo(() => {
    return Object.values(stats).reduce((total: number, cat) => 
      total + Object.values(cat as Record<string, number>).reduce((s, count) => s + (count as number), 0), 
    0) as number;
  }, [stats]);

  // UI Components
  const PageWrapper = ({ children, ...props }: { children: React.ReactNode, [key: string]: any }) => (
    <motion.div
      {...props}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="min-h-screen magazine-grid pb-20"
    >
      {children}
    </motion.div>
  );

  return (
    <div className="font-sans antialiased">
      <AnimatePresence mode="wait">
        {currentPage === "landing" && (
          <PageWrapper key="landing">
            <div className="flex flex-col items-center justify-center min-h-screen px-4 py-20 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-8"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-600 font-bold tracking-widest text-xs uppercase mb-6 shadow-sm">
                  <Stars className="w-4 h-4" />
                  Edition 2026
                </div>
                <h1 className="text-7xl md:text-9xl font-display uppercase leading-[0.8] mb-6 tracking-tighter text-stone-900">
                  STAR <br /> <span className="text-red-600">POLL</span>
                </h1>
                <p className="max-w-xl mx-auto text-stone-500 font-serif italic text-xl leading-relaxed mb-12">
                  "The annual student choice awards: Celebrating excellence, 
                  personality, and the heartbeat of our school magazine."
                </p>
              </motion.div>

              <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl">
                <button
                  onClick={() => setCurrentPage("vote")}
                  className="flex-1 group relative overflow-hidden bg-stone-900 text-white rounded-3xl p-8 transition-all hover:scale-[1.02] shadow-2xl"
                >
                  <div className="relative z-10 text-left">
                    <VoteIcon className="w-10 h-10 mb-4 text-red-400" />
                    <h3 className="text-3xl font-heading font-bold mb-2">Cast Your Vote</h3>
                    <p className="text-stone-400 text-sm">Open to all students</p>
                  </div>
                  <ArrowUpRight className="absolute top-6 right-6 w-8 h-8 text-stone-700 group-hover:text-red-400 transition-colors" />
                </button>

                <button
                  onClick={() => setCurrentPage("login_admin")}
                  className="flex-1 group relative overflow-hidden bg-white border-2 border-stone-200 rounded-3xl p-8 transition-all hover:scale-[1.02] hover:border-red-300 shadow-xl"
                >
                  <div className="relative z-10 text-left">
                    <BarChart3 className="w-10 h-10 mb-4 text-stone-400 group-hover:text-red-500 transition-colors" />
                    <h3 className="text-3xl font-heading font-bold mb-2">View Results</h3>
                    <p className="text-stone-500 text-sm">Admin Access Only</p>
                  </div>
                  <ArrowUpRight className="absolute top-6 right-6 w-8 h-8 text-stone-100 group-hover:text-red-500 transition-colors" />
                </button>
              </div>

              <div className="mt-20 flex gap-12 border-t border-stone-200 pt-12 text-stone-400 font-heading font-medium text-xs tracking-[0.2em] uppercase">
                <span>01. Community</span>
                <span>02. Transparency</span>
                <span>03. Excellence</span>
              </div>
            </div>
          </PageWrapper>
        )}

        {currentPage === "login_admin" && (
          <PageWrapper key="login">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="w-full max-w-md">
                <button 
                  onClick={() => setCurrentPage("landing")}
                  className="mb-8 flex items-center gap-2 text-stone-400 hover:text-stone-900 transition-colors font-bold uppercase tracking-widest text-xs"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Entrance
                </button>
                
                <div className="bg-white rounded-[40px] p-10 md:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] border border-stone-100">
                  <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-8">
                    <Lock className="w-8 h-8 text-red-600" />
                  </div>
                  <h2 className="text-4xl font-heading font-black mb-2 tracking-tight">
                    Admin Intelligence
                  </h2>
                  <p className="text-stone-500 mb-8 font-serif italic">
                    Restricted area. Please provide your administrator key.
                  </p>

                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 ml-4">
                        Secure Access Code
                      </label>
                      <input 
                        autoFocus
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Admin Key"
                        className="w-full px-8 py-5 rounded-2xl bg-stone-50 border-2 border-stone-100 focus:border-red-500 focus:bg-white focus:outline-none text-xl font-bold transition-all placeholder:text-stone-200"
                      />
                    </div>
                    {error && (
                      <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-red-600 font-bold text-sm bg-red-50 p-4 rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                      </motion.p>
                    )}
                    <button className="w-full bg-stone-900 text-white font-black py-5 rounded-2xl text-lg shadow-xl hover:shadow-stone-900/20 active:scale-95 transition-all">
                      Grant Access
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </PageWrapper>
        )}

        {currentPage === "vote" && (
          <PageWrapper key="vote">
            <header className="sticky top-0 bg-white/80 backdrop-blur-xl border-b border-stone-200 z-50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center font-display text-xl">S</div>
                <h2 className="hidden md:block font-heading font-black uppercase tracking-tighter text-xl">Star Magazine <span className="text-red-600">2026</span></h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end mr-4">
                  <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">Progress</span>
                  <div className="text-sm font-bold text-stone-900">{Object.keys(selectedVotes).length} / {CATEGORIES.length}</div>
                </div>
                <button 
                  onClick={() => setCurrentPage("landing")}
                  className="bg-stone-100 hover:bg-stone-200 p-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5 text-stone-600" />
                </button>
              </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 pt-12 pb-32">
              <div className="mb-16">
                <h1 className="text-6xl md:text-8xl font-display uppercase tracking-tighter mb-4">Official <span className="text-red-600">Ballot</span></h1>
                <p className="text-xl font-serif italic text-stone-500 max-w-2xl">Scroll through the following categories and select your preferred candidates. Your voice shapes the history of Star Magazine.</p>
              </div>

              {showSuccess && (
                <motion.div 
                  initial={{ fixed: true, opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[60] w-full max-w-lg bg-red-600 text-white p-6 rounded-[32px] shadow-2xl flex items-center gap-4"
                >
                  <div className="bg-white/20 p-3 rounded-2xl">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Votes Received!</h4>
                    <p className="text-red-100 text-sm">Thank you for participating in the 2026 poll.</p>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {CATEGORIES.map((cat, idx) => (
                  <motion.section 
                    key={cat.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group relative"
                  >
                    <div className="mb-6 flex items-start gap-4">
                      <span className="font-heading font-black text-stone-200 text-4xl group-hover:text-red-100 transition-colors">{(idx + 1).toString().padStart(2, '0')}</span>
                      <div>
                        <h3 className="text-2xl font-heading font-black tracking-tight leading-tight mb-2 group-hover:text-red-700 transition-colors">{cat.title}</h3>
                        <div className="w-12 h-1 bg-stone-900 group-hover:bg-red-500 transition-all duration-500"></div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {cat.options.map(opt => (
                        <button
                          key={opt}
                          onClick={() => handleVote(cat.id, opt)}
                          className={`w-full relative px-6 py-5 rounded-2xl border-2 transition-all duration-300 font-bold text-left flex items-center justify-between
                            ${selectedVotes[cat.id] === opt
                              ? 'border-red-500 bg-red-50 text-red-900 shadow-lg shadow-red-200/50'
                              : 'border-stone-100 bg-white hover:border-red-200 hover:scale-[1.01] hover:shadow-md'
                            }`}
                        >
                          <span>{opt}</span>
                          {selectedVotes[cat.id] === opt && (
                            <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.section>
                ))}
              </div>

              {/* Submit Section */}
              <div className="mt-32 p-12 bg-stone-900 rounded-[48px] text-center text-white overflow-hidden relative">
                <Stars className="absolute -top-10 -right-10 w-40 h-40 text-stone-800 animate-pulse" />
                <Stars className="absolute -bottom-10 -left-10 w-40 h-40 text-stone-800 animate-pulse" />
                
                <h3 className="text-4xl md:text-5xl font-display uppercase tracking-tighter mb-4 relative z-10">Ready to <span className="text-red-500">Submit?</span></h3>
                <p className="text-stone-400 mb-10 max-w-xl mx-auto font-serif italic text-lg leading-relaxed relative z-10">Review your choices above. Once submitted, your categories will be recorded in the live tally for Star Magazine 2026.</p>
                
                <button
                  disabled={Object.keys(selectedVotes).length === 0 || isSubmitting}
                  onClick={handleSubmitVotes}
                  className={`relative z-10 px-16 py-6 rounded-full text-xl font-black uppercase tracking-widest transition-all
                    ${Object.keys(selectedVotes).length === 0 || isSubmitting
                      ? 'bg-stone-800 text-stone-600 cursor-not-allowed'
                      : 'bg-red-600 text-white hover:bg-red-500 hover:scale-105 shadow-2xl shadow-red-900/40 active:scale-95'
                    }`}
                >
                  {isSubmitting ? "Finalizing..." : "Submit My Choices"}
                </button>
              </div>
            </main>
          </PageWrapper>
        )}

        {currentPage === "stats" && (
          <PageWrapper key="stats">
             <header className="sticky top-0 bg-white/80 backdrop-blur-xl border-b border-stone-200 z-50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center font-display text-xl">S</div>
                <h2 className="hidden md:block font-heading font-black uppercase tracking-tighter text-xl">Admin <span className="text-red-600">Analytics</span></h2>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={fetchStats}
                  className={`bg-stone-100 hover:bg-stone-200 p-2 rounded-xl transition-all ${isRefreshing ? "animate-spin" : ""}`}
                >
                  <RefreshCw className="w-5 h-5 text-stone-600" />
                </button>
                <button 
                  onClick={() => setCurrentPage("landing")}
                  className="bg-stone-100 hover:bg-stone-200 p-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5 text-stone-600" />
                </button>
              </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 pt-12 pb-32">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                <div className="bg-white p-8 rounded-[32px] border border-stone-100 shadow-xl flex flex-col">
                  <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Total Participation</span>
                  <div className="text-5xl font-display text-stone-900 mb-4">{totalGlobalVotes.toLocaleString()}</div>
                  <div className="mt-auto flex items-center gap-2 text-red-600 text-sm font-bold">
                    <TrendingUp className="w-4 h-4" /> Live from GAS
                  </div>
                </div>
                <div className="bg-stone-900 text-white p-8 rounded-[32px] shadow-xl flex flex-col relative overflow-hidden">
                  <span className="text-[10px] font-black text-red-300 uppercase tracking-widest mb-2">Active Categories</span>
                  <div className="text-5xl font-display mb-4">{CATEGORIES.length}</div>
                  <Stars className="absolute -top-4 -right-4 w-24 h-24 text-stone-800" />
                </div>
                <div className="bg-white p-8 rounded-[32px] border border-stone-100 shadow-xl flex flex-col">
                  <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">System Status</span>
                  <div className="text-5xl font-display text-emerald-500 mb-4">HEALTHY</div>
                  <div className="mt-auto flex items-center gap-2 text-stone-400 text-sm font-bold uppercase tracking-wider">
                     Authorized Link
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {CATEGORIES.map(cat => {
                  const catStats = stats[cat.id] || {};
                  const data = cat.options.map(opt => ({
                    name: opt,
                    votes: catStats[opt] || 0
                  }));

                  const COLORS = ['#dc2626', '#ef4444', '#f87171', '#fca5a5'];

                  return (
                    <motion.section 
                      key={cat.id}
                      className="bg-white rounded-[40px] p-8 border border-stone-100 shadow-2xl flex flex-col h-[500px]"
                    >
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-xl font-heading font-black tracking-tight">{cat.title}</h3>
                          <p className="text-stone-400 text-xs font-medium uppercase tracking-widest mt-1">Real-time Tally</p>
                        </div>
                        <Award className="w-6 h-6 text-red-200" />
                      </div>

                      <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                            <XAxis type="number" hide />
                            <YAxis 
                              dataKey="name" 
                              type="category" 
                              width={120} 
                              tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip 
                              cursor={{ fill: 'transparent' }}
                              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                            />
                            <Bar 
                              dataKey="votes" 
                              radius={[0, 8, 8, 0]} 
                              barSize={32}
                            >
                              {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </motion.section>
                  );
                })}
              </div>
            </main>
          </PageWrapper>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-0 w-full bg-white/50 backdrop-blur-sm px-6 py-4 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-stone-400 pointer-events-none">
        <span>Star Magazine © 2026</span>
        <span>Secure Protocol // AIC77</span>
      </footer>
    </div>
  );
}
