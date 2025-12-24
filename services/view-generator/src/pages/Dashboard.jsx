import { useEffect, useState } from "react";
import { listVideos, listAllVideos, deleteVideo } from "../api";
import Navbar from "../components/Navbar";
import UploadBox from "../components/UploadBox";
import VideoGrid from "../components/VideoGrid";
import StorageQuota from "../components/StorageQuota";
import UserProfile from "../components/UserProfile";

function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return {};
  }
}

export default function Dashboard({ token, onLogout }) {
  const [videos, setVideos] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTab, setActiveTab] = useState("public"); // 'public' | 'personal'
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const payload = parseJwt(token);
    // user-acc-mgmt uses 'id', but some services might expect 'user_id'
    setUserId(payload.id || payload.user_id);
  }, [token]);

  async function loadVideos() {
    try {
      let r;
      if (activeTab === "public") {
        r = await listAllVideos(token);
      } else {
        r = await listVideos(token);
      }
      setVideos(r.videos || []);
    } catch (e) {
      console.error("Failed to load videos", e);
    }
  }

  useEffect(() => {
    loadVideos();
  }, [activeTab, token]);

  async function handleDelete(videoId) {
    if (!confirm("Are you sure you want to delete this video?")) return;
    try {
      await deleteVideo(token, videoId);
      loadVideos(); // Refresh list
    } catch (e) {
      alert("Failed to delete video");
    }
  }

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

        {/* Tabs */}
        <div className="flex justify-center mt-32 mb-8">
          <div className="bg-white/5 backdrop-blur-xl p-1 rounded-2xl flex space-x-1 border border-white/10">
            <button
              onClick={() => setActiveTab("public")}
              className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === "public"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
            >
              Public Feed
            </button>
            <button
              onClick={() => setActiveTab("personal")}
              className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === "personal"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
            >
              My Uploads
            </button>
          </div>
        </div>

        {activeTab === "personal" && <StorageQuota token={token} />}

        <VideoGrid
          videos={videos}
          currentUserId={userId}
          onDelete={handleDelete}
          token={token}
          isPersonal={activeTab === "personal"}
        />

        {activeTab === "personal" && <UploadBox token={token} onUploaded={loadVideos} />}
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
