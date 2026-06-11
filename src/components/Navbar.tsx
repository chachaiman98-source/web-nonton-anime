/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Search, Film, LogIn, LogOut, Heart, Calendar, Home, User, X, Library } from "lucide-react";
import { User as UserType } from "../types";

export const isAdminUser = (user: UserType | null) => {
  if (!user || !user.email) return false;
  const emailLower = user.email.toLowerCase();
  return emailLower === "admin@stream.com" || emailLower === "chachaiman98@gmail.com" || emailLower.startsWith("admin");
};

interface NavbarProps {
  activeTab: "home" | "schedule" | "favorites" | "admin";
  setActiveTab: (tab: "home" | "schedule" | "favorites" | "admin") => void;
  currentUser: UserType | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onOpenAuth,
  searchTerm,
  setSearchTerm
}: NavbarProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      setScrolled(scrollPos > 15);
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    // Also attach to document to ensure accuracy in iframes
    document.addEventListener("scroll", handleScroll, { passive: true });
    
    // Check initially
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleTabClick = (tab: "home" | "schedule" | "favorites" | "admin") => {
    setActiveTab(tab);
    setMobileSearchOpen(false);
  };

  return (
    <>
      {/* Tops Header Navigation Rail */}
      <header
        id="main-navigation-header"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out ${
          scrolled
            ? "border-b border-white/[0.08] bg-black/45 shadow-[0_12px_40px_rgba(0,0,0,0.6),inset_0_-1px_0_0_rgba(255,255,255,0.03)]"
            : "border-b border-white/[0.03] bg-black/20 shadow-none"
        }`}
        style={{
          backdropFilter: "blur(24px) saturate(200%)",
          WebkitBackdropFilter: "blur(24px) saturate(200%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`flex items-center justify-between gap-4 transition-all duration-500 ease-out ${scrolled ? "h-14" : "h-18"}`}>
            
            {/* Left part: Brand logo & Tabs navigation desktop */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => handleTabClick("home")}
                className="flex items-center gap-2 text-white hover:opacity-90 font-display transition-opacity"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 border border-white/10">
                  <Film className="h-5 w-5" />
                </div>
                <span className="text-xl font-black tracking-tighter text-blue-400">
                  ANI<span className="text-white">STREAM</span>
                </span>
              </button>

              {/* Desktop links */}
              <nav className="hidden md:flex gap-1.5 font-sans">
                {(
                  [
                    { id: "home", label: "Beranda", icon: Home },
                    { id: "schedule", label: "Jadwal Rilis", icon: Calendar },
                    { id: "favorites", label: "Favoritku", icon: Heart },
                    { id: "admin", label: "Admin Panel", icon: Library }
                  ] as const
                )
                .filter((tab) => tab.id !== "admin" || isAdminUser(currentUser))
                .map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabClick(tab.id)}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
                        isActive
                          ? "bg-blue-600 text-white border border-blue-500/30 shadow-lg shadow-blue-500/20"
                          : tab.id === "admin"
                          ? "bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/25"
                          : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right part: Search bar & User Account widget */}
            <div className="flex items-center gap-3">
              
              {/* Dynamic Instant Desktop search */}
              <div className="relative hidden sm:block max-w-[200px] md:max-w-[260px] cursor-text">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari anime / genre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-full bg-white/5 border border-white/10 py-1.5 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all focus:bg-white/10 backdrop-blur-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Mobile search toggle button */}
              <button
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="block sm:hidden p-2 rounded-full bg-white/5 text-slate-400 hover:text-white border border-white/10"
              >
                <Search className="h-4.5 w-4.5" />
              </button>

              {/* User profiling */}
              {currentUser ? (
                <div className="relative">
                  <button
                    id="profile-dropdown-trigger"
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 p-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors backdrop-blur-sm"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.username}
                      className="h-8 w-8 rounded-full object-cover border border-white/20"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-xs font-semibold text-slate-200 pr-2 hidden md:block max-w-[100px] truncate">
                      {currentUser.username}
                    </span>
                  </button>

                  {/* Profile selector dropdown block */}
                  {showProfileMenu && (
                    <div
                      id="profile-menu-dropdown"
                      className="absolute right-0 mt-2.5 w-48 origin-top-right rounded-2xl bg-slate-900/90 border border-white/10 py-1 shadow-2xl backdrop-blur-xl z-50 p-1"
                    >
                      <div className="px-3 py-2 border-b border-white/5 mb-1">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Mendaftar sebagai</p>
                        <p className="text-xs font-bold text-white truncate">{currentUser.username}</p>
                        <p className="text-[10px] text-blue-400 truncate mt-0.5">{currentUser.email}</p>
                      </div>

                      <button
                        onClick={() => {
                          handleTabClick("favorites");
                          setShowProfileMenu(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white mb-1"
                      >
                        <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                        <span>Favoritku ({currentUser.favorites?.length || 0})</span>
                      </button>

                      {isAdminUser(currentUser) && (
                        <button
                          onClick={() => {
                            handleTabClick("admin");
                            setShowProfileMenu(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-blue-400 hover:bg-blue-500/15 hover:text-white mb-1"
                        >
                          <Library className="h-4 w-4 text-blue-400" />
                          <span>Admin Panel</span>
                        </button>
                      )}

                      <button
                        id="logout-btn"
                        onClick={() => {
                          onLogout();
                          setShowProfileMenu(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out (Keluar)</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  id="auth-modal-trigger"
                  onClick={onOpenAuth}
                  className="flex items-center gap-1.5 px-5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer border border-blue-400/20 active:scale-95"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Daftar / Masuk</span>
                </button>
              )}

            </div>

          </div>
        </div>
      </header>

      {/* Slide down mobile search bar */}
      {mobileSearchOpen && (
        <div
          className="p-3 bg-[#09090b]/75 border-b border-white/[0.06] flex sm:hidden items-center gap-2 transition-all duration-300"
          style={{
            backdropFilter: "saturate(190%) blur(24px)",
            WebkitBackdropFilter: "saturate(190%) blur(24px)",
          }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul anime or genre..."
              ref={(input) => input && input.focus()}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full bg-white/5 border border-white/10 py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 backdrop-blur-sm"
            />
          </div>
          <button
            onClick={() => {
              setSearchTerm("");
              setMobileSearchOpen(false);
            }}
            className="text-xs font-bold text-slate-400 hover:text-white px-2 py-1"
          >
            Batal
          </button>
        </div>
      )}

      {/* Mobile Sticky Bottom navigation rail (highly visual on smartphones as a floating glass pill!) */}
      <div
        id="mobile-bottom-tabs-rail"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-[420px] z-40 bg-[#09090b]/55 border border-white/[0.07] py-2 md:hidden px-4 flex justify-between items-center text-center rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.65),inset_0_-1px_0_0_rgba(255,255,255,0.03)]"
        style={{
          backdropFilter: "saturate(190%) blur(24px)",
          WebkitBackdropFilter: "saturate(190%) blur(24px)",
        }}
      >
        {[
          { id: "home", label: "Beranda", icon: Home },
          { id: "schedule", label: "Jadwal", icon: Calendar },
          { id: "favorites", label: "Favorit", icon: Heart },
          { id: "admin", label: "Admin", icon: Library }
        ]
        .filter((tab) => tab.id !== "admin" || isAdminUser(currentUser))
        .map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id as any)}
              className={`relative flex flex-col items-center flex-1 py-1 text-[11px] font-bold transition-all duration-300 ${
                isActive ? "text-blue-400 scale-105" : "text-slate-400 hover:text-white"
              }`}
            >
              <TabIcon className={`h-4.5 w-4.5 mb-0.5 transition-transform duration-300 ${isActive ? "stroke-[2.5] scale-110" : ""}`} />
              <span className="text-[10px] tracking-wide">{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-blue-500 shadow-md shadow-blue-400/50 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
