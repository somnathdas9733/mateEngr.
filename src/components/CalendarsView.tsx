import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { CollegeHoliday } from '../types';

interface CalendarsViewProps {
  holidays: CollegeHoliday[];
}

export const CalendarsView: React.FC<CalendarsViewProps> = ({ holidays }) => {
  const [selectedHolidayDate, setSelectedHolidayDate] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthLabel = today.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayHeaders = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const selectedHoliday =
    holidays.find((holiday) => holiday.dateStr === selectedHolidayDate) || null;

  const filteredHolidays = holidays.filter((h) => {
    if (filterType === 'all') return true;
    return h.type.toLowerCase().includes(filterType.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Calendars
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            College holidays and important academic dates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-300">
            {monthLabel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Calendar Grid (matching wireframe Image 3) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-lg font-medium text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-slate-400" />
              {monthLabel}
            </h2>

            {holidays.length > 0 && <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full border-2 border-red-500 bg-red-500/20"></span>
                <span>College Holiday</span>
              </span>
            </div>}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 text-center">
            {dayHeaders.map((dh) => (
              <div
                key={dh}
                className={`text-sm font-medium py-1 ${
                  dh === 'Su' ? 'text-rose-400/80' : 'text-slate-400'
                }`}
              >
                {dh}
              </div>
            ))}

            {/* Empty offset before 1st */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`cal-pad-${i}`} className="aspect-square" />
            ))}

            {/* Days of the current month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const holiday = holidays.find((h) => h.dateStr === dateStr);
              const isSelected = selectedHoliday?.dateStr === dateStr;

              return (
                <button
                  key={dayNum}
                  onClick={() => holiday && setSelectedHolidayDate(dateStr)}
                  disabled={!holiday}
                  className={`aspect-square relative rounded-lg flex flex-col items-center justify-center text-sm transition-colors ${
                    isSelected
                      ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950'
                      : ''
                  } ${
                    holiday
                      ? 'border border-amber-500/60 bg-amber-500/10 text-amber-200 font-medium'
                      : 'border border-slate-800/80 text-slate-500 cursor-default'
                  }`}
                  aria-label={`${monthLabel} ${dayNum}${holiday ? `: ${holiday.name}` : ''}`}
                >
                  <span className="font-semibold">{dayNum}</span>
                  {holiday && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Holiday & Event Detail Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">College Holidays & Recesses</h3>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  filterType === 'all'
                    ? 'bg-blue-500 text-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('gazetted')}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  filterType === 'gazetted'
                    ? 'bg-blue-500 text-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Holidays
              </button>
              <button
                onClick={() => setFilterType('break')}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  filterType === 'break'
                    ? 'bg-blue-500 text-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Breaks
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredHolidays.map((holiday) => {
              const isSelected = selectedHoliday?.dateStr === holiday.dateStr;

              return (
                <div
                  key={holiday.dateStr + holiday.name}
                  onClick={() => setSelectedHolidayDate(holiday.dateStr)}
                  className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 border-blue-500'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-amber-300">
                      {holiday.type}
                    </span>
                    <span className="text-sm text-slate-400">{holiday.dateStr}</span>
                  </div>

                  <h4 className="text-sm font-bold text-white">{holiday.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">{holiday.description}</p>
                </div>
              );
            })}
            {filteredHolidays.length === 0 && (
              <div className="p-8 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
              <p className="text-base font-medium text-slate-200">No calendar data yet</p>
              <p className="text-sm text-slate-400 mt-1">
                  Holidays and academic dates will appear here when added.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
