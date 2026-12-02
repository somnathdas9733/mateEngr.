import React from 'react';
import {
  BookOpen,
  Clock,
  CalendarCheck,
  FileText,
  Calendar,
  Bell,
} from 'lucide-react';

export type DashboardTab =
  | 'courses'
  | 'timetable'
  | 'attendance'
  | 'materials'
  | 'calendars'
  | 'noticeboard'
  | 'community';

interface TabBarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  noticeCount?: number;
  missedAttendanceCount?: number;
}

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onTabChange,
  noticeCount = 0,
  missedAttendanceCount = 0,
}) => {
  const tabs = [
    {
      id: 'courses' as DashboardTab,
      label: 'My courses',
      icon: BookOpen,
      desc: 'Syllabus & marks',
    },
    {
      id: 'timetable' as DashboardTab,
      label: 'Timetable',
      icon: Clock,
      desc: 'Rooms & schedule',
    },
    {
      id: 'attendance' as DashboardTab,
      label: 'Attendance',
      icon: CalendarCheck,
      desc: 'Missed class heatmap',
      badge: missedAttendanceCount > 0 ? `${missedAttendanceCount} missed` : undefined,
      badgeColor: 'bg-rose-950 text-rose-300 border-rose-900',
    },
    {
      id: 'materials' as DashboardTab,
      label: 'Materials',
      icon: FileText,
      desc: 'Notes & PDFs',
    },
    {
      id: 'calendars' as DashboardTab,
      label: 'Calendar',
      icon: Calendar,
      desc: 'Holidays & events',
    },
    {
      id: 'noticeboard' as DashboardTab,
      label: 'Notices',
      icon: Bell,
      desc: 'College circulars',
      badge: noticeCount > 0 ? `${noticeCount}` : undefined,
      badgeColor: 'bg-slate-800 text-slate-300 border-slate-700',
    },
  ];

  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-none">
      <nav
        className="flex items-center gap-1 min-w-max p-1 bg-slate-900 rounded-xl border border-slate-800"
        aria-label="Dashboard views"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex min-h-9 items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none border ${
                isActive
                  ? 'bg-blue-500 text-black border-blue-500'
                  : 'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800 border-transparent'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-black' : 'text-slate-400'
                }`}
              />
              <span className="whitespace-nowrap">{tab.label}</span>

              {tab.badge && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                    isActive ? 'bg-white/20 text-white border-white/30' : tab.badgeColor
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
