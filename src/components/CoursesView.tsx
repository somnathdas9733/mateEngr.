import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Award,
  Layers,
  MapPin,
  User,
  Calculator,
  CheckCircle2,
} from 'lucide-react';
import { Course } from '../types';

interface CoursesViewProps {
  courses: Course[];
  onOpenLearningTool?: () => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({ courses, onOpenLearningTool }) => {
  const [expandedSyllabusId, setExpandedSyllabusId] = useState<string | null>(null);
  const [activeCalculatorCourse, setActiveCalculatorCourse] = useState<Course | null>(null);

  const [internalScore, setInternalScore] = useState<number>(0);
  const [midsemScore, setMidsemScore] = useState<number>(0);
  const [endsemEstimated, setEndsemEstimated] = useState<number>(0);

  const calculateProjectedTotal = (course: Course) => {
    const total = internalScore + midsemScore + endsemEstimated;
    const max = course.marksDivision.maxMarks || 100;
    const pct = Math.round((total / max) * 100);
    let grade = 'A';
    if (pct >= 90) grade = 'O (Outstanding)';
    else if (pct >= 80) grade = 'A+ (Excellent)';
    else if (pct >= 70) grade = 'A (Very Good)';
    else if (pct >= 60) grade = 'B+ (Good)';
    else if (pct >= 50) grade = 'B (Average)';
    else grade = 'Pass / Fail threshold';
    return { total, pct, grade };
  };

  return (
    <div className="space-y-4">
      {/* View Header with subtle engineering motif */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Courses
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Course information will appear here when available
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-300">
            Total credits: {courses.reduce((acc, c) => acc + c.credits, 0)}
          </span>
          {onOpenLearningTool && (
            <button
              onClick={onOpenLearningTool}
              className="flex min-h-10 items-center gap-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>GPA Calculator</span>
            </button>
          )}
        </div>
      </div>

      {/* Courses List - Each row matches wireframe card structure: 'subject, syllabus, marks division etc' */}
      <div className="space-y-3">
        {courses.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
            <BookOpen className="w-6 h-6 text-slate-500 mx-auto mb-3" />
            <p className="text-base font-medium text-slate-200">No courses available yet</p>
            <p className="text-sm text-slate-400 mt-1">Course information will appear here when added.</p>
          </div>
        ) : courses.map((course) => {
          const isExpanded = expandedSyllabusId === course.id;

          return (
            <div
              key={course.id}
              className="bg-slate-900 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors overflow-hidden"
            >
              {/* Card Main Row */}
              <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-slate-400">
                      {course.code}
                    </span>
                    <h2 className="text-lg font-medium text-white">
                      {course.title}
                    </h2>
                    <span className="text-sm text-slate-400">
                      {course.credits} Credits
                    </span>
                  </div>

                  {/* Metadata: instructor, room, current status */}
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>{course.instructor}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{course.room}</span>
                    </div>
                    {course.currentScore && (
                      <div className="flex items-center gap-1.5 text-emerald-300 font-medium">
                        <Award className="w-4 h-4" />
                        <span>Projected: {course.currentScore.projectedGrade}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Marks Division Strip as specifically highlighted in wireframe: 'marks division etc' */}
                <div className="flex items-center gap-2 sm:gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800 shrink-0">
                  <div className="text-center px-2">
                    <div className="text-xs text-slate-400">Internal</div>
                    <div className="text-sm font-medium tabular-nums text-slate-200">
                      {course.currentScore?.internalObtained ?? '-'}/{course.marksDivision.internal}
                    </div>
                  </div>
                  <div className="w-[1px] h-6 bg-slate-800"></div>
                  <div className="text-center px-2">
                    <div className="text-xs text-slate-400">Midsem</div>
                    <div className="text-sm font-medium tabular-nums text-slate-200">
                      {course.currentScore?.midsemObtained ?? '-'}/{course.marksDivision.midsem}
                    </div>
                  </div>
                  <div className="w-[1px] h-6 bg-slate-800"></div>
                  <div className="text-center px-2">
                    <div className="text-xs text-slate-400">Endsem</div>
                    <div className="text-sm font-medium tabular-nums text-slate-200">
                      {course.marksDivision.endsem} M
                    </div>
                  </div>
                  {course.marksDivision.lab > 0 && (
                    <>
                      <div className="w-[1px] h-6 bg-slate-800"></div>
                      <div className="text-center px-2">
                        <div className="text-xs text-slate-400">Lab</div>
                        <div className="text-sm font-medium tabular-nums text-slate-200">
                          {course.marksDivision.lab} M
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveCalculatorCourse(course);
                      setInternalScore(course.currentScore?.internalObtained ?? 0);
                      setMidsemScore(course.currentScore?.midsemObtained ?? 0);
                    }}
                    className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                    title="Calculate Grade Projection"
                    aria-label={`Calculate grade for ${course.title}`}
                  >
                    <Calculator className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setExpandedSyllabusId(isExpanded ? null : course.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-colors"
                    aria-expanded={isExpanded}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{isExpanded ? 'Hide Syllabus' : 'View Syllabus'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expandable Syllabus Detail matching the wireframe label: 'subject, syllabus, marks division etc' */}
              {isExpanded && (
                <div className="border-t border-slate-800 bg-slate-950/50 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-white">
                      Course curriculum
                    </h3>
                    <span className="text-xs text-slate-400">
                      Standard syllabus approved by Academic Council
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {course.syllabus.map((unit, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-100">{unit.unit}</h4>
                        </div>
                        <p className="text-sm font-medium text-slate-200">{unit.title}</p>
                        <ul className="space-y-1 pt-1">
                          {unit.topics.map((t, tidx) => (
                            <li
                              key={tidx}
                              className="text-sm text-slate-400 flex items-center gap-2"
                            >
                              <span className="w-1 h-1 rounded-full bg-slate-500 shrink-0"></span>
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Grade Projection Calculator Modal */}
      {activeCalculatorCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-medium text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-slate-400" />
                  Grade projection
                </h3>
                <p className="text-sm text-slate-400">{activeCalculatorCourse.title}</p>
              </div>
              <button
                onClick={() => setActiveCalculatorCourse(null)}
                className="text-sm px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-slate-400 mb-2">
                  Internal Assessment (out of {activeCalculatorCourse.marksDivision.internal}):{' '}
                  <span className="text-white font-bold">{internalScore}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max={activeCalculatorCourse.marksDivision.internal}
                  value={internalScore}
                  onChange={(e) => setInternalScore(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-2">
                  Mid-Term Exam (out of {activeCalculatorCourse.marksDivision.midsem}):{' '}
                  <span className="text-white font-bold">{midsemScore}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max={activeCalculatorCourse.marksDivision.midsem}
                  value={midsemScore}
                  onChange={(e) => setMidsemScore(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-2">
                  Estimated End-Term Marks (out of {activeCalculatorCourse.marksDivision.endsem}):{' '}
                  <span className="text-white font-bold">{endsemEstimated}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max={activeCalculatorCourse.marksDivision.endsem}
                  value={endsemEstimated}
                  onChange={(e) => setEndsemEstimated(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            {/* Projected outcome */}
            {(() => {
              const res = calculateProjectedTotal(activeCalculatorCourse);
              return (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400">
                      Projected total and grade
                    </span>
                    <div className="text-2xl font-medium tabular-nums text-white">
                      {res.total} / {activeCalculatorCourse.marksDivision.maxMarks}{' '}
                      <span className="text-sm text-slate-400">({res.pct}%)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium px-3 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700">
                      {res.grade}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
