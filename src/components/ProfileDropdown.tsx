import React, { useState } from 'react';
import { Building2, Hash, UserCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onLogout: () => Promise<void>;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
}) => {
  const [logoutError, setLogoutError] = useState('');
  if (!isOpen) return null;

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await onLogout();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
      />

      {/* Profile card */}
      <div
        className="absolute right-4 sm:right-6 top-16 z-50 w-72 sm:w-80 rounded-2xl bg-slate-900 border border-slate-700 p-4 text-slate-100"
        role="dialog"
        aria-label="User Profile Details"
      >
        {/* Header label */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <span className="text-sm font-medium text-white">Profile details</span>
          <span className="text-xs text-slate-400">
            {user.role}
          </span>
        </div>

        {/* User Details fields matching the sketch */}
        <div className="space-y-3">
          {/* Name */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">Name</span>
            <div className="mt-1 text-sm font-medium text-slate-100 flex items-center gap-2">
              <UserCircle2 className="w-4 h-4 text-slate-400" />
              {user.name}
            </div>
          </div>

          {/* Roll / Faculty ID */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">
              {user.role === 'teacher' ? 'Faculty ID' : 'Roll No.'}
            </span>
            <div className="mt-1 text-sm font-medium tabular-nums text-slate-100 flex items-center gap-2">
              <Hash className="w-4 h-4 text-slate-400" />
              {user.rollOrId}
            </div>
          </div>

          {/* Branch / Department */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">
              {user.role === 'teacher' ? 'Department' : 'Branch & Semester'}
            </span>
            <div className="mt-1 text-sm text-slate-200 flex items-start gap-2">
              <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p>{user.branchOrDept}</p>
                {user.semester && (
                  <p className="text-xs text-slate-400 mt-1">
                    {user.semester}
                  </p>
                )}
              </div>
            </div>
            {logoutError && (
              <p role="alert" className="mt-3 text-xs text-rose-400">
                {logoutError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="mt-4 min-h-10 w-full rounded-lg border border-white bg-black px-3 py-2 text-sm font-medium text-white transition-colors hover:border-black hover:bg-white hover:text-black"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
