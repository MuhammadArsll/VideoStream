import { uploadVideo } from "../api";
import { useState } from "react";

export default function UploadBox({ token, onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  async function handleUpload(file) {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError("");

    try {
      await uploadVideo(token, file, (percent) => {
        setProgress(Math.round(percent));
      });

      setProgress(100);
      setTimeout(() => {
        onUploaded();
        setUploading(false);
        setProgress(0);
      }, 500);
    } catch (e) {
      console.error("Upload error:", e);
      setError(e.message || "Upload failed");
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div className="fixed bottom-24 right-8 z-50">
      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm">
          {error}
        </div>
      )}

      <label className={`group relative bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-bold px-6 py-4 rounded-2xl shadow-xl shadow-indigo-600/20 cursor-pointer flex items-center space-x-3 transition-all duration-300 transform active:scale-95 ${uploading ? 'opacity-75 cursor-not-allowed' : ''}`}>
        <svg className="flex-shrink-0" style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span>{uploading ? `Uploading ${progress}%` : "Upload Video"}</span>

        {uploading && (
          <div className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-full overflow-hidden" style={{ width: '100%' }}>
            <div className="h-full bg-white transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        )}

        <input
          type="file"
          accept="video/*"
          className="hidden"
          disabled={uploading}
          onChange={e => {
            const file = e.target.files[0];
            if (file) handleUpload(file);
            e.target.value = '';
          }}
        />
      </label>
    </div>
  );
}
