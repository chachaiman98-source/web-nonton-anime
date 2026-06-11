/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mail, Lock, User, Eye, EyeOff, Film, Sparkles } from "lucide-react";

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: (user: { username: string; email: string; avatar: string }) => void;
  initialMode?: "login" | "signup";
}

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80"
];

export default function AuthModal({ onClose, onAuthSuccess, initialMode = "login" }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Email dan password wajib diisi!");
      return;
    }
    
    if (!isLogin && !username) {
      setError("Username wajib diisi!");
      return;
    }

    if (password.length < 6) {
      setError("Password harus minimal 6 karakter!");
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      try {
        const storedUsersKey = "animestream_users_db";
        const currentUsersRaw = localStorage.getItem(storedUsersKey);
        const usersList: any[] = currentUsersRaw ? JSON.parse(currentUsersRaw) : [];

        if (isLogin) {
          // Login Logic
          const matchedUser = usersList.find(
            (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
          );

          if (!matchedUser) {
            // Also test against sample preinstalled user
            if (email === "demo@stream.com" && password === "123456") {
              const demoUser = {
                username: "OtakuDemo",
                email: "demo@stream.com",
                avatar: PRESET_AVATARS[0]
              };
              localStorage.setItem("animestream_current_user", JSON.stringify(demoUser));
              onAuthSuccess(demoUser);
              onClose();
              return;
            }

            // Test preinstalled admin user
            if (email === "admin@stream.com" && password === "admin123") {
              const adminUser = {
                username: "Super Admin",
                email: "admin@stream.com",
                avatar: PRESET_AVATARS[2],
                role: "admin"
              };
              localStorage.setItem("animestream_current_user", JSON.stringify(adminUser));
              onAuthSuccess(adminUser);
              onClose();
              return;
            }

            setError("Email atau password salah! Gunakan akun demo atau admin yang tertera.");
            setIsLoading(false);
            return;
          }

          localStorage.setItem("animestream_current_user", JSON.stringify(matchedUser));
          onAuthSuccess(matchedUser);
        } else {
          // Signup/Register Logic
          const emailExists = usersList.some((u) => u.email.toLowerCase() === email.toLowerCase());
          if (emailExists || email === "demo@stream.com") {
            setError("Email sudah terdaftar! Silakan beralih ke Masuk.");
            setIsLoading(false);
            return;
          }

          const newUser = {
            id: Date.now().toString(),
            username,
            email,
            password, // Stored safely inside local mockup
            avatar: selectedAvatar,
            favorites: []
          };

          usersList.push(newUser);
          localStorage.setItem(storedUsersKey, JSON.stringify(usersList));
          localStorage.setItem("animestream_current_user", JSON.stringify(newUser));
          onAuthSuccess(newUser);
        }
        
        setIsLoading(false);
        onClose();
      } catch (err) {
        setError("Gagal melakukan autentikasi. Silakan coba kembali.");
        setIsLoading(false);
      }
    }, 850);
  };

  return (
    <div id="auth-modal-lock" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Main Authentication Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", duration: 0.4 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#09090b]/80 backdrop-blur-2xl shadow-2xl"
      >
        {/* Glow Header Accent Banner */}
        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-500" />

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-500/20 text-white border border-blue-400/20">
                <Film className="h-5.5 w-5.5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-black text-white tracking-wide">
                  {isLogin ? "Selamat Datang" : "Daftar Akun Baru"}
                </h3>
                <p className="text-xs text-slate-400 font-light">Stream anime favoritmu sepuasnya</p>
              </div>
            </div>
            <button
              id="close-auth-modal"
              onClick={onClose}
              className="rounded-full bg-white/10 p-2 text-slate-400 hover:bg-white/20 hover:text-white transition-all cursor-pointer border border-white/5"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Quick Notice */}
          {isLogin && (
            <div className="mb-4 rounded-xl bg-blue-500/10 p-3 text-center text-xs text-blue-300 border border-blue-500/20 backdrop-blur-sm space-y-1">
              <p>💡 Akun Demo: <span className="font-bold text-white">demo@stream.com</span> &bull; Sandi: <span className="font-bold text-white">123456</span></p>
              <p className="border-t border-blue-500/10 pt-1 text-[11px] text-sky-300">🔑 Akun Admin: <span className="font-bold text-white">admin@stream.com</span> &bull; Sandi: <span className="font-bold text-white">admin123</span></p>
            </div>
          )}

          {/* Error Message */}
          <AnimatePresence mode="popLayout">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-400"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Avatar Selector (Only for Register/Sign New) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Pilih Avatar Profil</label>
                <div className="flex justify-between items-center gap-2 py-1">
                  {PRESET_AVATARS.map((av, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`relative rounded-full overflow-hidden transition-all duration-250 ${
                        selectedAvatar === av
                          ? "ring-2 ring-blue-500 scale-115 shadow-xl shadow-blue-500/35"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={av}
                        alt={`Preset ${index}`}
                        className="h-10 w-10 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {selectedAvatar === av && (
                        <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center">
                          <Sparkles className="h-3.5 w-3.5 text-white animate-pulse" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Username Input for Sign New */}
            {!isLogin && (
              <div className="space-y-1.5">
                <label htmlFor="username-input" className="text-xs font-bold text-slate-300 block">Username</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="username-input"
                    type="text"
                    required
                    placeholder="Contoh: Zoro21"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-xl bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
                  />
                </div>
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-1.5">
              <label htmlFor="email-input" className="text-xs font-bold text-slate-300 block">Alamat Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email-input"
                  type="email"
                  required
                  placeholder="Contoh: nama@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="password-input" className="text-xs font-bold text-slate-300 block">Katalaluan (Password)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-white/5 py-3 pl-10 pr-12 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all border border-white/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Action Button */}
            <button
              id="submit-auth-btn"
              type="submit"
              disabled={isLoading}
              className="mt-6 w-full flex items-center justify-center py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-bold text-white tracking-wide shadow-lg shadow-blue-500/10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-black transition-all disabled:opacity-50 cursor-pointer border border-blue-400/20"
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : isLogin ? (
                "Masuk Sekarang"
              ) : (
                "Daftar Akun Baru"
              )}
            </button>
          </form>

          {/* Toggle Register / Sign In links */}
          <div className="mt-6 text-center text-xs text-slate-400 font-light">
            {isLogin ? (
              <p>
                Belum mempunyai akun?{" "}
                <button
                  id="toggle-to-signup"
                  type="button"
                  onClick={() => {
                    setError("");
                    setIsLogin(false);
                  }}
                  className="text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  Daftar Sekarang (Sign New)
                </button>
              </p>
            ) : (
              <p>
                Sudah memiliki akun?{" "}
                <button
                  id="toggle-to-signin"
                  type="button"
                  onClick={() => {
                    setError("");
                    setIsLogin(true);
                  }}
                  className="text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  Silakan Masuk
                </button>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
