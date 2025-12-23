import { useEffect, useRef, useState } from "react";

export default function VideoCard({ video }) {
  const VIDEO_BASE = "https://storage.googleapis.com/videostreamingarslan";

  const videoRef = useRef(null);
  const [liked, setLiked] = useState(false);
  const [views, setViews] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onPlay = () => setViews(vs => vs + 1);
    v.addEventListener("play", onPlay);

    return () => v.removeEventListener("play", onPlay);
  }, []);

  const videoUrl = `${VIDEO_BASE}/${video.gcs_object}`;

  return (
    <div className="relative w-[360px] h-[640px] bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-indigo-500/20">

      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        controls
        preload="metadata"
        crossOrigin="anonymous"
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Right controls */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center space-y-6">
        <button
          onClick={() => setLiked(!liked)}
          className={`w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all ${liked ? "text-pink-500 scale-110 bg-pink-500/20" : "text-white hover:bg-white/20"
            }`}
        >
          <svg className="w-6 h-6" fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        <span className="text-xs text-white font-semibold bg-black/40 px-2 py-1 rounded-full">{liked ? 1 : 0}</span>

        <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex flex-col items-center justify-center text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="text-[10px] font-bold mt-0.5">{views}</span>
        </div>
      </div>

      {/* Bottom overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
        <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-2xl p-4">
          <p className="text-white font-semibold text-sm truncate">{video.filename}</p>
          <p className="text-zinc-400 text-xs mt-1">Uploaded recently</p>
        </div>
      </div>

    </div>
  );
}