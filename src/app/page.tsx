"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import ModeFilter from "@/components/ModeFilter";
import ShopListPanel from "@/components/ShopListPanel";
import ShopDetail from "@/components/ShopDetail";
import GpsToast from "@/components/GpsToast";
import MoodPicker from "@/components/MoodPicker";
import AuthSheet from "@/components/AuthSheet";
import { useLocation } from "@/hooks/useLocation";
import { useShops } from "@/hooks/useShops";
import { useCommunityData } from "@/hooks/useCommunityData";
import { useAuth } from "@/hooks/useAuth";
import { PONTIANAK_CENTER } from "@/lib/utils";
import type { CoffeeShop } from "@/lib/types";
import { Sparkles } from "lucide-react";

// Dynamic import maplibre to avoid SSR issues
const MapView = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-dark-base flex items-center justify-center">
      <div className="text-coffee-500 text-sm">Memuat peta...</div>
    </div>
  ),
});

export default function HomePage() {
  const { location, status, showToast, requestLocation, dismissToast } = useLocation();
  const {
    shops,
    activeMode,
    crowdFilter,
    searchQuery,
    selectedShop,
    showDetail,
    bookmarks,
    dataSource,
    openNowFilter,
    sortBy,
    setSearchQuery,
    selectShop,
    closeDetail,
    toggleBookmark,
    toggleMode,
    toggleCrowd,
    toggleOpenNow,
    setSortBy,
  } = useShops(location);

  const {
    submitRating,
    submitVibe,
    getRatings,
    getActiveVibe,
    getAllActiveVibes,
    getAllRatings,
  } = useCommunityData();

  const {
    user,
    showAuthSheet,
    authPromptMessage,
    login,
    logout,
    requireAuth,
    openAuthSheet,
    closeAuthSheet,
  } = useAuth();

  const [mapCenter, setMapCenter] = useState<[number, number]>(PONTIANAK_CENTER);
  const [moodPickerOpen, setMoodPickerOpen] = useState(false);

  const ratingsMap = getAllRatings();
  const vibesMap = getAllActiveVibes();

  const handleSelectShop = useCallback(
    (shop: CoffeeShop) => {
      selectShop(shop);
      setMapCenter(shop.coordinates);
    },
    [selectShop]
  );

  const handleLocateMe = useCallback(() => {
    if (location) {
      setMapCenter([...location]);
    } else {
      requestLocation();
    }
  }, [location, requestLocation]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <Header dataSource={dataSource} user={user} onProfileClick={() => openAuthSheet()} onLogout={logout} />

      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <ModeFilter
        activeMode={activeMode}
        onModeChange={toggleMode}
        crowdFilter={crowdFilter}
        onCrowdFilterChange={toggleCrowd}
        openNowFilter={openNowFilter}
        onToggleOpenNow={toggleOpenNow}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* Map */}
      <div className="w-full h-full">
        <MapView
          shops={shops}
          center={mapCenter}
          userLocation={location}
          onSelectShop={handleSelectShop}
        />
      </div>

      {/* Shop List Cards */}
      <ShopListPanel
        shops={shops}
        onSelectShop={handleSelectShop}
        ratingsMap={ratingsMap}
        vibesMap={vibesMap}
      />

      {/* Mood Picker Button — full width on mobile, above shop cards */}
      <button
        onClick={() => setMoodPickerOpen(true)}
        className="fixed bottom-[190px] left-4 right-4 z-30 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-white shadow-[0_4px_20px_rgba(139,94,60,0.3)] hover:shadow-[0_6px_24px_rgba(139,94,60,0.4)] active:scale-[0.98] transition-all cursor-pointer md:left-auto md:right-auto md:bottom-[140px] md:ml-4 md:w-auto md:py-2.5 md:text-xs md:rounded-xl"
        style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
        id="btn-mood-picker"
      >
        <Sparkles size={18} />
        Cari Sesuai Mood ✨
      </button>

      {/* Locate Me Button */}
      <button
        onClick={handleLocateMe}
        className={`fixed bottom-[140px] right-4 z-30 w-12 h-12 rounded-xl glass glass-hover flex items-center justify-center transition-all cursor-pointer ${
          location ? "text-accent-blue border-blue-300/40 shadow-[0_0_16px_rgba(37,99,235,0.15)]" : "text-coffee-500"
        } ${status === "requesting" ? "animate-spin" : ""}`}
        title="Lokasiku"
        id="btn-locate-me"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      </button>

      {/* Detail Bottom Sheet */}
      {selectedShop && (
        <>
          <div
            className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
              showDetail ? "opacity-100" : "opacity-0 pointer-events-none"
            } md:bg-transparent md:pointer-events-none`}
            onClick={closeDetail}
          />
          <div
            className={`fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl border-t border-coffee-200 max-h-[85vh] flex flex-col shadow-[0_-8px_40px_rgba(0,0,0,0.1)] transition-transform duration-400 md:max-w-[420px] md:right-4 md:left-auto md:bottom-4 md:rounded-3xl md:border md:max-h-[calc(100vh-140px)] ${
              showDetail ? "translate-y-0" : "translate-y-full"
            }`}
          >
            {/* Handle */}
            <div className="flex justify-center py-2 shrink-0 cursor-pointer" onClick={closeDetail}>
              <div className="w-10 h-1 bg-coffee-300 rounded-full" />
            </div>
            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 pb-6">
              <ShopDetail
                shop={selectedShop}
                isBookmarked={bookmarks.includes(selectedShop.id)}
                onToggleBookmark={() => toggleBookmark(selectedShop.id)}
                onClose={closeDetail}
                communityRating={getRatings(selectedShop.id)}
                activeVibe={getActiveVibe(selectedShop.id)}
                onSubmitRating={submitRating}
                onSubmitVibe={submitVibe}
                onRequestAuth={requireAuth}
              />
            </div>
          </div>
        </>
      )}

      {/* Mood Picker Modal */}
      <MoodPicker
        isOpen={moodPickerOpen}
        onClose={() => setMoodPickerOpen(false)}
        shops={shops}
        ratingsMap={ratingsMap}
        onSelectShop={handleSelectShop}
      />

      {/* GPS Toast */}
      <GpsToast show={showToast} onAllow={requestLocation} onDismiss={dismissToast} />

      {/* Auth Sheet */}
      <AuthSheet
        isOpen={showAuthSheet}
        message={authPromptMessage}
        onLogin={login}
        onClose={closeAuthSheet}
      />
    </div>
  );
}
