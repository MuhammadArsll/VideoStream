export default function Navbar({ onLogout, onOpenProfile }) {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-white/[0.05] backdrop-blur-2xl px-4 md:px-8 py-4 w-[95%] md:w-[90%] max-w-2xl rounded-3xl flex justify-between items-center shadow-2xl border border-white/10">
      <div className="flex items-center space-x-2 md:space-x-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0">
          <svg className="text-white" style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="hidden sm:block font-black text-xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400">VideoStream</h1>
      </div>

      <div className="flex items-center space-x-2 md:space-x-3">
        <button
          onClick={onOpenProfile}
          className="px-3 md:px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl font-semibold text-sm transition-all border border-indigo-500/20 flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="hidden sm:inline">Profile</span>
        </button>
        <button
          onClick={onLogout}
          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-semibold text-sm transition-all border border-red-500/20"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
