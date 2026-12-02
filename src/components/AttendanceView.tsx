import React, { useState } from 'react';
import {
  CalendarCheck,
  Clock,
  MapPin,
  User,
  Calculator,
  Info,
  Calendar,
} from 'lucide-react';
import { AttendanceRecord, CollegeHoliday, MissedClassDetail } from '../types';
import { getMissedIntensityInfo, calculateSafeBunks } from '../utils/collegeLogic';

interface AttendanceViewProps {
  attendanceRecords: Record<string, AttendanceRecord>;
  holidays: CollegeHoliday[];
  onInvokePythonAnalysis?: (logs: any[]) => Promise<any>;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  attendanceRecords,
  holidays,
  onInvokePythonAnalysis,
}) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthLabel = today.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const [selectedDateStr, setSelectedDateStr] = useState(() => {
    const monthValue = String(today.getMonth() + 1).padStart(2, '0');
    const dayValue = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${monthValue}-${dayValue}`;
  });
  const [pythonResult, setPythonResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dayHeaders = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // Calculate statistics
  const totalMissedCount = Object.values(attendanceRecords).reduce(
    (acc, curr) => acc + curr.missedCount,
    0
  );
  const totalClassesHeld = 0;
  const attendedClasses = 0;
  const overallPercentage =
    totalClassesHeld > 0
      ? Math.round((attendedClasses / totalClassesHeld) * 1000) / 10
      : 0;

  const safeBunksData = calculateSafeBunks(totalClassesHeld, attendedClasses, 0.75);

  const selectedRecord = attendanceRecords[selectedDateStr];
  const selectedHoliday = holidays.find((h) => h.dateStr === selectedDateStr);

  const handlePythonVerification = async () => {
    if (!onInvokePythonAnalysis) return;
    setIsAnalyzing(true);
    try {
      // Build logs
      const logs = [
        ...Array(attendedClasses).fill({ status: 'present' }),
        ...Array(totalMissedCount).fill({ status: 'missed' }),
      ];
      const res = await onInvokePythonAnalysis(logs);
      setPythonResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Attendance
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Attendance records and progress toward the 75% requirement
          </p>
        </div>

        {/* Python Engine verification button */}
        {onInvokePythonAnalysis && totalClassesHeld > 0 && (
          <button
            onClick={handlePythonVerification}
            disabled={isAnalyzing}
            className="flex min-h-10 items-center gap-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Calculator className="w-4 h-4" />
            <span>{isAnalyzing ? 'Calculating...' : 'Check attendance calculation'}</span>
          </button>
        )}
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block">Total classes</span>
          <div className="text-2xl font-medium tabular-nums text-white mt-2">{totalClassesHeld}</div>
          <span className="text-xs text-slate-400">No attendance data yet</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block">Attended</span>
          <div className="text-2xl font-medium tabular-nums text-emerald-300 mt-2">{attendedClasses}</div>
          <span className="text-xs text-slate-400">Present</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block">Total missed</span>
          <div className="text-2xl font-medium tabular-nums text-rose-300 mt-2">{totalMissedCount}</div>
          <span className="text-xs text-slate-400">Absences</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block">Attendance rate</span>
          <div className="text-2xl font-medium tabular-nums text-white mt-2 flex items-baseline gap-1">
            <span>{overallPercentage}%</span>
            {totalClassesHeld > 0 && (
              <span className="text-xs text-emerald-300 font-medium">(Safe &gt; 75%)</span>
            )}
          </div>
          <span className="text-xs text-slate-400">
            {totalClassesHeld === 0
              ? 'No attendance data yet'
              : safeBunksData.isSafe
              ? `Can miss ${safeBunksData.safeBunks} more classes`
              : `Need ${safeBunksData.classesNeeded} consecutive classes`}
          </span>
        </div>
      </div>

      {/* Python Engine result banner if triggered */}
      {pythonResult && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200">
          <div className="flex items-center gap-2 text-white font-medium mb-1">
            <Calculator className="w-4 h-4 text-slate-400" />
            <span>Attendance calculation result:</span>
          </div>
          <p className="text-slate-300">
            {pythonResult.advice || JSON.stringify(pythonResult)}
          </p>
        </div>
      )}

      {/* Main Calendar Card matching wireframe Image 3 & Image 7 */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 space-y-6">
        {/* Calendar Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Calendar className="w-5 h-5 text-slate-400" />
            </div>
            <div>
              <h2 className="text-xl font-medium text-white">{monthLabel}</h2>
              <span className="text-sm text-slate-400">
                Attendance records will appear here when available
              </span>
            </div>
          </div>

          {/* Color Intensity Legend directly mapping the user sketch annotation:
              'number of class miss in a day --> intensity of red color increase' */}
          <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
            <span className="text-slate-400">Missed classes</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-950 border border-rose-700"></span>
              <span className="text-slate-300">1</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-red-800 border border-red-600"></span>
              <span className="text-slate-300">2</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-red-600 border border-red-400"></span>
              <span className="text-slate-300">3+</span>
            </div>
            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
              <span className="w-3 h-3 rounded-sm border border-amber-400 bg-amber-500/20"></span>
              <span className="text-slate-300">Holiday</span>
            </div>
          </div>
        </div>

        {/* Days of week header: Su Mo Tu We Th Fr Sa */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3 text-center">
          {dayHeaders.map((dh) => (
            <div
              key={dh}
              className={`text-xs sm:text-sm font-medium py-1 ${
                dh === 'Su' ? 'text-rose-400/80' : 'text-slate-400'
              }`}
            >
              {dh}
            </div>
          ))}

          {/* Empty cells before month begins */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Days of the current month */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const record = attendanceRecords[dateStr];
            const holiday = holidays.find((h) => h.dateStr === dateStr);
            const isSelected = selectedDateStr === dateStr;

            const missedCount = record?.missedCount || 0;
            const intensity = getMissedIntensityInfo(missedCount);

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`aspect-square relative rounded-lg flex flex-col items-center justify-center text-xs sm:text-sm transition-colors cursor-pointer group ${
                  isSelected ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950' : ''
                } ${
                  holiday
                    ? 'border border-amber-500/60 text-amber-200 bg-amber-500/10 font-medium'
                    : missedCount > 0
                    ? intensity.circleClass
                    :                     'text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
                aria-label={`Date ${monthLabel} ${dayNum}, ${
                  holiday
                    ? `Holiday: ${holiday.name}`
                    : missedCount > 0
                    ? `${missedCount} missed classes`
                    : record
                    ? 'No absences recorded'
                    : 'No attendance data'
                }`}
              >
                <span className="text-sm sm:text-base font-medium tabular-nums">{dayNum}</span>

                {/* Subtitle indicator */}
                {holiday && (
                  <span className="hidden sm:inline-block text-xs text-amber-300 leading-none mt-1">
                  Holiday
                  </span>
                )}
                {missedCount > 0 && (
                  <span className="text-xs font-medium leading-none mt-1 opacity-90">
                    -{missedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Details Box matching Image 7 wireframe note:
          'if click --> which class you miss, details' */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-white">
              Selected date · {selectedDateStr}
            </h3>
          </div>
          <span className="text-sm text-slate-400">
            {selectedHoliday
              ? 'Campus Holiday'
              : selectedRecord
              ? `${selectedRecord.missedCount} class miss detail${
                  selectedRecord.missedCount > 1 ? 's' : ''
                }`
              : 'No attendance data yet'}
          </span>
        </div>

        {/* If clicked date was a holiday */}
        {selectedHoliday && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-amber-300">
                College Holiday ({selectedHoliday.type})
              </span>
              <span className="text-sm text-amber-200">Campus closed</span>
            </div>
            <h4 className="text-base font-bold text-white">{selectedHoliday.name}</h4>
            <p className="text-sm text-slate-300">{selectedHoliday.description}</p>
          </div>
        )}

        {/* If clicked date has missed classes, display each card as per Image 7:
            'which class you miss, details' cards */}
        {selectedRecord && selectedRecord.classesMissed.length > 0 ? (
          <div className="space-y-2.5 animate-in fade-in duration-150">
            {selectedRecord.classesMissed.map((miss, idx) => (
              <div
                key={miss.id || idx}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-300">
                      Absence #{idx + 1}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white">{miss.subject}</h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400 pt-1">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{miss.teacherName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{miss.roomNo}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{miss.timeDuration}</span>
                    </div>
                  </div>

                  {miss.reason && (
                    <p className="text-sm text-slate-300 pt-1">
                      Reason: &ldquo;{miss.reason}&rdquo;
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                      miss.status === 'medical'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : miss.status === 'college-duty'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {miss.status === 'medical'
                      ? 'Medical Leave Pending'
                      : miss.status === 'college-duty'
                      ? 'On College Duty'
                      : 'Unexcused Absence'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !selectedHoliday && (
            <div className="p-6 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 space-y-1">
              <Info className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-200">No attendance data for this date</p>
              <p className="text-sm text-slate-400">Attendance details will appear here when added.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
