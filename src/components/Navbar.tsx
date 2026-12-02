import React from 'react';
import { Menu, MessageSquare, User, ShieldCheck, GraduationCap } from 'lucide-react';
import logoUrl from '../assets/logo.png';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onToggleProfile: () => void;
  isProfileOpen: boolean;
  onToggleDrawer: () => void;
  chatUnreadCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  onTabChange,
  onToggleProfile,
  isProfileOpen,
  onToggleDrawer,
  chatUnreadCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-gradient-to-b from-black/60 via-black/30 to-transparent px-5 py-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onTabChange('courses')}
          className="flex items-center gap-2 rounded-lg"
          aria-label="Go to courses"
        >
          <div className="h-14 w-14 rounded-lg p-1">
            <img
              src={logoUrl}
              alt="mateEngr."
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>
        </button>

        {/* Center status badge (shows role) */}
        <div className="hidden md:flex items-center gap-2 text-sm text-black">
          {user.role === 'teacher' ? (
            <>
              <ShieldCheck className="w-4 h-4 text-black" />
              <span className="font-medium text-black">Faculty</span>
              <span className="text-black/50">|</span>
              <span className="text-black">{user.name}</span>
            </>
          ) : (
            <>
              <GraduationCap className="w-4 h-4 text-black" />
              <span className="font-medium text-black">Student</span>
              <span className="text-black/50">|</span>
              <span className="text-black">{user.rollOrId}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => onTabChange('community')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
              activeTab === 'community'
                ? 'bg-blue-500 text-black border-blue-500'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
            aria-label="Community Chat"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Community chat</span>
            {chatUnreadCount > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-800 px-1.5 py-0.5 text-xs font-medium text-white">
                {chatUnreadCount}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              onClick={onToggleProfile}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors overflow-hidden ${
                isProfileOpen
                  ? 'border-blue-400 bg-slate-800'
                  : 'border-slate-700 hover:border-slate-500 bg-slate-900'
              }`}
              aria-label="User Profile"
              aria-expanded={isProfileOpen}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-slate-300" />
              )}
            </button>
          </div>

          <button
            onClick={onToggleDrawer}
              className="rounded-lg p-2 text-black transition-colors hover:bg-black/10"
            aria-label="Open Navigation Menu"
          >
              <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
