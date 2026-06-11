/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { Clock, Star, Play, Bell, Calendar, Flame } from "lucide-react";
import { Anime } from "../types";
import { DAYS_OF_WEEK } from "../data/animeData";

interface ScheduleProps {
  animeList: Anime[];
  onSelectAnime: (anime: Anime) => void;
}

const INDONESIAN_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function Schedule({ animeList, onSelectAnime }: ScheduleProps) {
  // Auto detect current day in Indonesian
  const currentDayIndex = new Date().getDay();
  const currentIndoDay = INDONESIAN_DAYS[currentDayIndex];
  
  // State for active tab day, default to current day
  const [activeDay, setActiveDay] = useState<string>(
    DAYS_OF_WEEK.includes(currentIndoDay) ? currentIndoDay : "Sabtu"
  );

  // Mouse drag to scroll handler for desktop/mouse users
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeft(scrollContainerRef.current.scrollLeft);
    setHasMoved(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1.6; // Scroll sensitivity
    if (Math.abs(walk) > 5) {
      setHasMoved(true);
    }
    scrollContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTabClick = (day: string) => {
    if (hasMoved) return; // Prevent selection if user was dragging
    setActiveDay(day);
  };

  // Filter anime for active release day
  const dailyAnimes = animeList.filter((a) => a.releaseDay === activeDay);

  return (
    <div id="schedule-viewport" className="rounded-[2rem] border border-white/10 bg-white/5 p-4 md:p-6 backdrop-blur-xl shadow-2xl">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="h-5.5 w-5.5 text-blue-400" />
            Jadwal Rilis Mingguan
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Simak jadwal penayangan episode baru anime kesayanganmu langsung dari studio Jepang!
          </p>
        </div>

        {/* Info indicator */}
        <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-blue-300 w-fit backdrop-blur-sm">
          <Flame className="h-3.5 w-3.5 text-amber-400 animate-bounce" />
          <span>Hari ini: {currentIndoDay}</span>
        </div>
      </div>

      {/* Weekday Tab Switcher */}
      <div
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        className="flex flex-row flex-nowrap overflow-x-auto scrollbar-none gap-2.5 border-b border-white/10 pb-3.5 w-full select-none cursor-grab active:cursor-grabbing touch-pan-x"
        style={{
          WebkitOverflowScrolling: "touch",
        }}
      >
        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === currentIndoDay;
          const isActive = day === activeDay;
          const animeCount = animeList.filter((a) => a.releaseDay === day).length;

          return (
            <button
              key={day}
              onClick={() => handleTabClick(day)}
              className={`relative flex flex-col items-center justify-center min-w-[85px] md:min-w-[105px] flex-shrink-0 py-2 md:py-3 px-3 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/20 border border-blue-400/20"
                  : isToday
                  ? "bg-white/10 text-blue-300 border border-blue-500/35 font-semibold"
                  : "bg-white/5 text-slate-400 hover:bg-[#09090b]/50 border border-white/5"
              }`}
            >
              <span className="text-xs md:text-sm">{day}</span>
              <span className={`text-[10px] mt-1 px-2 py-0.5 rounded-full font-bold ${
                isActive 
                  ? "bg-white/20 text-white" 
                  : "bg-black/20 text-slate-400 border border-white/5"
              }`}>
                {animeCount} Seri
              </span>
              {isToday && !isActive && (
                <div className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-blue-500 animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* Daily list output */}
      <div className="mt-6">
        {dailyAnimes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
            <Clock className="h-10 w-10 text-slate-600 mb-3" />
            <p className="text-sm font-bold text-slate-300">Tidak Ada Rilis Hari {activeDay}</p>
            <p className="text-xs max-w-sm mt-1 text-slate-400 leading-relaxed">
              Cari hari yang lain untuk menemukan jadwal update terbaru anime ongoing favoritmu.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyAnimes.map((anime) => (
              <motion.div
                key={anime.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group flex gap-4 p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-blue-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 cursor-pointer backdrop-blur-md"
                onClick={() => onSelectAnime(anime)}
              >
                {/* Cover Image container */}
                <div className="relative w-24 h-32 md:w-28 md:h-36 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={anime.coverImage}
                    alt={anime.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-amber-400 flex items-center gap-1 border border-white/10">
                    <Star className="h-2.5 w-2.5 fill-current text-amber-400" />
                    {anime.rating}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-blue-600 px-2 py-0.5 rounded-full text-[9px] font-bold text-white uppercase border border-blue-400/20">
                    {anime.status}
                  </div>
                </div>

                {/* Info summary */}
                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-blue-400" />
                      <span>Tayang pukul: {anime.releaseTime} WIB</span>
                      <span className="text-slate-600">&bull;</span>
                      <span>Ep {anime.episodes.length} rilis</span>
                    </div>

                    <h3 className="font-display font-bold text-sm md:text-base text-white group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                      {anime.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 md:line-clamp-3 leading-relaxed font-light">
                      {anime.synopsis}
                    </p>
                  </div>

                  {/* Footer interactions */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex flex-wrap gap-1">
                      {anime.genres.slice(0, 2).map((g) => (
                        <span key={g} className="text-[10px] font-bold bg-white/5 border border-white/5 text-slate-300 px-2.5 py-0.5 rounded-full">
                          {g}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        title="Nyalakan Notifikasi"
                        onClick={(e) => {
                          e.stopPropagation();
                          alert(`Notifikasi rilis "${anime.title}" setiap hari ${anime.releaseDay} pukul ${anime.releaseTime} WIB sudah diaktifkan!`);
                        }}
                        className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors border border-white/10"
                      >
                        <Bell className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300"
                        onClick={() => onSelectAnime(anime)}
                      >
                        <Play className="h-3.5 w-3.5 fill-current text-blue-400" />
                        Tonton
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
