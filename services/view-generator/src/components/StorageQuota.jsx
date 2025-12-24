import { getStorageQuota } from "../api";
import { useEffect, useState } from "react";

export default function StorageQuota({ token }) {
    const [quota, setQuota] = useState(null);

    useEffect(() => {
        async function loadQuota() {
            try {
                const data = await getStorageQuota(token);
                setQuota(data);
            } catch (e) {
                console.error("Failed to load quota:", e);
            }
        }
        loadQuota();
    }, [token]);

    if (!quota) return null;

    const usedPercent = (quota.used / quota.limit) * 100;
    const usedMB = (quota.used / (1024 * 1024)).toFixed(1);
    const limitMB = (quota.limit / (1024 * 1024)).toFixed(0);

    return (
        <div className="fixed bottom-0 left-0 w-full z-40 bg-black/80 backdrop-blur-xl border-t border-white/10 px-4 py-3 flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                </svg>
                <h3 className="text-sm font-bold text-white hidden sm:block">Storage</h3>
            </div>

            <div className="flex-1 max-w-md flex flex-col justify-center">
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>{usedMB} MB used</span>
                    <span>{limitMB} MB limit</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ${usedPercent > 80 ? 'bg-red-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                            }`}
                        style={{ width: `${Math.min(usedPercent, 100)}%` }}
                    ></div>
                </div>
            </div>

            {usedPercent > 80 && (
                <span className="text-xs text-red-400 font-semibold hidden sm:block">Full!</span>
            )}
        </div>
    );
}
