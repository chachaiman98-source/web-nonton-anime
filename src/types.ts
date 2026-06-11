/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Episode {
  id: number;
  episodeNumber: number;
  title: string;
  duration: string;
  thumbnail: string;
  videoSources: {
    "360p": string;
    "480p": string;
    "720p": string;
  };
}

export interface Anime {
  id: string;
  title: string;
  synopsis: string;
  rating: number;
  status: "Completed" | "Ongoing";
  type: "TV" | "Movie" | "OVA";
  studio: string;
  genres: string[];
  bannerImage: string;
  coverImage: string;
  releaseDay: "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu" | "Minggu";
  releaseTime: string; // e.g., "19:30"
  totalEpisodes: number;
  views: number;
  year: number;
  episodes: Episode[];
  isFeatured?: boolean;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
  favorites: string[]; // anime ID list
  watchlist: string[]; // anime ID list
}

export interface WatchHistory {
  animeId: string;
  animeTitle: string;
  coverImage: string;
  episodeNumber: number;
  episodeTitle: string;
  episodeId: number;
  watchedAt: number; // timestamp
  progress: number; // in seconds
  duration: number; // total in seconds
}

export interface Comment {
  id: string;
  animeId: string;
  episodeId: number;
  username: string;
  avatar: string;
  content: string;
  timestamp: string;
}
