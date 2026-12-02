import React from 'react';
import { X, GraduationCap } from 'lucide-react';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-medium text-white">About mateEngr</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-slate-300 overflow-y-auto">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <h3 className="text-sm font-medium text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-slate-400" />
              What the app does
            </h3>
            <p>
              My app helps students view attendance history, study materials, and holiday
              information. Teacher tools for attendance and notices are not available in this
              version yet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-300 block">
                Attendance
              </span>
              <p className="text-sm text-slate-400">
                Review missed classes and progress toward the 75% attendance requirement.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-300 block">
                Community chat
              </span>
              <p className="text-sm text-slate-400">
                Messages are removed after 24 hours. Daily message and file limits apply.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-300 block">
                Calculations
              </span>
              <p className="text-sm text-slate-400">
                Calculate attendance status, safe absences, grade estimates, and SGPA.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-300 block">
                Teacher tools
              </span>
              <p className="text-sm text-slate-400">
                Teacher controls for attendance and notices are not available yet.
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-400 pt-3 border-t border-slate-800">
            Font: Lora • Theme: white, red, blue, and purple gradient with black surfaces • Version: 1.2
          </p>
        </div>
      </div>
    </div>
  );
};
