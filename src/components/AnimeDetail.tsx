/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Star,
  Play,
  Heart,
  Calendar,
  MessageSquare,
  Bookmark,
  Send,
  Eye,
  Film,
  User,
  ExternalLink
} from "lucide-react";
import { Anime, Episode, Comment, User as UserType } from "../types";

interface AnimeDetailProps {
  anime: Anime;
  activeEpisodeNumber: number;
  onSelectEpisode: (episode: Episode) => void;
  onBack: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  allAnimes: Anime[];
  currentUser: UserType | null;
  onOpenAuth: () => void;
  children?: React.ReactNode; // For embedding the custom Video Player on top if playing
}

export default function AnimeDetail({
  anime,
  activeEpisodeNumber,
  onSelectEpisode,
  onBack,
  favorites,
  onToggleFavorite,
  allAnimes,
  currentUser,
  onOpenAuth,
  children
}: AnimeDetailProps) {
  const [activeTab, setActiveTab] = useState<"episodes" | "comments" | "details">("episodes");
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const isFavorited = favorites.includes(anime.id);

  // Load comments for active episode
  useEffect(() => {
    loadComments();
  }, [anime.id, activeEpisodeNumber]);

  const loadComments = () => {
    try {
      const stored = localStorage.getItem(`animestream_comments_${anime.id}_ep_${activeEpisodeNumber}`);
      if (stored) {
        setCommentsList(JSON.parse(stored));
      } else {
        // Set some realistic pre-set comments to start with
        const presetComments: Comment[] = [
          {
            id: "1",
            animeId: anime.id,
            episodeId: activeEpisodeNumber,
            username: "GokuEnthusiast",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
            content: "Ufotable/MAPPA memang tidak pernah mengecewakan! Grafiknya legendaris banget di episode ini 🔥",
            timestamp: "2 jam yang lalu"
          },
          {
            id: "2",
            animeId: anime.id,
            episodeId: activeEpisodeNumber,
            username: "Mikasa_Kawaii",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
            content: "Karakter favoritku muncul dengan pose yang sangat estetik. Tidak sabar menunggu kelanjutan minggu depan!",
            timestamp: "5 jam yang lalu"
          }
        ];
        localStorage.setItem(`animestream_comments_${anime.id}_ep_${activeEpisodeNumber}`, JSON.stringify(presetComments));
        setCommentsList(presetComments);
      }
    } catch (_) {}
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    if (!currentUser) {
      alert("Harap masuk (sign in) terlebih dahulu untuk dapat mengirimkan komentar.");
      onOpenAuth();
      return;
    }

    const newComment: Comment = {
      id: Date.now().toString(),
      animeId: anime.id,
      episodeId: activeEpisodeNumber,
      username: currentUser.username,
      avatar: currentUser.avatar,
      content: commentInput.trim(),
      timestamp: "Baru Saja"
    };

    const updated = [newComment, ...commentsList];
    setCommentsList(updated);
    localStorage.setItem(`animestream_comments_${anime.id}_ep_${activeEpisodeNumber}`, JSON.stringify(updated));
    setCommentInput("");
  };

  // Get other anime recommendations in similar genres
  const recommendations = allAnimes
    .filter((a) => a.id !== anime.id && a.genres.some((g) => anime.genres.includes(g)))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      
      {/* Back button link */}
      <div>
        <button
          onClick={onBack}
          className="group flex items-center gap-2 text-xs md:text-sm text-neutral-400 hover:text-white transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      {children ? (
        /* Embed Player Area */
        <div className="space-y-3">
          {children}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xl">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-blue-400 bg-blue-500/15 border border-blue-500/20 px-2.5 py-0.5 rounded-full font-bold mb-1 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Sedang Memutar: Episode {activeEpisodeNumber}</span>
              </div>
              <h2 className="font-display text-lg font-black text-white leading-tight">
                {anime.episodes.find((e) => e.episodeNumber === activeEpisodeNumber)?.title || `Episode ${activeEpisodeNumber}`}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleFavorite(anime.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isFavorited
                    ? "bg-rose-600/20 border-rose-500/35 text-rose-400"
                    : "bg-white/10 border-white/10 hover:bg-white/20 text-slate-300"
                }`}
                title="Tambahkan ke Favorit"
              >
                <Heart className={`h-4.5 w-4.5 ${isFavorited ? "fill-current" : ""}`} />
              </button>
              <button
                onClick={() => alert(`Link streaming episode ${activeEpisodeNumber} telah disalin! Silakan bagikan.`)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold rounded-xl border border-white/10 pointer-events-auto transition-all cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-400" />
                <span>Bagikan</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Show Detailed Big Hero Promo Card if not actively watching */
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#09090b]/40 backdrop-blur-xl shadow-2xl">
          
          {/* Banner Graphic Backdrop */}
          <div className="absolute inset-0 h-[220px] md:h-[340px] w-full">
            <img
              src={anime.bannerImage}
              alt={anime.title}
              className="w-full h-full object-cover filter brightness-[0.35] blur-sm scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-transparent" />
          </div>

          <div className="relative p-6 md:p-10 flex flex-col md:flex-row gap-6 md:gap-8 pt-20 md:pt-40 z-10">
            {/* Poster cover floating */}
            <div className="relative w-40 h-56 md:w-52 md:h-72 rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex-shrink-0 self-center md:self-auto">
              <img
                src={anime.coverImage}
                alt={anime.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-amber-400 flex items-center gap-1 border border-white/10">
                <Star className="h-3 w-3 fill-current text-amber-400" />
                {anime.rating}
              </div>
            </div>

            {/* Content metadata */}
            <div className="flex flex-col justify-end space-y-4 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600/30 text-blue-400 border border-blue-500/25 font-bold">
                  {anime.studio}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-semibold border border-white/5">
                  Tahun {anime.year}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-600/20 text-fuchsia-400 font-bold border border-fuchsia-500/20">
                  {anime.type}
                </span>
                <span className="text-slate-400 flex items-center gap-1.5 ml-1 select-none">
                  <Eye className="h-3.5 w-3.5 text-blue-400" />
                  {anime.views.toLocaleString()} diputar
                </span>
              </div>

              <h1 className="font-display text-2xl md:text-4xl font-black text-white leading-tight">
                {anime.title}
              </h1>

              <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-xl font-light">
                {anime.synopsis}
              </p>

              {/* Genres list */}
              <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                {anime.genres.map((g) => (
                  <span
                    key={g}
                    className="text-xs font-bold px-3.5 py-1 bg-white/5 text-slate-300 rounded-full border border-white/5"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {/* Play buttons action */}
              <div className="flex items-center justify-center md:justify-start gap-3 pt-3">
                <button
                  onClick={() => onSelectEpisode(anime.episodes[0])}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 border border-blue-400/20 transition-all cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current text-white" />
                  Mulai Streaming (Ep 1)
                </button>
                <button
                  onClick={() => onToggleFavorite(anime.id)}
                  className={`flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold border transition-all ${
                    isFavorited
                      ? "bg-rose-600/20 border-rose-500/35 text-rose-400"
                      : "bg-white/10 border-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorited ? "fill-current text-rose-500" : ""}`} />
                  {isFavorited ? "Ditambahkan" : "+ Favoritku"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Tabs navigation list split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Episodes list, Comments, Core specifications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex border-b border-white/10">
            {[
              { id: "episodes", label: `Daftar Episode (${anime.episodes.length})`, icon: Film },
              { id: "comments", label: `Ulasan Komentar (${commentsList.length})`, icon: MessageSquare },
              { id: "details", label: "Tentang / Sinopsis", icon: Bookmark }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                    isActive
                      ? "border-blue-500 text-blue-400"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <TabIcon className={`h-4 w-4 ${isActive ? "text-blue-400" : "text-slate-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            
            {/* TAB: EPISODES */}
            {activeTab === "episodes" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2">
                  <span>Pilih episode untuk langsung memutar video</span>
                  <span>Semua Tersedia (Sub Indo)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {anime.episodes.map((ep) => {
                    const isCurrentlyPlaying = ep.episodeNumber === activeEpisodeNumber;
                    return (
                      <div
                        key={ep.id}
                        onClick={() => onSelectEpisode(ep)}
                        className={`group p-2.5 rounded-2xl border flex items-center gap-3 transition-all duration-300 cursor-pointer ${
                          isCurrentlyPlaying
                            ? "bg-blue-600/20 border-blue-500 text-blue-400 shadow-xl shadow-blue-500/5 font-extrabold"
                            : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                        }`}
                      >
                        {/* Thumbnail image indicators */}
                        <div className="relative w-20 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                          <img
                            src={ep.thumbnail}
                            alt={ep.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="h-4 w-4 fill-current text-white" />
                          </div>
                        </div>

                        {/* Title text */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-300 group-hover:text-blue-400 transition-colors">
                            Episode {ep.episodeNumber}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {ep.title}
                          </p>
                        </div>

                        <span className="text-[10px] text-slate-500 font-bold font-mono">
                          {ep.duration}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: COMMENTS */}
            {activeTab === "comments" && (
              <div className="space-y-4">
                
                {/* Send comments box */}
                <form onSubmit={handlePostComment} className="space-y-3">
                  <div className="flex gap-3">
                    <div className="h-9 w-9 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {currentUser ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.username}
                          className="h-full w-full rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <User className="h-4.5 w-4.5" />
                      )}
                    </div>

                    <div className="flex-1">
                      <textarea
                        rows={2}
                        placeholder={
                          currentUser
                            ? `Tulis respons Anda sebagai ${currentUser.username}...`
                            : "Ingin ikut berdiskusi? Silakan login dahulu!"
                        }
                        disabled={!currentUser}
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        className="w-full bg-neutral-850 border border-neutral-700/60 rounded-xl p-3 text-xs md:text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-violet-500/80 focus:border-transparent transition-all resize-none disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    {currentUser ? (
                      <button
                        type="submit"
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg shadow-md hover:shadow-violet-500/10 cursor-pointer"
                      >
                        <Send className="h-3 w-3" />
                        Kirim Komentar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="text-xs font-bold text-violet-400 hover:underline cursor-pointer"
                      >
                        Log In (Masuk) Untuk Berkomentar &rarr;
                      </button>
                    )}
                  </div>
                </form>

                {/* List Comments */}
                <div className="space-y-3 mt-4">
                  {commentsList.map((comm) => (
                    <div key={comm.id} className="flex gap-3 p-3 bg-neutral-900/40 rounded-xl border border-neutral-850 hover:border-neutral-800">
                      <img
                        src={comm.avatar}
                        alt={comm.username}
                        className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-neutral-200">{comm.username}</span>
                          <span className="text-[10px] text-neutral-500">{comm.timestamp}</span>
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed">{comm.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB: DETAILS */}
            {activeTab === "details" && (
              <div className="p-4 md:p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md space-y-4">
                <div className="space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Sinopsis Lengkap Utama</h4>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-light">{anime.synopsis}</p>
                </div>

                <div className="border-t border-white/10 pt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">STUDIO</span>
                    <span className="text-xs font-extrabold text-[#09090b] bg-blue-400/20 px-2 py-0.5 rounded-full inline-block border border-blue-400/10">{anime.studio}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">JADWAL RILIS</span>
                    <span className="text-xs font-bold text-slate-200">{anime.releaseDay}, {anime.releaseTime} WIB</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">STATUS SERI</span>
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full inline-block border border-emerald-500/15">{anime.status}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">TOTAL EPISODE</span>
                    <span className="text-xs font-bold text-slate-200">{anime.totalEpisodes} Episode</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">RATING SELEKSI</span>
                    <span className="text-xs font-bold text-amber-400">{anime.rating} / 10.0</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block font-bold font-mono">NEGARA/BAHASA</span>
                    <span className="text-xs font-bold text-slate-200">Jepang (Sub Indo)</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Right Side: Sidebar Recommendations (Rekomendasi Terkait) */}
        <div className="space-y-4">
          <h3 className="font-display font-black text-white text-sm md:text-base flex items-center gap-1.5 px-1 pb-1 border-b border-white/10">
            <Star className="h-4 w-4 text-amber-400 fill-current" />
            Rekomendasi Terkait
          </h3>

          <div className="space-y-3">
            {recommendations.length === 0 ? (
              <p className="text-xs text-slate-500">Tidak menemukan anime alternatif serupa.</p>
            ) : (
              recommendations.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => {
                    // Quick-load recommendation anime
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    // Hack back and select
                    onBack();
                    setTimeout(() => onSelectEpisode(rec.episodes[0]), 50);
                    // Select entire anime first
                    setTimeout(() => {
                      // Trigger callback up. But wait, we can just load the anime in detail directly. 
                      // Excellent detail navigation will be handled by the App wrapper. Let's pass it!
                      const triggerElement = document.getElementById(`anime-card-trigger-${rec.id}`);
                      if (triggerElement) triggerElement.click();
                    }, 50);
                  }}
                  className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-2.5 hover:border-blue-500/30 hover:bg-white/10 transition-all duration-300 cursor-pointer group backdrop-blur-md"
                >
                  <img
                    src={rec.coverImage}
                    alt={rec.title}
                    className="h-16 w-12 rounded-lg object-cover flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors truncate max-w-full">
                      {rec.title}
                    </h4>
                    <p className="text-[11px] text-amber-400 flex items-center gap-1 font-bold">
                      <Star className="h-3 w-3 fill-current text-amber-400" />
                      {rec.rating}
                    </p>
                    <div className="flex gap-1.5">
                      {rec.genres.slice(0, 2).map((g) => (
                        <span key={g} className="text-[9px] font-bold bg-white/5 text-slate-300 px-2 py-0.2 rounded-full border border-white/5">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
