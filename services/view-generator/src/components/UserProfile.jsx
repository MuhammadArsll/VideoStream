import { useState, useEffect } from "react";
import { getStorageQuota } from "../api";

export default function UserProfile({ token, onClose }) {
    const [quota, setQuota] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadQuota() {
            try {
                const data = await getStorageQuota(token);
                setQuota(data);
            } catch (e) {
                console.error("Failed to load quota:", e);
            } finally {
                setLoading(false);
            }
        }
        loadQuota();
    }, [token]);

    if (!quota && loading) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="bg-white/[0.05] backdrop-blur-2xl p-8 rounded-3xl border border-white/10">
                    <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    const usedMB = quota ? (quota.used / (1024 * 1024)).toFixed(1) : 0;
    const limitMB = quota ? (quota.limit / (1024 * 1024)).toFixed(0) : 0;
    const usedPercent = quota ? (quota.used / quota.limit) * 100 : 0;
    const videoCount = quota?.videoCount || 0;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900/95 backdrop-blur-2xl p-8 rounded-3xl border border-white/10 shadow-2xl w-full max-w-md relative">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-black text-white mb-1">User Profile</h2>
                    <p className="text-zinc-500 text-sm">Storage usage and statistics</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-2xl p-4">
                        <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Videos</div>
                        <div className="text-3xl font-black text-white">{videoCount}</div>
                    </div>
                    <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-2xl p-4">
                        <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Storage Used</div>
                        <div className="text-3xl font-black text-white">{usedMB}<span className="text-lg text-zinc-500">MB</span></div>
                    </div>
                </div>

                {/* Storage Progress */}
                <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-white">Storage Quota</h3>
                        <span className="text-xs text-zinc-400">{usedMB} / {limitMB} MB</span>
                    </div>

                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden mb-2">
                        <div
                            className={`h-full transition-all duration-500 ${usedPercent > 80 ? 'bg-gradient-to-r from-red-500 to-red-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                                }`}
                            style={{ width: `${Math.min(usedPercent, 100)}%` }}
                        ></div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-500">{usedPercent.toFixed(1)}% used</span>
                        {usedPercent > 80 && (
                            <span className="text-red-400 font-semibold">⚠ Almost full</span>
                        )}
                    </div>
                </div>

                {/* Info */}
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-4">
                    <div className="flex items-start space-x-3">
                        <svg className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="text-indigo-300 text-sm font-semibold mb-1">Storage Limit</p>
                            <p className="text-indigo-400/80 text-xs">Each user has a {limitMB}MB storage quota. Delete old videos to free up space.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
