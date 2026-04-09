"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, X, Heart, MessageCircle, Image as ImageIcon } from "lucide-react";

interface PhotoEntry {
  id: string;
  shopId: string;
  dataUrl: string;
  caption: string;
  likes: number;
  timestamp: number;
}

interface CommunityPhotosProps {
  shopId: string;
  onRequestAuth: (message: string, action: () => void) => boolean;
}

const PHOTOS_KEY = "ngups-community-photos";

function formatTimeAgo(ts: number): string {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins}m lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}j lalu`;
  const days = Math.floor(hours / 24);
  return `${days}h lalu`;
}

export default function CommunityPhotos({ shopId, onRequestAuth }: CommunityPhotosProps) {
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [viewPhoto, setViewPhoto] = useState<PhotoEntry | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PHOTOS_KEY);
      if (saved) {
        const all: PhotoEntry[] = JSON.parse(saved);
        setPhotos(all.filter((p) => p.shopId === shopId));
      }
    } catch { /* noop */ }
  }, [shopId]);

  const savePhotos = useCallback((updated: PhotoEntry[]) => {
    try {
      const saved = localStorage.getItem(PHOTOS_KEY);
      const all: PhotoEntry[] = saved ? JSON.parse(saved) : [];
      const others = all.filter((p) => p.shopId !== shopId);
      localStorage.setItem(PHOTOS_KEY, JSON.stringify([...others, ...updated]));
    } catch { /* noop */ }
  }, [shopId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran foto maksimal 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setShowUpload(true);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = () => {
    if (!preview) return;

    const entry: PhotoEntry = {
      id: `${shopId}-${Date.now()}`,
      shopId,
      dataUrl: preview,
      caption,
      likes: 0,
      timestamp: Date.now(),
    };

    const updated = [entry, ...photos];
    setPhotos(updated);
    savePhotos(updated);
    setShowUpload(false);
    setPreview(null);
    setCaption("");
  };

  const handleLike = (photoId: string) => {
    const updated = photos.map((p) =>
      p.id === photoId ? { ...p, likes: p.likes + 1 } : p
    );
    setPhotos(updated);
    savePhotos(updated);
  };

  return (
    <div>
      <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-3 text-coffee-900">
        <span>📸</span> Foto Komunitas
        {photos.length > 0 && (
          <span className="text-[0.65rem] font-medium text-coffee-400">{photos.length} foto</span>
        )}
      </h2>

      {/* Photo Grid */}
      {photos.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3" style={{ scrollbarWidth: "none" }}>
          {photos.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setViewPhoto(photo)}
              className="shrink-0 w-24 h-24 rounded-xl overflow-hidden border border-coffee-200 hover:border-coffee-400 transition-all cursor-pointer relative group"
            >
              <img src={photo.dataUrl} alt={photo.caption} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-end justify-start p-1.5 opacity-0 group-hover:opacity-100">
                <span className="flex items-center gap-0.5 text-white text-[0.55rem] font-semibold">
                  <Heart size={9} fill="white" /> {photo.likes}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 px-3 bg-coffee-50 rounded-xl border border-coffee-200 mb-3">
          <div className="text-2xl mb-1">📷</div>
          <p className="text-xs text-coffee-500">Belum ada foto dari komunitas.</p>
          <p className="text-xs text-coffee-400">Yuk jadi yang pertama upload!</p>
        </div>
      )}

      {/* Upload Button */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelect}
      />

      {!showUpload ? (
        <button
          onClick={() => onRequestAuth("Login untuk upload foto komunitas 📸", () => fileRef.current?.click())}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-coffee-600 bg-coffee-50 border border-coffee-200 rounded-xl hover:bg-coffee-100 hover:border-coffee-300 transition-all cursor-pointer"
        >
          <Camera size={14} />
          Tambah Foto
        </button>
      ) : (
        <div className="bg-coffee-50 border border-coffee-200 rounded-xl p-4 animate-fade-in">
          {/* Preview */}
          {preview && (
            <div className="relative mb-3">
              <img src={preview} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
              <button
                onClick={() => { setShowUpload(false); setPreview(null); setCaption(""); }}
                className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-black/50 text-white cursor-pointer hover:bg-black/70"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Caption */}
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder='Tambahkan caption... "Suasana sore di sini 🌅"'
            className="w-full px-3 py-2.5 text-xs bg-white border border-coffee-200 rounded-xl text-coffee-800 placeholder:text-coffee-400 outline-none focus:border-coffee-400 mb-3"
            maxLength={100}
          />

          <div className="flex gap-2">
            <button
              onClick={() => { setShowUpload(false); setPreview(null); setCaption(""); }}
              className="px-4 py-2.5 text-xs font-semibold text-coffee-500 bg-white border border-coffee-200 rounded-xl hover:bg-coffee-100 cursor-pointer transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleUpload}
              className="flex-1 py-2.5 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer hover:shadow-[0_4px_12px_rgba(139,94,60,0.25)]"
              style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
            >
              📸 Upload Foto
            </button>
          </div>
        </div>
      )}

      {/* Photo Viewer Modal */}
      {viewPhoto && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/70" onClick={() => setViewPhoto(null)} />
          <div className="fixed inset-4 z-[110] flex flex-col items-center justify-center">
            <div className="bg-white rounded-2xl overflow-hidden max-w-md w-full shadow-2xl animate-fade-in">
              <img src={viewPhoto.dataUrl} alt={viewPhoto.caption} className="w-full max-h-[50vh] object-cover" />
              <div className="p-4">
                {viewPhoto.caption && (
                  <p className="text-sm text-coffee-800 mb-2">{viewPhoto.caption}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[0.65rem] text-coffee-400">{formatTimeAgo(viewPhoto.timestamp)}</span>
                  <button
                    onClick={() => handleLike(viewPhoto.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-50 text-pink-600 text-xs font-semibold border border-pink-200 hover:bg-pink-100 cursor-pointer transition-all active:scale-95"
                  >
                    <Heart size={13} /> {viewPhoto.likes}
                  </button>
                </div>
              </div>
              <button
                onClick={() => setViewPhoto(null)}
                className="w-full py-3 text-xs font-semibold text-coffee-500 border-t border-coffee-100 hover:bg-coffee-50 cursor-pointer transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
