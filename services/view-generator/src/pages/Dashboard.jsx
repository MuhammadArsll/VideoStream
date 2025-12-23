import { useEffect, useState } from "react";
import { listVideos } from "../api";
import Navbar from "../components/Navbar";
import UploadBox from "../components/UploadBox";
import VideoGrid from "../components/VideoGrid";
import StorageQuota from "../components/StorageQuota";
import UserProfile from "../components/UserProfile";

export default function Dashboard({ token, onLogout }) {
  const [videos, setVideos] = useState([]);
  const [showProfile, setShowProfile] = useState(false);

  async function loadVideos() {
    const r = await listVideos(token);
    setVideos(r.videos || []);
  }

  useEffect(() => {
    loadVideos();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 relative overflow-hidden">
      {/* Animated Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] animate-[pulse_8s_infinite]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-[pulse_10s_infinite]" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-blue-600/15 rounded-full blur-[100px] animate-[pulse_12s_infinite]" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Noise Texture */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>

      {/* Content */}
      <div className="relative z-10">
        <Navbar onLogout={onLogout} onOpenProfile={() => setShowProfile(true)} />
        <StorageQuota token={token} />
        <VideoGrid videos={videos} />
        <UploadBox token={token} onUploaded={loadVideos} />
      </div>

      {/* User Profile Modal */}
      {showProfile && (
        <UserProfile token={token} onClose={() => setShowProfile(false)} />
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
