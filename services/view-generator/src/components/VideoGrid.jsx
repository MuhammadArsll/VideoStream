import { useEffect, useState } from "react";
import VideoCard from "./VideoCard";
import SkeletonCard from "./skeletonCard";

export default function VideoGrid({ videos, currentUserId, onDelete, token, isPersonal }) {
  const PAGE_SIZE = isPersonal ? 9 : 3;
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    function onScroll() {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 200
      ) {
        setVisible(v => Math.min(v + PAGE_SIZE, videos.length));
      }
    }

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [videos.length, PAGE_SIZE]);

  const containerClass = isPersonal
    ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 px-2 pt-32 pb-32 w-full max-w-7xl mx-auto items-start"
    : "flex flex-col items-center space-y-10 pt-32 pb-32";

  return (
    <div className={containerClass}>
      {videos.length === 0 && (
        <div className="text-center py-20 col-span-full">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center border border-white/10">
            <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No videos yet</h3>
          <p className="text-zinc-500">Upload your first video to get started</p>
        </div>
      )}

      {videos.slice(0, visible).map(v => (
        <VideoCard
          key={v.id}
          video={v}
          currentUserId={currentUserId}
          onDelete={onDelete}
          token={token}
          compact={isPersonal}
        />
      ))}

      {visible < videos.length &&
        Array.from({ length: isPersonal ? 3 : 2 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
    </div>
  );
}
