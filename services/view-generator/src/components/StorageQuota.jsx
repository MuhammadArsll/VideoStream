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
        <div className="fixed top-24 right-8 z-40 bg-white/[0.05] backdrop-blur-2xl px-6 py-4 rounded-2xl border border-white/10 shadow-xl w-64">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white">Storage</h3>
                <span className="text-xs text-zinc-400">{usedMB} / {limitMB} MB</span>
            </div>

            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-500 ${usedPercent > 80 ? 'bg-red-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                        }`}
                    style={{ width: `${Math.min(usedPercent, 100)}%` }}
                ></div>
            </div>

            {usedPercent > 80 && (
                <p className="text-xs text-red-400 mt-2">Storage almost full</p>
            )}
        </div>
    );
}
