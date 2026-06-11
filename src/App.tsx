/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Star,
  Play,
  Heart,
  Clock,
  ChevronRight,
  TrendingUp,
  Sliders,
  Sparkles,
  Search,
  Eye,
  Info,
  Library
} from "lucide-react";

import { Anime, Episode, User } from "./types";
import { ANIME_LIST, GENRES } from "./data/animeData";

// Extracted sub-modules import
import Navbar, { isAdminUser } from "./components/Navbar";
import HeroSlider from "./components/HeroSlider";
import Schedule from "./components/Schedule";
import VideoPlayer from "./components/VideoPlayer";
import WatchHistory from "./components/WatchHistory";
import AnimeDetail from "./components/AnimeDetail";
import AuthModal from "./components/AuthModal";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  // Persisted stateful anime registry
  const [animes, setAnimes] = useState<Anime[]>(() => {
    try {
      const saved = localStorage.getItem("animestream_anime_list");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (_) {}
    return ANIME_LIST;
  });

  // Automatically save any modifications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("animestream_anime_list", JSON.stringify(animes));
    } catch (_) {}
  }, [animes]);

  // Navigation & User session states
  const [activeTab, setActiveTab] = useState<"home" | "schedule" | "favorites" | "admin">("home");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Browsing & Filtering states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Semua");
  const [historyRefresh, setHistoryRefresh] = useState(0);

  // Active Anime detail / Watch states
  const [activeAnime, setActiveAnime] = useState<Anime | null>(null);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  
  // Auth dialogue state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<"login" | "signup">("login");

  // Load User and setup session on first render
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("animestream_current_user");
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (_) {}
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("animestream_current_user");
    setCurrentUser(null);
    setActiveTab("home");
    // If watching a favorite, we stay on same page
  };

  const handleAuthSuccess = (userRaw: any) => {
    const freshUser: User = {
      id: userRaw.id || "1",
      username: userRaw.username,
      email: userRaw.email,
      avatar: userRaw.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      favorites: userRaw.favorites || [],
      watchlist: userRaw.watchlist || []
    };
    setCurrentUser(freshUser);
    setHistoryRefresh((p) => p + 1);
  };

  // Manage Favorites
  const handleToggleFavorite = (animeId: string) => {
    if (!currentUser) {
      setAuthInitialMode("login");
      setShowAuthModal(true);
      return;
    }

    try {
      const usersDbRaw = localStorage.getItem("animestream_users_db");
      let usersDb: any[] = usersDbRaw ? JSON.parse(usersDbRaw) : [];
      
      const updatedFavorites = currentUser.favorites.includes(animeId)
        ? currentUser.favorites.filter((id) => id !== animeId)
        : [...currentUser.favorites, animeId];

      const updatedUser: User = {
        ...currentUser,
        favorites: updatedFavorites
      };

      // Update current state
      setCurrentUser(updatedUser);
      localStorage.setItem("animestream_current_user", JSON.stringify(updatedUser));

      // Persist in dynamic local DB list
      usersDb = usersDb.map((u) => {
        if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
          return { ...u, favorites: updatedFavorites };
        }
        return u;
      });
      localStorage.setItem("animestream_users_db", JSON.stringify(usersDb));
    } catch (_) {}
  };

  // Safe wrapper to trigger selected anime
  const handleSelectAnime = (anime: Anime, episodeNumber?: number) => {
    setActiveAnime(anime);
    if (episodeNumber) {
      const epMatch = anime.episodes.find((e) => e.episodeNumber === episodeNumber);
      if (epMatch) {
        setActiveEpisode(epMatch);
      } else {
        setActiveEpisode(anime.episodes[0] || null);
      }
    } else {
      setActiveEpisode(null);
    }
  };

  const handleResumeStream = (anime: Anime, episodeNumber: number) => {
    setActiveAnime(anime);
    const epMatch = anime.episodes.find((e) => e.episodeNumber === episodeNumber);
    if (epMatch) {
      setActiveEpisode(epMatch);
    } else {
      setActiveEpisode(anime.episodes[0] || null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filter regular lists based on Search & Genre Selection
  const filteredAnimes = animes.filter((anime) => {
    const matchSearch =
      anime.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      anime.synopsis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      anime.genres.some((g) => g.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchGenre = selectedGenre === "Semua" || anime.genres.includes(selectedGenre);

    return matchSearch && matchGenre;
  });

  // Get active favorited objects
  const favoritedAnimes = animes.filter((a) => currentUser?.favorites?.includes(a.id));

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 font-sans pb-20 md:pb-8 flex flex-col selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      
      {/* Decorative Aurora glow effects */}
      <div className="absolute top-0 right-1/4 h-[350px] w-[350px] rounded-full bg-blue-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute top-[400px] left-1/4 h-[300px] w-[300px] rounded-full bg-sky-500/5 blur-[110px] pointer-events-none" />

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setActiveAnime(null); // Clear detail view on tab change
          setActiveEpisode(null);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => {
          setAuthInitialMode("login");
          setShowAuthModal(true);
        }}
        searchTerm={searchTerm}
        setSearchTerm={(term) => {
          setSearchTerm(term);
          if (activeAnime) {
            setActiveAnime(null); // Return to list view if they start searching
            setActiveEpisode(null);
          }
          if (activeTab !== "home") {
            setActiveTab("home");
          }
        }}
      />

      {/* Spacer to push content down below the fixed Navbar */}
      <div className="h-18 flex-shrink-0" />

      {/* Platform main body */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8 z-10">
        
        {/* VIEW: ANIME DETAIL SHEET COMPONENT */}
        <AnimatePresence mode="wait">
          {activeAnime ? (
            <motion.div
              key={`detail-${activeAnime.id}`}
              initial={{ opacity: 0, y: 16, scale: 0.99, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, scale: 0.99, filter: "blur(8px)" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <AnimeDetail
                anime={activeAnime}
            activeEpisodeNumber={activeEpisode?.episodeNumber || 1}
            onSelectEpisode={(ep) => {
              setActiveEpisode(ep);
              setHistoryRefresh((p) => p + 1);
            }}
            onBack={() => {
              setActiveAnime(null);
              setActiveEpisode(null);
              setHistoryRefresh((p) => p + 1);
            }}
            favorites={currentUser?.favorites || []}
            onToggleFavorite={handleToggleFavorite}
            allAnimes={animes}
            currentUser={currentUser}
            onOpenAuth={() => {
              setAuthInitialMode("login");
              setShowAuthModal(true);
            }}
          >
            {activeEpisode && (
              <VideoPlayer
                sources={activeEpisode.videoSources}
                animeTitle={activeAnime.title}
                episodeTitle={activeEpisode.title}
                episodeNumber={activeEpisode.episodeNumber}
                animeId={activeAnime.id}
                episodeId={activeEpisode.id}
                coverImage={activeAnime.coverImage}
              />
            )}
          </AnimeDetail>
            </motion.div>
          ) : (
            /* STANDARD TABS VIEWPORT WITH ANIMEPRESENCE TABS */
            <motion.div
              key="tabs-viewport-container"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <AnimatePresence mode="wait">
                
                {/* VIEW: HOME PAGE TAB */}
                {activeTab === "home" && (
                  <motion.div
                    key="tab-home"
                    initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -16, filter: "blur(10px)" }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-8"
                  >
                
                {/* 1. Large Hero Billboard Carousel */}
                <HeroSlider
                  animeList={animes}
                  onSelectAnime={handleSelectAnime}
                  favorites={currentUser?.favorites || []}
                  onToggleFavorite={handleToggleFavorite}
                />

                {/* 1.2 Onboarding Welcome Note */}
                {!currentUser && (
                  <div className="p-5 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="h-11 w-11 flex items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-500/20 text-blue-400">
                        <Info className="h-5.5 w-5.5" />
                      </div>
                      <div>
                        <h4 className="font-display font-black text-sm text-white">Bergabung Bersama Komunitas Otaku!</h4>
                        <p className="text-xs text-slate-300 font-light mt-0.5">Daftar sekarang untuk dapat menyimpan riwayat tontonan, mengomentari episode, dan melacak anime terfavorit!</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setAuthInitialMode("signup");
                        setShowAuthModal(true);
                      }}
                      className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 border border-blue-400/20 transition-all cursor-pointer w-full sm:w-auto"
                    >
                      Daftar Akun Baru (Sign New)
                    </button>
                  </div>
                )}

                {/* 2. watch History Section ("Lanjutkan Menonton") */}
                <WatchHistory
                  animeList={animes}
                  onResumeStream={handleResumeStream}
                  refreshTrigger={historyRefresh}
                />

                {/* 3. Horizontal Filter Genre list */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-black text-white flex items-center gap-2">
                        <Sliders className="h-4.5 w-4.5 text-blue-400" />
                        Jelajahi Genre Anime
                      </h3>
                      <p className="text-xs text-slate-400 font-light">Pilah video berdasarkan preferensi kategori favorit Anda</p>
                    </div>

                    {searchTerm && (
                      <span className="text-xs text-blue-300 bg-blue-600/15 border border-blue-500/20 px-2.5 py-1 rounded">
                        Hasil pencarian: &quot;{searchTerm}&quot;
                      </span>
                    )}
                  </div>

                  <div className="flex overflow-x-auto pb-1.5 scrollbar-none gap-2">
                    {GENRES.map((genre) => {
                      const isActive = genre === selectedGenre;
                      return (
                        <button
                          key={genre}
                          onClick={() => setSelectedGenre(genre)}
                          className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                            isActive
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 border border-blue-400/20"
                              : "bg-white/5 border border-white/10 text-slate-400 hover:text-white backdrop-blur-md"
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Main Grid Viewport */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-black text-white flex items-center gap-2">
                      <TrendingUp className="h-4.5 w-4.5 text-sky-450 text-sky-400" />
                      Semua Katalog Anime
                    </h3>
                    <span className="text-xs text-slate-500 font-light">Menampilkan {filteredAnimes.length} judul</span>
                  </div>

                  {filteredAnimes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 rounded-[2rem] bg-white/5 p-6 border border-white/10 backdrop-blur-md">
                      <Search className="h-10 w-10 text-slate-500 mb-3" />
                      <p className="text-sm font-bold text-slate-300">Anime tidak ditemukan</p>
                      <p className="text-xs max-w-sm mt-1 text-slate-400 font-light">Coba sesuaikan kata kunci Anda atau ganti genre filter untuk melihat koleksi kami yang lain.</p>
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setSelectedGenre("Semua");
                        }}
                        className="mt-4 text-xs font-bold text-blue-400 hover:underline cursor-pointer"
                      >
                        Reset Pencarian & Kategori
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-5">
                      {filteredAnimes.map((anime) => {
                        const isFav = currentUser?.favorites?.includes(anime.id);
                        return (
                          <motion.div
                            key={anime.id}
                            layout
                            className="group relative flex flex-col bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-lg hover:border-blue-500/30 hover:bg-white/10 transition-all hover:shadow-blue-500/5 cursor-pointer backdrop-blur-md"
                            onClick={() => handleSelectAnime(anime)}
                          >
                            <button
                              id={`anime-card-trigger-${anime.id}`}
                              className="hidden"
                              onClick={() => handleSelectAnime(anime)}
                            >
                              Internal trigger
                            </button>

                            {/* Relative Poster view */}
                            <div className="relative aspect-[3/4] overflow-hidden bg-white/5">
                              <img
                                src={anime.coverImage}
                                alt={anime.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 filter brightness-95"
                                referrerPolicy="no-referrer"
                              />

                              {/* Top Indicators */}
                              <div className="absolute top-2.5 left-2.5 right-2.5 flex justify-between items-center z-10">
                                <span className="bg-[#09090b]/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-bold text-amber-400 flex items-center gap-0.5 border border-white/10">
                                  <Star className="h-2.5 w-2.5 fill-current text-amber-500" />
                                  {anime.rating}
                                </span>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleFavorite(anime.id);
                                  }}
                                  className={`p-1.5 rounded-full backdrop-blur-md shadow-md transition-all border border-white/10 ${
                                    isFav
                                      ? "bg-rose-600/90 hover:bg-rose-600 text-white"
                                      : "bg-black/60 hover:bg-slate-800 text-slate-300 hover:text-white"
                                  }`}
                                >
                                  <Heart className={`h-3 w-3 ${isFav ? "fill-current" : ""}`} />
                                </button>
                              </div>

                              {/* Bottom labels: Status / Episodes Count tag */}
                              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-between items-center z-10">
                                <span className="bg-blue-600/90 border border-blue-400/20 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wide">
                                  {anime.status}
                                </span>
                                <span className="bg-[#09090b]/80 backdrop-blur-md text-slate-300 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-white/5">
                                  Ep {anime.episodes.length} / {anime.totalEpisodes}
                                </span>
                              </div>

                              {/* Hover Play Button Overlay */}
                              <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <div className="h-10 w-10 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300 border border-blue-400/25">
                                  <Play className="h-5 w-5 fill-current ml-0.5" />
                                </div>
                              </div>
                            </div>

                            {/* Meta Text details description */}
                            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1.5">
                              <div>
                                <h4 className="text-xs md:text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1 leading-snug">
                                  {anime.title}
                                </h4>
                                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                                  {anime.genres.slice(0, 2).join(" • ")}
                                </p>
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-white/5 pt-2 select-none">
                                <span>{anime.type}</span>
                                <span className="flex items-center gap-0.5">
                                  <Eye className="w-3 h-3 text-slate-600" />
                                  {anime.views >= 1000000 
                                    ? `${(anime.views / 1000000).toFixed(1)}M vws` 
                                    : `${Math.floor(anime.views / 1000)}k vws`}
                                </span>
                              </div>
                            </div>

                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                </div>

              </motion.div>
            )}

            {/* VIEW: SCHEDULE WEEKLY TAB */}
            {activeTab === "schedule" && (
              <motion.div
                key="tab-schedule"
                initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(10px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <Schedule
                  animeList={animes}
                  onSelectAnime={(anime) => handleSelectAnime(anime)}
                />
              </motion.div>
            )}

            {/* VIEW: ADMIN PANEL */}
            {activeTab === "admin" && (
              <motion.div
                key="tab-admin"
                initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(10px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                {isAdminUser(currentUser) ? (
                  <AdminDashboard
                    animeList={animes}
                    onUpdateAnimeList={(newList) => setAnimes(newList)}
                    onBackToHome={() => setActiveTab("home")}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 bg-white/5 rounded-[2rem] border border-white/10 p-6 backdrop-blur-md max-w-xl mx-auto my-12">
                    <Library className="h-12 w-12 text-slate-650 mb-3 text-blue-500/80" />
                    <p className="text-base font-bold text-white">Akses Terbatas: Hanya untuk Admin</p>
                    <p className="text-xs max-w-xs mt-1 text-slate-400 font-light">
                      Silakan Masuk (Log In) menggunakan email Akun Admin untuk mendapatkan hak akses pengelolaan video dan metadata serial anime ini.
                    </p>
                    <button
                      onClick={() => setActiveTab("home")}
                      className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Kembali Ke Beranda
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* VIEW: FAVORITES TAB */}
            {activeTab === "favorites" && (
              <motion.div
                key="tab-favorites"
                initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(10px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div>
                  <h2 className="font-display text-xl md:text-2xl font-black text-white flex items-center gap-2">
                    <Heart className="h-5.5 w-5.5 text-rose-500 fill-current" />
                    Daftar Anime Favoritku
                  </h2>
                  <p className="text-xs text-slate-400 font-light mt-1">
                    Daftar tontonan anime yang Anda sukai dan tandai untuk diikuti.
                  </p>
                </div>

                {!currentUser ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center text-slate-450 bg-white/5 rounded-[2rem] border border-white/10 p-6 backdrop-blur-md">
                    <Heart className="h-10 w-10 text-slate-600 mb-3" />
                    <p className="text-sm font-bold text-slate-300">Belum Masuk Akun</p>
                    <p className="text-xs max-w-xs mt-1 text-slate-400 font-light">Harap masuk (Log In) menggunakan akun Anda atau daftar buat baru untuk menyimpan daftar favorit secara permanen di browser.</p>
                    <button
                      onClick={() => {
                        setAuthInitialMode("login");
                        setShowAuthModal(true);
                      }}
                      className="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/10 border border-blue-400/20 cursor-pointer transition-all"
                    >
                      Masuk Sekarang (Sign In)
                    </button>
                  </div>
                ) : favoritedAnimes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center text-slate-450 bg-white/5 rounded-[2rem] border border-white/10 p-6 backdrop-blur-md">
                    <Heart className="h-10 w-10 text-slate-600 mb-3" />
                    <p className="text-sm font-bold text-slate-400">Daftar Favorit Masih Kosong</p>
                    <p className="text-xs max-w-xs mt-1 text-slate-400 font-light">Anda belum menandai anime apa pun. Klik tanda hati &quot;♥&quot; di poster atau detail halaman anime untuk menyimpannya.</p>
                    <button
                      onClick={() => setActiveTab("home")}
                      className="mt-4 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
                    >
                      Jelajahi Beranda
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {favoritedAnimes.map((anime) => (
                      <div
                        key={anime.id}
                        className="group relative flex flex-col bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-lg hover:border-blue-500/25 transition-all cursor-pointer backdrop-blur-md"
                        onClick={() => handleSelectAnime(anime)}
                      >
                        <div className="relative aspect-[3/4] overflow-hidden bg-white/5">
                          <img
                            src={anime.coverImage}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2.5 right-2.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(anime.id);
                              }}
                              className="p-1.5 rounded-full bg-rose-600 text-white shadow border border-rose-500/20 cursor-pointer"
                            >
                              <Heart className="h-3 w-3 fill-current" />
                            </button>
                          </div>
                        </div>

                        <div className="p-3">
                          <h4 className="text-xs md:text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                            {anime.title}
                          </h4>
                          <p className="text-[10px] text-emerald-400 mt-1 font-bold">{anime.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>

      </main>

      {/* FOOTER METADATA CREDIT (Architecturally honest, human-friendly literal credit footer) */}
      <footer className="w-full border-t border-white/5 py-8 text-center mt-auto backdrop-blur-md bg-white/2">
        <div className="mx-auto max-w-7xl px-4 text-xs text-slate-500 space-y-1.5">
          <p className="font-display font-medium text-slate-450 text-slate-400">© 2026 AnimeStream Platform. Hak Cipta Dilindungi Undang-Undang.</p>
          <p className="font-light">Dibuat untuk streaming anime responsif dengan pilihan resolusi kualitas video terbaik.</p>
        </div>
      </footer>

      {/* OVERLAY: AUTH DIALOGUE (SIGN IN / SIGN NEW) */}
      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            initialMode={authInitialMode}
            onClose={() => setShowAuthModal(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
