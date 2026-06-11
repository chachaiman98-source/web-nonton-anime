import React, { useState } from "react";
import { Plus, Edit3, Trash2, Video, ArrowLeft, Image, Check, Film, Library, Play, ThumbsUp, Save, Sparkles, AlertCircle, Star } from "lucide-react";
import { Anime, Episode } from "../types";

interface AdminDashboardProps {
  animeList: Anime[];
  onUpdateAnimeList: (newList: Anime[]) => void;
  onBackToHome: () => void;
}

// Preset assets for easy 1-click adding
const PRESET_COVERS = [
  "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80"
];

const PRESET_BANNERS = [
  "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80"
];

const PRESET_VIDEOS = {
  "360p": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "480p": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "720p": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
};

const AVAILABLE_GENRES = ["Action", "Fantasy", "Adventure", "Overpowered", "Shounen", "Drama", "Dark Fantasy", "Supernatural", "Historical", "Isekai", "Psychological", "Comedy", "Slice of Life", "Romance", "Sci-Fi", "Mystery"];

export default function AdminDashboard({
  animeList,
  onUpdateAnimeList,
  onBackToHome
}: AdminDashboardProps) {
  const [viewState, setViewState] = useState<"list" | "form" | "episodes">("list");
  
  // Active edit items
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null);
  const [episodeAnime, setEpisodeAnime] = useState<Anime | null>(null);
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);

  // Success note timer
  const [successMsg, setSuccessMsg] = useState("");

  // Anime Form fields state
  const [animeId, setAnimeId] = useState("");
  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [rating, setRating] = useState(8.5);
  const [status, setStatus] = useState<"Ongoing" | "Completed">("Ongoing");
  const [type, setType] = useState<"TV" | "Movie" | "OVA">("TV");
  const [studio, setStudio] = useState("");
  const [year, setYear] = useState(2026);
  const [releaseDay, setReleaseDay] = useState<Anime["releaseDay"]>("Sabtu");
  const [releaseTime, setReleaseTime] = useState("20:00");
  const [totalEpisodes, setTotalEpisodes] = useState(12);
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0]);
  const [bannerImage, setBannerImage] = useState(PRESET_BANNERS[0]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  // Episode Form fields state
  const [epNumber, setEpNumber] = useState(1);
  const [epTitle, setEpTitle] = useState("");
  const [epDuration, setEpDuration] = useState("24:00");
  const [epThumbnail, setEpThumbnail] = useState(PRESET_COVERS[1]);
  const [epVideo360, setEpVideo360] = useState(PRESET_VIDEOS["360p"]);
  const [epVideo480, setEpVideo480] = useState(PRESET_VIDEOS["480p"]);
  const [epVideo720, setEpVideo720] = useState(PRESET_VIDEOS["720p"]);
  const [epIsEditing, setEpIsEditing] = useState(false);

  const triggerNotification = (text: string) => {
    setSuccessMsg(text);
    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  };

  const handleOpenAddForm = () => {
    setEditingAnime(null);
    setAnimeId("");
    setTitle("");
    setSynopsis("");
    setRating(8.5);
    setStatus("Ongoing");
    setType("TV");
    setStudio("");
    setYear(2026);
    setReleaseDay("Sabtu");
    setReleaseTime("22:00");
    setTotalEpisodes(12);
    setCoverImage(PRESET_COVERS[0]);
    setBannerImage(PRESET_BANNERS[0]);
    setSelectedGenres([]);
    setViewState("form");
  };

  const handleOpenEditForm = (anime: Anime) => {
    setEditingAnime(anime);
    setAnimeId(anime.id);
    setTitle(anime.title);
    setSynopsis(anime.synopsis);
    setRating(anime.rating);
    setStatus(anime.status);
    setType(anime.type);
    setStudio(anime.studio);
    setYear(anime.year);
    setReleaseDay(anime.releaseDay);
    setReleaseTime(anime.releaseTime);
    setTotalEpisodes(anime.totalEpisodes);
    setCoverImage(anime.coverImage);
    setBannerImage(anime.bannerImage);
    setSelectedGenres(anime.genres);
    setViewState("form");
  };

  const handleToggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleSaveAnime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !studio.trim() || !synopsis.trim()) {
      alert("Harap lengkapi judul, studio, dan sinopsis anime!");
      return;
    }

    const generatedId = animeId.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    if (!editingAnime && animeList.some((a) => a.id === generatedId)) {
      alert("ID Anime sudah digunakan. Harap gunakan judul yang unik atau rubah ID.");
      return;
    }

    const animeObj: Anime = {
      id: generatedId,
      title: title.trim(),
      synopsis: synopsis.trim(),
      rating: Number(rating),
      status,
      type,
      studio: studio.trim(),
      genres: selectedGenres.length > 0 ? selectedGenres : ["Action"],
      coverImage: coverImage.trim() || PRESET_COVERS[0],
      bannerImage: bannerImage.trim() || PRESET_BANNERS[0],
      releaseDay,
      releaseTime: releaseTime.trim() || "20:00",
      totalEpisodes: Number(totalEpisodes) || 12,
      views: editingAnime ? editingAnime.views : 0,
      year: Number(year) || 2026,
      episodes: editingAnime ? editingAnime.episodes : [],
      isFeatured: editingAnime ? editingAnime.isFeatured : false
    };

    let updatedList: Anime[];
    if (editingAnime) {
      updatedList = animeList.map((a) => (a.id === editingAnime.id ? animeObj : a));
      triggerNotification(`Anime "${title}" berhasil diperbarui!`);
    } else {
      updatedList = [animeObj, ...animeList];
      triggerNotification(`Anime "${title}" berhasil ditambahkan ke katalog!`);
    }

    onUpdateAnimeList(updatedList);
    setViewState("list");
  };

  const handleDeleteAnime = (id: string, animeTitle: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus anime "${animeTitle}" beserta semua episodenya?`)) {
      const updatedList = animeList.filter((a) => a.id !== id);
      onUpdateAnimeList(updatedList);
      triggerNotification(`Anime "${animeTitle}" berhasil dihapus.`);
    }
  };

  // EPISODE MANAGEMENT ENGINE
  const handleOpenEpisodes = (anime: Anime) => {
    setEpisodeAnime(anime);
    resetEpisodeForm(anime);
    setViewState("episodes");
  };

  const resetEpisodeForm = (anime: Anime, nextEpNum?: number) => {
    const nextNum = nextEpNum !== undefined ? nextEpNum : anime.episodes.length + 1;
    setEditingEpisode(null);
    setEpNumber(nextNum);
    setEpTitle(`Episode ${nextNum}`);
    setEpDuration("24:15");
    setEpThumbnail(anime.coverImage);
    setEpVideo360(PRESET_VIDEOS["360p"]);
    setEpVideo480(PRESET_VIDEOS["480p"]);
    setEpVideo720(PRESET_VIDEOS["720p"]);
    setEpIsEditing(false);
  };

  const handleEditEpisode = (episode: Episode) => {
    setEditingEpisode(episode);
    setEpNumber(episode.episodeNumber);
    setEpTitle(episode.title);
    setEpDuration(episode.duration);
    setEpThumbnail(episode.thumbnail);
    setEpVideo360(episode.videoSources["360p"] || "");
    setEpVideo480(episode.videoSources["480p"] || "");
    setEpVideo720(episode.videoSources["720p"] || "");
    setEpIsEditing(true);
  };

  const handleSaveEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!episodeAnime) return;

    if (!epTitle.trim()) {
      alert("Harap isi judul episode!");
      return;
    }

    const newEpisode: Episode = {
      id: editingEpisode ? editingEpisode.id : Date.now(),
      episodeNumber: Number(epNumber) || 1,
      title: epTitle.trim(),
      duration: epDuration.trim() || "24:00",
      thumbnail: epThumbnail.trim() || episodeAnime.coverImage,
      videoSources: {
        "360p": epVideo360.trim() || PRESET_VIDEOS["360p"],
        "480p": epVideo480.trim() || PRESET_VIDEOS["480p"],
        "720p": epVideo720.trim() || PRESET_VIDEOS["720p"]
      }
    };

    let updatedEpisodes: Episode[];
    if (epIsEditing && editingEpisode) {
      updatedEpisodes = episodeAnime.episodes.map((ep) =>
        ep.id === editingEpisode.id ? newEpisode : ep
      );
    } else {
      // Check duplicate ep number
      if (episodeAnime.episodes.some((e) => e.episodeNumber === newEpisode.episodeNumber)) {
        if (!confirm(`Episode ${newEpisode.episodeNumber} sudah ada. Ingin tetap menambahkannya?`)) {
          return;
        }
      }
      updatedEpisodes = [...episodeAnime.episodes, newEpisode];
    }

    // Sort episodes by Number
    updatedEpisodes.sort((a, b) => a.episodeNumber - b.episodeNumber);

    const updatedAnime: Anime = {
      ...episodeAnime,
      episodes: updatedEpisodes
    };

    const updatedList = animeList.map((a) => (a.id === episodeAnime.id ? updatedAnime : a));
    onUpdateAnimeList(updatedList);
    setEpisodeAnime(updatedAnime);
    
    triggerNotification(epIsEditing ? `Episode ${epNumber} diperbarui!` : `Episode ${epNumber} ditambahkan!`);
    resetEpisodeForm(updatedAnime, updatedEpisodes.length + 1);
  };

  const handleDeleteEpisode = (episodeId: number, epNum: number) => {
    if (!episodeAnime) return;
    if (confirm(`Hapus Episode ${epNum}?`)) {
      const updatedEpisodes = episodeAnime.episodes.filter((ep) => ep.id !== episodeId);
      const updatedAnime: Anime = {
        ...episodeAnime,
        episodes: updatedEpisodes
      };
      const updatedList = animeList.map((a) => (a.id === episodeAnime.id ? updatedAnime : a));
      onUpdateAnimeList(updatedList);
      setEpisodeAnime(updatedAnime);
      triggerNotification(`Episode ${epNum} berhasil dihapus.`);
      resetEpisodeForm(updatedAnime);
    }
  };

  return (
    <div id="admin-viewport-wrapper" className="space-y-6">
      
      {/* 1. Dashboard Heading row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-black text-white flex items-center gap-2">
            <Library className="h-7 w-7 text-blue-500" />
            Dashboard Admin
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Kelola data anime ongoing, ganti cover/banner, kustomisasi judul, dan tambah episode streaming baru
          </p>
        </div>

        <div className="flex items-center gap-2">
          {viewState !== "list" && (
            <button
              onClick={() => setViewState("list")}
              className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold rounded-xl border border-white/10 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4.5 w-4.5 text-blue-400" />
              Kembali Ke Daftar
            </button>
          )}
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-300 text-xs font-bold rounded-xl border border-blue-500/35 transition-all cursor-pointer"
          >
            Tutup Admin Panel
          </button>
        </div>
      </div>

      {/* Dynamic inline status notification */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 font-bold flex items-center gap-2 animate-bounce">
          <Sparkles className="h-4.5 w-4.5 text-amber-400 fill-current animate-pulse" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ==================== VIEW 1: KATALOG LIST ==================== */}
      {viewState === "list" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
            <span className="text-xs md:text-sm text-slate-300 font-bold">
              Total Katalog: <span className="text-blue-400 font-black">{animeList.length}</span> Judul Anime
            </span>
            <button
              onClick={handleOpenAddForm}
              className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/25 border border-blue-400/20 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah Anime Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {animeList.map((anime) => (
              <div
                key={anime.id}
                className="flex gap-4 p-3.5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/8 transition-all backdrop-blur-md relative group shadow-lg"
              >
                {/* Thumbnail image */}
                <div className="relative w-20 h-28 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
                  <img
                    src={anime.coverImage}
                    alt={anime.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-1 left-1 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-bold text-amber-400 flex items-center gap-0.5">
                    <Star className="h-2.5 w-2.5 fill-current" />
                    {anime.rating}
                  </div>
                </div>

                {/* Details layout */}
                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[9px]">
                      <span className="bg-blue-500/20 px-2 py-0.5 rounded-full text-blue-300 font-bold border border-blue-500/10 uppercase">
                        {anime.status}
                      </span>
                      <span className="text-slate-400">&bull;</span>
                      <span className="text-slate-400 font-semibold">{anime.studio}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-white truncate pr-1">
                      {anime.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                      {anime.synopsis}
                    </p>
                    <p className="text-[10px] text-blue-300 font-bold pt-0.5">
                      Jumlah: {anime.episodes?.length || 0} / {anime.totalEpisodes} Episode aktif
                    </p>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 mt-1">
                    <button
                      onClick={() => handleOpenEpisodes(anime)}
                      className="flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      <Video className="h-3 w-3" />
                      Kelola Episode ({anime.episodes?.length || 0})
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditForm(anime)}
                        title="Edit Info Anime"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAnime(anime.id, anime.title)}
                        title="Hapus Anime"
                        className="p-1.5 rounded-lg bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 transition-all cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== VIEW 2: FORM TAMBAH/EDIT ANIME ==================== */}
      {viewState === "form" && (
        <form onSubmit={handleSaveAnime} className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-2xl">
          <div className="border-b border-white/5 pb-3">
            <h3 className="font-display text-lg font-black text-white flex items-center gap-2">
              <Film className="h-5 w-5 text-blue-400" />
              {editingAnime ? `Edit Info: ${editingAnime.title}` : "Tambah Judul Anime Baru"}
            </h3>
            <p className="text-xs text-slate-400 font-light mt-0.5">Lengkapi isian meta-data di bawah ini secara rapi.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Title input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Judul Anime</label>
              <input
                type="text"
                placeholder="Contoh: Chainsaw Man: Reze Arc"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>

            {/* Custom ID input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                ID Kunci Unik (Opsional - otomatis generate jika kosong)
              </label>
              <input
                type="text"
                placeholder="Contoh: chainsaw-man (hanya huruf kecil & strip)"
                value={animeId}
                onChange={(e) => setAnimeId(e.target.value)}
                disabled={!!editingAnime}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10 disabled:opacity-40"
              />
            </div>

            {/* Studio input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Nama Studio Animasi</label>
              <input
                type="text"
                placeholder="Contoh: MAPPA, ufotable, Wit Studio"
                value={studio}
                onChange={(e) => setStudio(e.target.value)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>

            {/* Rating input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Rating Awal (0.0 - 10.0)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={rating}
                onChange={(e) => setRating(parseFloat(e.target.value) || 8.0)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>

            {/* Year Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Tahun Penayangan</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || 2026)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>

            {/* Maximum Target Episodes Limit */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Total Rilis Episode Target</label>
              <input
                type="number"
                value={totalEpisodes}
                onChange={(e) => setTotalEpisodes(parseInt(e.target.value) || 12)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>

            {/* Status Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Status Tayang</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full rounded-xl bg-[#141417]/95 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-white/10"
              >
                <option value="Ongoing">Ongoing (Sedang Berjalan)</option>
                <option value="Completed">Completed (Tamat)</option>
              </select>
            </div>

            {/* Type Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Tipe Penayangan</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full rounded-xl bg-[#141417]/95 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-white/10"
              >
                <option value="TV">TV (Serial Mingguan)</option>
                <option value="Movie">Movie (Layar Lebar)</option>
                <option value="OVA">OVA (Spesial)</option>
              </select>
            </div>

            {/* Release Day */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Hari Rilis Terjadwal</label>
              <select
                value={releaseDay}
                onChange={(e) => setReleaseDay(e.target.value as any)}
                className="w-full rounded-xl bg-[#141417]/95 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-white/10"
              >
                <option value="Senin">Senin</option>
                <option value="Selasa">Selasa</option>
                <option value="Rabu">Rabu</option>
                <option value="Kamis">Kamis</option>
                <option value="Jumat">Jumat</option>
                <option value="Sabtu">Sabtu</option>
                <option value="Minggu">Minggu</option>
              </select>
            </div>

            {/* Release Time */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Jam Tayang (WIB)</label>
              <input
                type="text"
                placeholder="Contoh: 19:30, 22:00"
                value={releaseTime}
                onChange={(e) => setReleaseTime(e.target.value)}
                className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
              />
            </div>
          </div>

          {/* Synopsis text field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">Sinopsis Cerita Ringkas</label>
            <textarea
              rows={3}
              placeholder="Jelaskan sinopsis adaptasi cerita, peran protagonis dan lore plot dunia animenya secara narasi dramatis."
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              className="w-full rounded-xl bg-white/5 py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10 font-light"
            />
          </div>

          {/* Cover & Banner design URLs */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 block flex items-center gap-1">
              <Image className="h-4 w-4 text-blue-400" />
              Gambar Visual Poster & Banner
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-[11px] text-slate-400 block font-semibold">Tautan Cover Poster Cover (3:4 ratio)</span>
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                />
                <div className="flex gap-1.5 py-1 flex-wrap">
                  <span className="text-[9px] text-slate-500 self-center">Preset:</span>
                  {PRESET_COVERS.map((cov, i) => (
                    <button
                      key={cov}
                      type="button"
                      onClick={() => setCoverImage(cov)}
                      className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                        coverImage === cov ? "bg-blue-600 text-white border-blue-500" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      Poster {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] text-slate-400 block font-semibold">Tautan Banner Lebar (16:9 ratio)</span>
                <input
                  type="text"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                />
                <div className="flex gap-1.5 py-1 flex-wrap">
                  <span className="text-[9px] text-slate-500 self-center">Preset:</span>
                  {PRESET_BANNERS.map((ban, i) => (
                    <button
                      key={ban}
                      type="button"
                      onClick={() => setBannerImage(ban)}
                      className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                        bannerImage === ban ? "bg-blue-600 text-white border-blue-500" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      Banner {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Genres selections checkboxes */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300 block">Pilih Genre / Kategori</span>
            <div className="flex flex-wrap gap-2.5">
              {AVAILABLE_GENRES.map((g) => {
                const isChecked = selectedGenres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleToggleGenre(g)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border cursor-pointer ${
                      isChecked
                        ? "bg-blue-600 border-blue-400/20 text-white shadow shadow-blue-500/20"
                        : "bg-white/5 border-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form action buttons */}
          <div className="pt-4 border-t border-white/5 flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setViewState("list")}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/15 border border-blue-400/20 transition-all cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Simpan Anime
            </button>
          </div>
        </form>
      )}

      {/* ==================== VIEW 3: KELOLA EPISODE ==================== */}
      {viewState === "episodes" && episodeAnime && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* Left partition columns: Add/Edit episode form */}
          <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-xl space-y-4 h-fit shadow-2xl">
            <div className="border-b border-white/5 pb-2">
              <h4 className="font-display font-black text-white text-base flex items-center gap-2">
                <Video className="h-5 w-5 text-blue-400" />
                {epIsEditing ? `Edit Episode ${epNumber}` : "Tambah Episode Baru"}
              </h4>
              <p className="text-[11px] text-slate-400">
                Menambahkan stream video untuk <span className="text-blue-300 font-bold">{episodeAnime.title}</span>
              </p>
            </div>

            <form onSubmit={handleSaveEpisode} className="space-y-4">
              {/* Ep number & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">Nomor Ep</label>
                  <input
                    type="number"
                    min="1"
                    value={epNumber}
                    onChange={(e) => setEpNumber(parseInt(e.target.value) || 1)}
                    className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">Durasi (m:s)</label>
                  <input
                    type="text"
                    placeholder="Contoh: 23:40"
                    value={epDuration}
                    onChange={(e) => setEpDuration(e.target.value)}
                    className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                  />
                </div>
              </div>

              {/* Title ep */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Judul Sub-Episode</label>
                <input
                  type="text"
                  placeholder="Contoh: Awal Persekutuan Rahasia"
                  value={epTitle}
                  onChange={(e) => setEpTitle(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                />
              </div>

              {/* Thumbnail image */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Gambar Thumbnail Desain (URL)</label>
                <input
                  type="text"
                  value={epThumbnail}
                  onChange={(e) => setEpThumbnail(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-2 px-3 text-xs text-white border border-white/10"
                />
                <button
                  type="button"
                  onClick={() => setEpThumbnail(episodeAnime.bannerImage)}
                  className="text-[10px] text-blue-400 hover:underline font-bold"
                >
                  Gunakan banner utama sebagai thumbnail
                </button>
              </div>

              {/* Resolution inputs streams */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <span className="text-[11px] font-bold text-slate-300 block">Alamat Stream File Video (.mp4)</span>
                
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block font-semibold">Resolusi Rendah - 360p (Stream URL)</label>
                    <input
                      type="text"
                      value={epVideo360}
                      onChange={(e) => setEpVideo360(e.target.value)}
                      className="w-full rounded-xl bg-white/5 py-1.5 px-3 text-xs text-slate-300 border border-white/10"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block font-semibold">Resolusi Sedang - 480p (Stream URL)</label>
                    <input
                      type="text"
                      value={epVideo480}
                      onChange={(e) => setEpVideo480(e.target.value)}
                      className="w-full rounded-xl bg-white/5 py-1.5 px-3 text-xs text-slate-300 border border-white/10"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block font-semibold">Resolusi HD - 720p (Stream URL/Rekomendasi)</label>
                    <input
                      type="text"
                      value={epVideo720}
                      onChange={(e) => setEpVideo720(e.target.value)}
                      className="w-full rounded-xl bg-white/5 py-1.5 px-3 text-xs text-slate-300 border border-white/10"
                    />
                  </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 px-2.5 py-2 rounded-xl text-[10px] text-slate-300 flex gap-1.5 items-start">
                  <AlertCircle className="h-4 w-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>
                    Secara default, preset video sampel MP4 di atas aktif dan aman diputar langsung di pemutar web.
                  </span>
                </div>
              </div>

              {/* Actions submit */}
              <div className="flex gap-2 justify-end pt-2">
                {epIsEditing && (
                  <button
                    type="button"
                    onClick={() => resetEpisodeForm(episodeAnime)}
                    className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Batal Edit
                  </button>
                )}
                <button
                  type="submit"
                  className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold border border-blue-400/20 cursor-pointer"
                >
                  {epIsEditing ? "Simpan Perubahan Ep" : "Tambah Episode"}
                </button>
              </div>
            </form>
          </div>

          {/* Right partition: Daftar Episode target */}
          <div className="lg:col-span-3 bg-[#09090b]/40 border border-white/10 rounded-3xl p-5 backdrop-blur-xl space-y-4 shadow-xl">
            <div className="border-b border-white/5 pb-2">
              <h4 className="font-display font-black text-white text-base">
                Daftar Episode Tersedia ({episodeAnime.episodes.length})
              </h4>
              <p className="text-xs text-slate-400 font-light mt-0.5">Urutan video yang akan ditayangkan langsung ke pemirsa.</p>
            </div>

            {episodeAnime.episodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
                <Play className="h-10 w-10 text-slate-600 mb-3" />
                <p className="text-sm font-bold text-slate-300">Belum Ada Episode</p>
                <p className="text-[11px] max-w-xs mt-1 text-slate-400 font-light">
                  Gunakan form sebelah kiri untuk menyuntikkan video episode pertama ke serial anime ini.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {episodeAnime.episodes.map((ep) => (
                  <div
                    key={ep.id}
                    className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 hover:bg-white/10 transition-colors"
                  >
                    {/* Thumbnail view */}
                    <div className="relative w-16 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                      <img
                        src={ep.thumbnail}
                        alt={ep.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-blue-400">EPISODE {ep.episodeNumber}</span>
                        <span className="text-slate-600 text-xs">&bull;</span>
                        <span className="text-[10px] text-slate-400 font-bold font-mono">{ep.duration}</span>
                      </div>
                      <p className="text-xs font-bold text-white truncate">{ep.title}</p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => handleEditEpisode(ep)}
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-blue-600 hover:text-white text-slate-300 transition-all cursor-pointer"
                        title="Ubah Episode"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteEpisode(ep.id, ep.episodeNumber)}
                        className="p-1.5 rounded-lg bg-rose-600/15 hover:bg-rose-600 hover:text-white text-rose-400 transition-all cursor-pointer"
                        title="Hapus Episode"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
