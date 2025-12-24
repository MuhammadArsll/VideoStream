import { useEffect, useRef, useState } from "react";
import { incrementView, incrementLike } from "../api";

export default function VideoCard({ video, currentUserId, onDelete, token, compact }) {
  const VIDEO_BASE = "https://storage.googleapis.com/videostreamingarslan";

  const videoRef = useRef(null);
  // Initialize from video prop
  const [likes, setLikes] = useState(parseInt(video.likes || 0));
  const [views, setViews] = useState(parseInt(video.views || 0));
  const [liked, setLiked] = useState(false);
  const [viewed, setViewed] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onPlay = () => {
      // Only count view once per session per card load
      if (!viewed && token && !compact) { // Don't count views on hover in grid
        setViewed(true);
        incrementView(token, video.id)
          .then(() => setViews(prev => prev + 1))
          .catch(err => console.error("Failed to count view", err));
      }
    };

    v.addEventListener("play", onPlay);
    return () => v.removeEventListener("play", onPlay);
  }, [viewed, token, video.id, compact]);

  const handleLike = async () => {
    if (liked || !token) return;
    try {
      setLiked(true);
      await incrementLike(token, video.id);
      setLikes(prev => prev + 1);
    } catch (e) {
      setLiked(false); // revert on error
    }
  };

  const videoUrl = `${VIDEO_BASE}/${video.gcs_object}`;
  const isOwner = currentUserId && video.user_id === currentUserId;

  /* Responsive sizing: full width on mobile up to 360px, maintains 9:16 ratio */
  /* If compact (grid mode), remove max-w restriction and margins */
  return (
    <div className={`relative w-full aspect-[9/16] bg-zinc-900 rounded-xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 transform transition-all duration-300 hover:shadow-indigo-500/20 group ${compact ? '' : 'max-w-[360px] mx-auto'}`}>

      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted={compact}
        loop={compact}
        controls={!compact}
        onMouseOver={() => compact && videoRef.current?.play()}
        onMouseOut={() => compact && videoRef.current?.pause()}
        preload="metadata"
        crossOrigin="anonymous"
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Delete button for owner */}
      {isOwner && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(video.id);
          }}
          className={`absolute z-20 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-red-500 hover:bg-black/60 transition-all ${compact ? 'top-2 right-2 w-8 h-8' : 'top-4 right-4 w-10 h-10'}`}
          title="Delete Video"
        >
          <svg className={`fill="none" stroke="currentColor" viewBox="0 0 24 24" ${compact ? 'w-4 h-4' : 'w-5 h-5'}`}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}

      {/* Right controls - Hide in compact mode */}
      {!compact && (
        <div className="absolute right-4 bottom-32 flex flex-col items-center space-y-6">
          <button
            onClick={handleLike}
            disabled={liked}
            className={`w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all ${liked ? "text-pink-500 scale-110 bg-pink-500/20" : "text-white hover:bg-white/20"
              }`}
          >
            <svg className="w-6 h-6" fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <span className="text-xs text-white font-semibold bg-black/40 px-2 py-1 rounded-full">{likes}</span>

          <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex flex-col items-center justify-center text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="text-[10px] font-bold mt-0.5">{views}</span>
          </div>
        </div>
      )}

      {/* Bottom overlay */}
      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none ${compact ? 'p-3' : 'p-6'}`}>
        {!compact ? (
          <div className="bg-white/[0.05] backdrop-blur-xl border border-white/10 rounded-2xl p-4">
            <p className="text-white font-semibold text-sm truncate">{video.filename}</p>
            <p className="text-zinc-400 text-xs mt-1">Uploaded recently</p>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-white">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="text-xs font-bold">{views}</span>
          </div>
        )}
      </div>

    </div>
  );
}
