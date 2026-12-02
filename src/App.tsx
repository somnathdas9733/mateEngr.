/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { TabBar, DashboardTab } from './components/TabBar';
import { ProfileDropdown } from './components/ProfileDropdown';
import { SideDrawer } from './components/SideDrawer';
import { CoursesView } from './components/CoursesView';
import { TimetableView } from './components/TimetableView';
import { AttendanceView } from './components/AttendanceView';
import { MaterialsView } from './components/MaterialsView';
import { CalendarsView } from './components/CalendarsView';
import { NoticeboardView } from './components/NoticeboardView';
import { CommunityChatView } from './components/CommunityChatView';
import { LandingPageView } from './components/LandingPageView';
import { EasyFindModal } from './components/EasyFindModal';
import { LearningToolsModal } from './components/LearningToolsModal';
import { AboutUsModal } from './components/AboutUsModal';
import {
  UserProfile,
  Course,
  TimetableSlot,
  AttendanceRecord,
  CollegeHoliday,
  StudyMaterial,
  Notice,
  ChatMessage,
  EasyFindItem,
} from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard'>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('attendance');

  useEffect(() => {
    const preventBrowserAction = (event: Event) => event.preventDefault();
    document.addEventListener('contextmenu', preventBrowserAction);
    document.addEventListener('dragstart', preventBrowserAction);
    return () => {
      document.removeEventListener('contextmenu', preventBrowserAction);
      document.removeEventListener('dragstart', preventBrowserAction);
    };
  }, []);

  // Modals & Panels
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEasyFindOpen, setIsEasyFindOpen] = useState(false);
  const [isLearningOpen, setIsLearningOpen] = useState(false);
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [bootstrapStatus, setBootstrapStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [courses, setCourses] = useState<Course[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord>>({});
  const [holidays, setHolidays] = useState<CollegeHoliday[]>([]);
  const [studyMaterials, setStudyMaterials] = useState<StudyMaterial[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [easyFindItems, setEasyFindItems] = useState<EasyFindItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/bootstrap')
      .then((response) => {
        if (!response.ok) throw new Error(`Data bootstrap failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (data.courses) setCourses(data.courses);
        if (data.timetable) setTimetable(data.timetable);
        if (data.attendanceRecords) setAttendanceRecords(data.attendanceRecords);
        if (data.holidays) setHolidays(data.holidays);
        if (data.studyMaterials) setStudyMaterials(data.studyMaterials);
        if (data.notices) setNotices(data.notices);
        if (data.chatMessages) setChatMessages(data.chatMessages);
        if (data.easyFindItems) setEasyFindItems(data.easyFindItems);
        setBootstrapStatus('ready');
      })
      .catch((error) => {
        console.error('Unable to load application data:', error);
        if (!cancelled) setBootstrapStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/session')
      .then(async (response) => {
        if (response.status === 401) return null;
        if (!response.ok) throw new Error(`Session restore failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (!cancelled && data?.user) {
          setCurrentUser(data.user);
          setCurrentView('dashboard');
        }
      })
      .catch((error) => {
        console.error('Unable to restore the student session:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (username: string, password: string) => {
    let response: Response;
    try {
      response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
    } catch {
      throw new Error("Couldn't reach sign-in. Check your connection and try again.");
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        response.status === 401
          ? "Those sign-in details weren't recognized."
          : response.status >= 500
          ? "Sign-in isn't available right now. Please try again later."
          : 'Please check your sign-in details and try again.';
      throw new Error(message);
    }
    setCurrentUser(data.user);
    setCurrentView('dashboard');
  };

  const handleLogout = async () => {
    const response = await fetch('/api/logout', { method: 'POST' });
    if (!response.ok) {
      throw new Error('Unable to sign out. Please try again.');
    }
    setCurrentUser(null);
    setCurrentView('landing');
  };

  // Python Engine API call (handled strictly by Python FastAPI backend)
  const invokePythonAnalysis = async (logs: any[]) => {
    try {
      const response = await fetch('/api/python', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'attendance_summary',
          params: { logs, target_percent: 75 },
        }),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.status === 'success') {
          return json.result;
        }
      }
      return {
        advice: "The attendance calculation couldn't be completed. Please try again.",
      };
    } catch (e) {
      console.warn('Python backend API unavailable:', e);
      return {
        advice: "Attendance calculations aren't available right now. Please try again later.",
      };
    }
  };

  // Community Chat sender
  const handleSendMessage = async (
    text: string,
    file: { name: string; size_bytes: number; file_type: string } | null
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Sign in to send messages.' };

    const payload = {
      sender_id: currentUser.id,
      sender_name: currentUser.role === 'teacher' ? currentUser.name : 'you',
      is_user: true,
      text: text.trim(),
      file_attachment: file || undefined,
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.message) {
          setChatMessages((prev) => [...prev, json.message]);
          return { success: true };
        }
      } else {
        const err = await response.json().catch(() => ({}));
        return { success: false, error: err.detail || 'Failed to send message.' };
      }
    } catch {
      return { success: false, error: "Chat isn't available right now. Please try again later." };
    }
    return { success: false, error: 'Chat service returned an unexpected response.' };
  };

  // Drawer options router
  const handleSelectDrawerOption = (
    option: 'easyFind' | 'learning' | 'aboutUs'
  ) => {
    if (option === 'easyFind') setIsEasyFindOpen(true);
    else if (option === 'learning') setIsLearningOpen(true);
    else if (option === 'aboutUs') setIsAboutUsOpen(true);
  };

  // If in landing page view
  if (currentView === 'landing' || !currentUser) {
    return (
      <div className="min-h-screen text-slate-100 font-sans">
        <LandingPageView
          onLogin={handleLogin}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onOpenEasyFind={() => setIsEasyFindOpen(true)}
          onOpenLearning={() => setIsLearningOpen(true)}
          onOpenAboutUs={() => setIsAboutUsOpen(true)}
        />

        <SideDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onSelectOption={handleSelectDrawerOption}
        />

        <EasyFindModal
          isOpen={isEasyFindOpen}
          onClose={() => setIsEasyFindOpen(false)}
          items={easyFindItems}
        />
        <LearningToolsModal
          isOpen={isLearningOpen}
          onClose={() => setIsLearningOpen(false)}
        />
        <AboutUsModal isOpen={isAboutUsOpen} onClose={() => setIsAboutUsOpen(false)} />

      </div>
    );
  }

  // Calculate missed count
  const missedCount = Object.values(attendanceRecords).reduce(
    (acc, curr) => acc + curr.missedCount,
    0
  );

  return (
    <div className="min-h-screen text-slate-100 font-sans flex flex-col selection:bg-blue-500 selection:text-black">
      {/* Top Navbar matching wireframes (logo, avatar circle, community chat, hamburger) */}
      <Navbar
        user={currentUser}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab as DashboardTab);
        }}
        onToggleProfile={() => setIsProfileOpen(!isProfileOpen)}
        isProfileOpen={isProfileOpen}
        onToggleDrawer={() => setIsDrawerOpen(true)}
      />

      {/* Profile Dropdown Popup (Yellow box in wireframes) */}
      <div className="relative max-w-7xl mx-auto w-full">
        <ProfileDropdown
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={currentUser}
          onLogout={handleLogout}
        />
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Landing page shortcut banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-black/75 px-3 py-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span>
              Viewing as <strong className="text-white">{currentUser.name}</strong> ({currentUser.branchOrDept})
            </span>
            <span className="text-slate-300">
              Roll: {currentUser.rollOrId}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('landing')}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              View Landing Page
            </button>
          </div>
        </div>

        {/* Tab Buttons Bar matching all wireframe images:
            [my courses] [timetable] [attendance] [materials] [calendars] [noticeboard] */}
        <TabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          noticeCount={notices.length}
          missedAttendanceCount={missedCount}
        />

        {/* Tab Content Box - bordered frame matching wireframe structure */}
        <div className="rounded-2xl border border-slate-800 bg-black/80 p-4 sm:p-6">
          {bootstrapStatus === 'loading' ? (
            <div role="status" className="border-l-2 border-blue-500 bg-slate-950/60 p-5">
              <p className="font-semibold text-white">Loading college information</p>
              <p className="mt-1 text-sm text-slate-400">This should only take a moment.</p>
            </div>
          ) : bootstrapStatus === 'error' ? (
            <div role="alert" className="border-l-2 border-rose-500 bg-slate-950/60 p-5">
              <p className="font-semibold text-white">College information didn’t load.</p>
              <p className="mt-1 text-sm text-slate-400">Refresh the page to try again.</p>
            </div>
          ) : (
            <>
          {activeTab === 'courses' && (
            <CoursesView
              courses={courses}
              onOpenLearningTool={() => setIsLearningOpen(true)}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableView
              slots={timetable}
              isTeacher={false}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView
              attendanceRecords={attendanceRecords}
              holidays={holidays}
              onInvokePythonAnalysis={invokePythonAnalysis}
            />
          )}

          {activeTab === 'materials' && (
            <MaterialsView
              materials={studyMaterials}
              isTeacher={false}
            />
          )}

          {activeTab === 'calendars' && <CalendarsView holidays={holidays} />}

          {activeTab === 'noticeboard' && (
            <NoticeboardView
              notices={notices}
              isTeacher={false}
            />
          )}

          {activeTab === 'community' && (
            <CommunityChatView
              messages={chatMessages}
              currentUser={currentUser}
              onSendMessage={handleSendMessage}
            />
          )}
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto max-w-7xl mx-auto w-full rounded-t-xl border-t border-slate-800 bg-black/80 px-6 py-4 text-center text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          mateEngr. • College app for students and teachers
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <button onClick={() => setIsEasyFindOpen(true)} className="hover:text-blue-300 cursor-pointer">
            easyFind
          </button>
          <span>•</span>
          <button onClick={() => setIsLearningOpen(true)} className="hover:text-blue-300 cursor-pointer">
            Learning
          </button>
          <span>•</span>
          <button onClick={() => setIsAboutUsOpen(true)} className="hover:text-white cursor-pointer">
            about us
          </button>
        </div>
      </footer>

      {/* Side Drawer matching wireframe right drawer */}
      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSelectOption={handleSelectDrawerOption}
      />

      {/* easyFind Campus Directory Modal */}
      <EasyFindModal
        isOpen={isEasyFindOpen}
        onClose={() => setIsEasyFindOpen(false)}
        items={easyFindItems}
      />

      {/* Learning Toolkit Modal */}
      <LearningToolsModal
        isOpen={isLearningOpen}
        onClose={() => setIsLearningOpen(false)}
      />

      {/* About Us Modal */}
      <AboutUsModal isOpen={isAboutUsOpen} onClose={() => setIsAboutUsOpen(false)} />

    </div>
  );
}
