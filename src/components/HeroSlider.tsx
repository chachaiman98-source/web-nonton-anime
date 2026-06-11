/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Plus, Check, Star, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Anime } from "../types";

interface HeroSliderProps {
  animeList: Anime[];
  onSelectAnime: (anime: Anime, episodeNumber?: number) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export default function HeroSlider({ animeList, onSelectAnime, favorites, onToggleFavorite }: HeroSliderProps) {
  const featuredAnimes = animeList.filter((a) => a.isFeatured) || animeList.slice(0, 3);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((p) => (p + 1) % featuredAnimes.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [featuredAnimes.length]);

  const handlePrev = () => {
    setCurrentIndex((p) => (p - 1 + featuredAnimes.length) % featuredAnimes.length);
  };

  const handleNext = () => {
    setCurrentIndex((p) => (p + 1) % featuredAnimes.length);
  };

  if (!featuredAnimes.length) return null;
  const currentAnime = featuredAnimes[currentIndex];
  const isFavorited = favorites.includes(currentAnime.id);

  return (
    <div id="hero-slider-container" className="relative w-full h-[380px] md:h-[500px] overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
      
      {/* Slide Image Background with Gradient overlay */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentAnime.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Backdrop Image */}
          <img
            src={currentAnime.bannerImage}
            alt={currentAnime.title}
            className="w-full h-full object-cover object-center scale-100 filter brightness-[0.4] contrast-[1.05]"
            referrerPolicy="no-referrer"
          />
          {/* Visual Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/80 via-transparent to-transparent hidden md:block" />
        </motion.div>
      </AnimatePresence>

      {/* Slide Content Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 md:p-12 mb-2 md:mb-0">
        <div className="max-w-2xl space-y-4">
          
          {/* Rating, Studio & Type indicators */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-3 text-xs"
          >
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500 text-white font-bold border border-blue-400/20 shadow-md">
              <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
              {currentAnime.rating}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white font-semibold backdrop-blur-md border border-white/10">
              {currentAnime.studio}
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 font-extrabold text-[10px] uppercase tracking-widest border border-blue-500/10">
              {currentAnime.type}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/5">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              {currentAnime.releaseDay}, {currentAnime.releaseTime} WIB
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            key={`title-${currentAnime.id}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="font-display text-2xl md:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md"
          >
            {currentAnime.title}
          </motion.h1>

          {/* Synopsis */}
          <motion.p
            key={`synopsis-${currentAnime.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-300 text-xs md:text-sm leading-relaxed max-w-xl line-clamp-3 md:line-clamp-4 drop-shadow"
          >
            {currentAnime.synopsis}
          </motion.p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {currentAnime.genres.map((g) => (
              <span
                key={g}
                className="text-[10px] md:text-xs font-bold px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 rounded-full transition-colors cursor-pointer backdrop-blur-sm"
              >
                {g}
              </span>
            ))}
          </div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-3 pt-3"
          >
            <button
              id="hero-play-now"
              onClick={() => onSelectAnime(currentAnime, 1)}
              className="flex items-center gap-2.5 px-6 py-2.5 md:px-8 md:py-3 rounded-full bg-white text-black hover:bg-slate-100 font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="h-4.5 w-4.5 fill-current text-black" />
              Play Live
            </button>
            <button
              id="hero-add-watchlist"
              onClick={() => onToggleFavorite(currentAnime.id)}
              className={`flex items-center gap-2 px-5 py-2.5 md:py-3 rounded-full text-sm font-semibold border transition-all ${
                isFavorited
                  ? "bg-blue-600/30 border-blue-500/50 text-blue-300"
                  : "bg-white/5 border border-white/10 hover:bg-white/10 text-white backdrop-blur-md"
              }`}
            >
              {isFavorited ? (
                <>
                  <Check className="h-4 w-4 text-blue-400 stroke-[3]" />
                  Dalam Daftar
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-slate-300" />
                  Favoritku
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Manual Left/Right Trigger Arrows */}
      <div id="slider-arrow-controls" className="absolute top-1/2 -translate-y-1/2 left-4 right-4 z-20 flex justify-between pointer-events-none">
        <button
          onClick={handlePrev}
          className="p-2.5 rounded-full bg-white/5 text-white hover:bg-white/10 pointer-events-auto backdrop-blur-md transition-colors border border-white/10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={handleNext}
          className="p-2.5 rounded-full bg-white/5 text-white hover:bg-white/10 pointer-events-auto backdrop-blur-md transition-colors border border-white/10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Dots indices indicator */}
      <div id="slider-indicator-dots" className="absolute bottom-4 right-6 md:right-12 z-20 flex items-center gap-2">
        {featuredAnimes.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentIndex ? "w-6 bg-blue-500" : "w-2 bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
