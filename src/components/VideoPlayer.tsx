/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Volume1,
  Maximize2,
  Minimize2,
  Settings,
  ShieldAlert,
  Loader2,
  FastForward,
  Rewind,
  Tv,
  HelpCircle
} from "lucide-react";

interface VideoPlayerProps {
  sources: {
    "360p": string;
    "480p": string;
    "720p": string;
  };
  animeTitle: string;
  episodeTitle: string;
  episodeNumber: number;
  animeId: string;
  episodeId: number;
  coverImage: string;
}

export default function VideoPlayer({
  sources,
  animeTitle,
  episodeTitle,
  episodeNumber,
  animeId,
  episodeId,
  coverImage
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  // Resolution & Playback States
  const [resolution, setResolution] = useState<"360p" | "480p" | "720p">("480p");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Interactive UI Layout States
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showResMenu, setShowResMenu] = useState(false);
  const [resolutionFeedback, setResolutionFeedback] = useState<string | null>(null);

  // Mouse idle detection
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Setup stream source change
  useEffect(() => {
    setIsLoading(true);
    const video = videoRef.current;
    if (video) {
      const savedTime = currentTime; // preserve progress on quality warp!
      video.src = sources[resolution];
      video.load();
      video.currentTime = savedTime;
      
      // Auto-resume play
      if (isPlaying) {
        video.play().catch(() => setIsPlaying(false));
      }
    }
  }, [resolution, sources]);

  // General video initialization
  useEffect(() => {
    // Reset play state and time when episode id changes
    setIsPlaying(false);
    setCurrentTime(0);
    setIsLoading(true);
    
    // Check if there was saved progress in localStorage watch history
    try {
      const historyRaw = localStorage.getItem("animestream_watch_history");
      if (historyRaw) {
        const history: any[] = JSON.parse(historyRaw);
        const record = history.find((h) => h.animeId === animeId && h.episodeId === episodeId);
        if (record && record.progress > 5 && record.progress < record.duration - 5) {
          setCurrentTime(record.progress);
          if (videoRef.current) {
            videoRef.current.currentTime = record.progress;
          }
        }
      }
    } catch (_) {}
  }, [episodeId, animeId]);

  // Handle saving stats on time update
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    
    const curr = video.currentTime;
    setCurrentTime(curr);

    // Save playing state to LocalStorage as history callback
    if (curr > 2 && duration > 0) {
      try {
        const historyRaw = localStorage.getItem("animestream_watch_history");
        let historyList: any[] = historyRaw ? JSON.parse(historyRaw) : [];
        
        // Remove existing for same episode to place at top
        historyList = historyList.filter(
          (h) => !(h.animeId === animeId && h.episodeId === episodeId)
        );

        historyList.unshift({
          animeId,
          animeTitle,
          coverImage,
          episodeId,
          episodeNumber,
          episodeTitle,
          watchedAt: Date.now(),
          progress: Math.floor(curr),
          duration: Math.floor(duration)
        });

        // Cap list size
        if (historyList.length > 10) historyList.pop();
        localStorage.setItem("animestream_watch_history", JSON.stringify(historyList));
      } catch (_) {}
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
    setIsLoading(false);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => {
        console.error("Playback failed", e);
      });
    }
  };

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is writing in input cards
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
        triggerControlsBriefly();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        skipTime(10);
        triggerControlsBriefly();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        skipTime(-10);
        triggerControlsBriefly();
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        adjustVolume(0.1);
        triggerControlsBriefly();
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        adjustVolume(-0.1);
        triggerControlsBriefly();
      } else if (e.code === "KeyF") {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, duration, currentTime, volume]);

  const skipTime = (amount: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(0, video.currentTime + amount), duration);
  };

  const adjustVolume = (amount: number) => {
    const video = videoRef.current;
    if (!video) return;
    const newVol = Math.max(0, Math.min(1, volume + amount));
    setVolume(newVol);
    video.volume = newVol;
    if (newVol > 0) setIsMuted(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
    }
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    video.muted = nextMuted;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setShowSettings(false);
  };

  const toggleFullscreen = () => {
    const player = playerRef.current;
    if (!player) return;

    if (!document.fullscreenElement) {
      player.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) => console.error(err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch((err) => console.error(err));
    }
  };

  // Monitor screen layout triggers
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Idle fades
  const triggerControlsBriefly = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
        setShowSettings(false);
        setShowResMenu(false);
      }
    }, 4000);
  };

  const handleMouseMove = () => {
    triggerControlsBriefly();
  };

  useEffect(() => {
    triggerControlsBriefly();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  // Formatting utility: e.g. 142 -> "02:22"
  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const changeResolution = (res: "360p" | "480p" | "720p") => {
    setResolution(res);
    setShowResMenu(false);
    setResolutionFeedback(`Kualitas diubah ke ${res}`);
    setTimeout(() => setResolutionFeedback(null), 2500);
  };

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeX className="h-5 w-5" />;
    if (volume < 0.4) return <Volume1 className="h-5 w-5" />;
    return <Volume2 className="h-5 w-5" />;
  };

  return (
    <div
      ref={playerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      id={`cust-stream-player-${animeId}`}
      className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black select-none group border border-white/10 shadow-2xl"
    >
      {/* HTML5 video elements core */}
      <video
        ref={videoRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
        onClick={togglePlay}
        className="w-full h-full object-contain cursor-pointer"
        playsInline
        referrerPolicy="no-referrer"
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
          <span className="text-xs text-slate-300 mt-3 font-bold tracking-wider">
            Menghubungkan ke Stream {resolution}...
          </span>
        </div>
      )}

      {/* Resolution Warping Overlay Notification feedback */}
      <AnimatePresence>
        {resolutionFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 bg-blue-600/90 hover:bg-blue-600 backdrop-blur text-xs text-white rounded-full font-bold shadow-lg border border-white/10 flex items-center gap-1.5"
          >
            <Tv className="h-3.5 w-3.5" />
            {resolutionFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Content Watermark */}
      <div className="absolute top-4 left-4 pointer-events-none opacity-50 text-[10px] text-white bg-black/60 backdrop-blur px-2.5 py-1 rounded-full border border-white/5 hidden md:block select-none tracking-widest font-mono">
        {animeTitle.slice(0, 15)}... - {resolution}
      </div>

      {/* Control Panels with fade toggles */}
      <AnimatePresence>
        {showControls && (
          <>
            {/* Top Shadow Gradient Header HUD */}
            <motion.div
              initial={{ opacity: 0, y: -25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -25 }}
              className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/40 to-transparent p-4 flex items-center justify-between z-20"
            >
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-400">
                  Streaming {animeTitle}
                </span>
                <span className="text-xs md:text-sm font-bold text-white truncate max-w-xs md:max-w-lg">
                  Episode {episodeNumber}: {episodeTitle}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-white/10 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/10 font-bold font-mono">
                  {resolution}
                </span>
              </div>
            </motion.div>

            {/* Central Play/Pause Giant Indicator for instant visual cue */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="absolute inset-0 flex items-center justify-center z-15 pointer-events-none"
            >
              <button
                onClick={togglePlay}
                className="pointer-events-auto h-16 w-16 flex items-center justify-center rounded-full bg-blue-600/80 text-white backdrop-blur border border-white/10 hover:scale-110 active:scale-95 transition-all shadow-2xl hover:bg-blue-600"
              >
                {isPlaying ? <Pause className="h-7 w-7 fill-current" /> : <Play className="h-7 w-7 fill-current ml-1" />}
              </button>
            </motion.div>

            {/* Bottom Controls HUD */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 25 }}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 pt-10 z-20 space-y-3"
            >
              {/* Scrubbing timeline Slider container */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-300">{formatTime(currentTime)}</span>
                <div className="relative flex-1 group/slider">
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none transition-all group-hover/slider:h-1.5"
                  />
                  {/* Dynamic absolute color bar */}
                  <div
                    className="absolute bg-blue-500 rounded-lg pointer-events-none h-1 group-hover/slider:h-1.5 left-0 top-1/2 -translate-y-1/2"
                    style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-slate-400">{formatTime(duration)}</span>
              </div>

              {/* Action row indices */}
              <div className="flex items-center justify-between">
                
                {/* Left Side Controls: Play, Rewinds, Volume */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    title={isPlaying ? "Pause" : "Putar"}
                    className="text-white hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
                  </button>

                  <button
                    onClick={() => skipTime(-10)}
                    title="Mundur 10 Detik"
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Rewind className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => skipTime(10)}
                    title="Maju 10 Detik"
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <FastForward className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1.5 group/volume ml-1.5">
                    <button
                      onClick={toggleMute}
                      title={isMuted ? "Bunyikan" : "Bisukan"}
                      className="text-white hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      {getVolumeIcon()}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-0 overflow-hidden transform scale-x-0 origin-left group-hover/volume:w-16 group-hover/volume:scale-x-100 h-1 rounded bg-white/20 accent-blue-500 cursor-pointer transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Right Side Controls: Speed, Quality Changer, Fullscreen */}
                <div className="flex items-center gap-3">
                  
                  {/* Quality Selector Variant (360p & 480p required) */}
                  <div className="relative">
                    <button
                      id="quality-resolution-btn"
                      onClick={() => {
                        setShowResMenu(!showResMenu);
                        setShowSettings(false);
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white cursor-pointer backdrop-blur-md"
                    >
                      <span>{resolution}</span>
                      <Settings className="h-3.5 w-3.5 text-blue-400" />
                    </button>

                    {/* Resolution floating menu */}
                    <AnimatePresence>
                      {showResMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute right-0 bottom-full mb-2 w-32 bg-slate-900/90 border border-white/10 rounded-2xl shadow-xl overflow-hidden backdrop-blur-xl z-30 p-1"
                        >
                          <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5 mb-1">
                            Resolusi Video
                          </div>
                          {(["360p", "480p", "720p"] as const).map((res) => (
                            <button
                              key={res}
                              onClick={() => changeResolution(res)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors flex items-center justify-between cursor-pointer ${
                                resolution === res
                                  ? "bg-blue-600/30 text-blue-400 font-extrabold"
                                  : "text-slate-300 hover:bg-white/10"
                              }`}
                            >
                              <span>{res === "720p" ? "720p (HD)" : res}</span>
                              {resolution === res && <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Playback rate multiplier speed */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setShowSettings(!showSettings);
                        setShowResMenu(false);
                      }}
                      className="text-slate-400 hover:text-white p-1 transition-colors relative cursor-pointer"
                      title="Kecepatan Video"
                    >
                      <span className="text-[10px] font-bold font-mono text-slate-300 block">
                        {playbackRate}x
                      </span>
                    </button>

                    {/* Speed selection dropdown */}
                    <AnimatePresence>
                      {showSettings && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute right-0 bottom-full mb-2 w-28 bg-slate-900/90 border border-white/10 rounded-2xl shadow-xl overflow-hidden backdrop-blur-xl z-30 p-1"
                        >
                          <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5 mb-1">
                            Kecepatan
                          </div>
                          {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                            <button
                              key={rate}
                              onClick={() => handleSpeedChange(rate)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors flex items-center justify-between cursor-pointer ${
                                playbackRate === rate
                                  ? "bg-blue-600/30 text-blue-400 font-extrabold"
                                  : "text-slate-300 hover:bg-white/10"
                              }`}
                            >
                              <span>{rate === 1 ? "Normal" : `${rate}s`}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Keyboard help tooltip trigger */}
                  <button
                    onClick={() => alert("Shortcut Keyboard:\n🎯 Spasi: Putar / Jeda\n🎯 Arrow Kanan/Kiri: Mundur/Maju 10 Detik\n🎯 Arrow Atas/Bawah: Naikkan/Turunkan Volume\n🎯 Tombol F: Aktifkan Layar Penuh")}
                    className="text-slate-400 hover:text-white p-1 transition-colors cursor-pointer hidden md:block"
                    title="Petunjuk Shortcut"
                  >
                    <HelpCircle className="h-4.5 w-4.5" />
                  </button>

                  {/* Fullscreen controller */}
                  <button
                    onClick={toggleFullscreen}
                    className="text-white hover:text-blue-400 p-1 transition-colors cursor-pointer"
                    title={isFullscreen ? "Minimize" : "Maximize"}
                  >
                    {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                  </button>

                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
