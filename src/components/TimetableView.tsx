import React, { useState } from 'react';
import { Clock, MapPin, User, Calendar, BookOpen, Filter } from 'lucide-react';
import { TimetableSlot } from '../types';

interface TimetableViewProps {
  slots: TimetableSlot[];
  onAddSlot?: () => void;
  isTeacher?: boolean;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  slots,
  onAddSlot,
  isTeacher = false,
}) => {
  const days: TimetableSlot['day'][] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  // Determine today or default to Monday
  const currentDayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
  const defaultDay =
    currentDayIndex >= 1 && currentDayIndex <= 6 ? days[currentDayIndex - 1] : 'Monday';

  const [selectedDay, setSelectedDay] = useState<TimetableSlot['day']>(defaultDay);
  const [filterType, setFilterType] = useState<string>('all');

  const filteredSlots = slots.filter((slot) => {
    if (slot.day !== selectedDay) return false;
    if (filterType === 'all') return true;
    return slot.slotType.toLowerCase() === filterType.toLowerCase();
  });

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Timetable
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Weekly classes, rooms, and times
          </p>
        </div>

        {isTeacher && onAddSlot && (
          <button
            onClick={onAddSlot}
            className="flex min-h-10 items-center gap-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors"
          >
            <span>+ Add Class Slot</span>
          </button>
        )}
      </div>

      {/* Day Selector Ribbon */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {days.map((day) => {
          const isSelected = selectedDay === day;
          const daySlotCount = slots.filter((s) => s.day === day).length;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`flex-1 min-w-[96px] min-h-11 px-3 py-2 rounded-lg text-center text-sm font-medium transition-colors border cursor-pointer ${
                isSelected
                  ? 'bg-blue-500 text-black border-blue-500'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800'
              }`}
            >
              <div>{day}</div>
              <div
                className={`text-xs mt-1 ${
                  isSelected ? 'text-black' : 'text-slate-400'
                }`}
              >
                {daySlotCount} slots
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter and summary banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 text-sm text-slate-400">
        <span className="text-slate-300">
          Schedule for <span className="text-white">{selectedDay}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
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
            onClick={() => setFilterType('lecture')}
            className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
              filterType === 'lecture'
                ? 'bg-blue-500 text-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Lectures
          </button>
          <button
            onClick={() => setFilterType('lab')}
            className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
              filterType === 'lab'
                ? 'bg-blue-500 text-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Labs
          </button>
        </div>
      </div>

      {/* Timetable List matching wireframe rows: 'subject, teachers name, room no, time duration' */}
      <div className="space-y-3">
        {filteredSlots.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
            <Calendar className="w-6 h-6 text-slate-500 mx-auto mb-3" />
            <p className="text-base font-medium text-slate-200">No timetable data for {selectedDay}</p>
            <p className="text-sm text-slate-400 mt-1">Schedule details will appear here when added.</p>
          </div>
        ) : (
          filteredSlots.map((slot) => {
            const isLab = slot.slotType === 'Lab';
            const isTutorial = slot.slotType === 'Tutorial';

            return (
              <div
                key={slot.id}
                className="group p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Subject & Instructor */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded font-medium ${
                        isLab
                          ? 'bg-slate-800 text-slate-300 border border-slate-700'
                          : isTutorial
                          ? 'bg-slate-800 text-slate-300 border border-slate-700'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {slot.slotType}
                    </span>
                    <h2 className="text-base font-medium text-white">
                      {slot.subject}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>{slot.teacherName}</span>
                  </div>
                </div>

                {/* Room No & Time Duration matching wireframe: 'room no, time duration' */}
                <div className="flex items-center gap-4 sm:gap-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                  <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-semibold">{slot.roomNo}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-bold">{slot.timeDuration}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
