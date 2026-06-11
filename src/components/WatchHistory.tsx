/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Play, Trash2, Clock, RotateCcw } from "lucide-react";
import { WatchHistory as HistoryType, Anime } from "../types";

interface WatchHistoryProps {
  animeList: Anime[];
  onResumeStream: (anime: Anime, episodeNumber: number) => void;
  refreshTrigger: number;
}

export default function WatchHistory({ animeList, onResumeStream, refreshTrigger }: WatchHistoryProps) {
  const [history, setHistory] = useState<HistoryType[]>([]);

  useEffect(() => {
    loadHistory();
  }, [refreshTrigger]);

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem("animestream_watch_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      } else {
        setHistory([]);
      }
    } catch (_) {}
  };

  const handleClearHistory = () => {
    if (confirm("Apakah Anda yakin ingin menghapus semua daftar riwayat tontonan?")) {
      localStorage.removeItem("animestream_watch_history");
      setHistory([]);
    }
  };

  const handleRemoveItem = (e: React.MouseEvent, animeId: string, episodeId: number) => {
    e.stopPropagation();
    try {
      const filtered = history.filter((h) => !(h.animeId === animeId && h.episodeId === episodeId));
      localStorage.setItem("animestream_watch_history", JSON.stringify(filtered));
      setHistory(filtered);
    } catch (_) {}
  };

  if (!history.length) return null;

  return (
    <div id="history-container" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-black text-white flex items-center gap-1.5">
            <Clock className="h-4.5 w-4.5 text-blue-400" />
            Lanjutkan Menonton
          </h3>
          <p className="text-xs text-slate-400">Kembali ke tontonan terakhir Anda seketika</p>
        </div>

        <button
          onClick={handleClearHistory}
          className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-rose-400 transition-colors bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-sm cursor-pointer shadow-sm"
        >
          <Trash2 className="h-3 w-3" />
          Bersihkan Riwayat
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {history.map((record) => {
          const matchingAnime = animeList.find((a) => a.id === record.animeId);
          if (!matchingAnime) return null;

          const progressPercent = Math.min(100, Math.floor((record.progress / record.duration) * 100)) || 0;
          const timeLeftSec = record.duration - record.progress;
          const timeLeftMin = Math.ceil(timeLeftSec / 60);

          return (
            <div
              key={`${record.animeId}-${record.episodeId}`}
              onClick={() => onResumeStream(matchingAnime, record.episodeNumber)}
              className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden cursor-pointer hover:bg-white/10 hover:border-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/5 backdrop-blur-md transition-all duration-300"
            >
              {/* Backing Cover Image */}
              <div className="relative h-32 w-full bg-slate-800 overflow-hidden">
                <img
                  src={record.coverImage || matchingAnime.coverImage}
                  alt={record.animeTitle}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 filter brightness-90 group-hover:brightness-75"
                  referrerPolicy="no-referrer"
                />
                
                {/* Central Play Badge overlay on hover */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg border border-white/10">
                    <Play className="h-5 w-5 fill-current ml-0.5 text-white" />
                  </div>
                </div>

                {/* Subtitle indices tag */}
                <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-[9px] font-black text-white px-2 py-0.5 rounded-full border border-white/10">
                  Ep {record.episodeNumber}
                </span>

                {/* Trash delete single item button */}
                <button
                  title="Hapus Dari Riwayat"
                  onClick={(e) => handleRemoveItem(e, record.animeId, record.episodeId)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md text-slate-400 hover:text-rose-400 transition-colors border border-white/10"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>

              {/* Progress Bar HUD */}
              <div className="relative w-full h-1 bg-white/5">
                <div
                  className="absolute top-0 left-0 h-full bg-blue-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Metadata details */}
              <div className="p-3.5 space-y-1">
                <h4 className="font-bold text-xs md:text-sm text-white truncate max-w-full">
                  {record.animeTitle}
                </h4>
                <p className="text-[11px] text-slate-400 truncate font-medium">
                  Episode: {record.episodeTitle || `Ep ${record.episodeNumber}`}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                  <span className="font-semibold text-blue-400">{progressPercent}% Selesai</span>
                  <span>Sisa ~{timeLeftMin} mnt</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
