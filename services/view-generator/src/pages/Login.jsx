import { useState } from "react";
import { login, signup } from "../api";

export default function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = isLogin
        ? await login(email, password)
        : await signup(email, password);

      console.log(`${isLogin ? "LOGIN" : "SIGNUP"} RESPONSE:`, r);
      onLogin(r.token);
    } catch (e) {
      console.error(`${isLogin ? "LOGIN" : "SIGNUP"} ERROR:`, e);
      setError(e.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 relative overflow-hidden font-sans">
      {/* Animated Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/20 rounded-full blur-[120px] animate-[pulse_8s_infinite]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-purple-600/20 rounded-full blur-[120px] animate-[pulse_10s_infinite]" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Noise Texture */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>

      {/* Main Card */}
      <div className="bg-white/[0.03] backdrop-blur-3xl p-12 rounded-[2.5rem] w-full max-w-md shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/10 relative z-10 mx-4 transform transition-all duration-500">

        {/* Logo/Icon Area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-6 shadow-2xl shadow-indigo-500/30 transform hover:rotate-6 transition-transform">
            <svg className="text-white" style={{ width: '40px', height: '40px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-indigo-300 mb-2 tracking-tight">
            VideoStream
          </h1>
          <p className="text-zinc-500 font-medium text-sm">
            {isLogin ? "Welcome back! Please sign in." : "Create a new account to join us."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Email</label>
            <input
              type="email"
              required
              className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:bg-white/[0.08] hover:bg-white/[0.07] transition-all outline-none"
              placeholder="name@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Password</label>
            <input
              type="password"
              required
              className="w-full bg-white/[0.05] border border-white/10 rounded-2xl p-4 text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:bg-white/[0.08] hover:bg-white/[0.07] transition-all outline-none"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {/* Error Message with Shake Animation */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-semibold animate-[shake_0.4s_ease-in-out]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full group relative bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
            ) : (
              <span className="flex items-center justify-center space-x-2">
                <span>{isLogin ? "Sign In" : "Sign Up"}</span>
                <svg className="transform group-hover:translate-x-1 transition-transform flex-shrink-0" width="16" height="16" style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            )}
          </button>
        </form>

        {/* Signup Toggle */}
        <div className="mt-10 text-center">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            className="text-zinc-500 hover:text-white text-sm font-semibold transition-colors duration-200"
          >
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span className="text-indigo-400 hover:text-indigo-300 ml-1 underline underline-offset-8 decoration-indigo-500/30">
              {isLogin ? "Sign Up" : "Log In"}
            </span>
          </button>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.4; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
}
