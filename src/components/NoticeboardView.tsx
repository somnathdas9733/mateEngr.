import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  AlertCircle,
  FileText,
  Search,
  ChevronRight,
  Download,
  Plus,
  Building,
  CheckCircle2,
} from 'lucide-react';
import { Notice } from '../types';

interface NoticeboardViewProps {
  notices: Notice[];
  isTeacher?: boolean;
  onPostNoticeClick?: () => void;
}

export const NoticeboardView: React.FC<NoticeboardViewProps> = ({
  notices,
  isTeacher = false,
  onPostNoticeClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeNoticeModal, setActiveNoticeModal] = useState<Notice | null>(null);

  const categories = Array.from(new Set(notices.map((n) => n.category)));

  const filteredNotices = notices.filter((n) => {
    if (selectedCategory !== 'all' && n.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.department.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Noticeboard
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            College notices, examination dates, and events
          </p>
        </div>

        {isTeacher && onPostNoticeClick && (
          <button
            onClick={onPostNoticeClick}
            className="flex min-h-10 items-center gap-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post New Notice</span>
          </button>
        )}
      </div>

      {/* Search and Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search notices"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-blue-500 text-black border-blue-500'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border-slate-800'
            }`}
          >
            All Notices
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-500 text-black border-blue-500'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notice List matching wireframe Image 2 rows: 'notice ,date' */}
      <div className="space-y-3">
        {filteredNotices.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
            <Bell className="w-6 h-6 text-slate-500 mx-auto mb-3" />
            <p className="text-base font-medium text-slate-200">No notices available yet</p>
            <p className="text-sm text-slate-400 mt-1">Notices will appear here when added.</p>
          </div>
        ) : (
          filteredNotices.map((notice) => {
            const isUrgent = notice.priority === 'Urgent';
            const isHigh = notice.priority === 'High';

            return (
              <div
                key={notice.id}
                onClick={() => setActiveNoticeModal(notice)}
                className="group p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
              >
                {/* Notice text & department */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        isUrgent
                          ? 'bg-red-950 text-red-300 border border-red-900'
                          : isHigh
                          ? 'bg-amber-950 text-amber-300 border border-amber-900'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {notice.priority}
                    </span>

                    <span className="text-xs text-slate-400">
                      {notice.category}
                    </span>
                  </div>

                  {/* Main Notice text */}
                  <h2 className="text-base font-medium text-white">
                    {notice.title}
                  </h2>

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Building className="w-4 h-4 text-slate-400" />
                    <span>{notice.department}</span>
                  </div>
                </div>

                {/* Date matching wireframe: 'notice ,date' */}
                <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-semibold">{notice.date}</span>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-500" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notice Detail Reader Modal */}
      {activeNoticeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-slate-300">
                    {activeNoticeModal.category}
                  </span>
                  <span className="text-sm text-slate-400">
                    {activeNoticeModal.date}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-white">
                  {activeNoticeModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveNoticeModal(null)}
                className="text-sm px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Close
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-sm leading-relaxed text-slate-300 overflow-y-auto max-h-60">
              <p>{activeNoticeModal.content}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-400">
              <div className="text-sm">
                Issued by: <span className="font-semibold text-white">{activeNoticeModal.author}</span>
                <span className="block text-sm text-slate-400">
                  {activeNoticeModal.department}
                </span>
              </div>

              {activeNoticeModal.attachmentName && (
                <button
                  onClick={() => alert(`Downloading ${activeNoticeModal.attachmentName}`)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-black font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{activeNoticeModal.attachmentName}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
