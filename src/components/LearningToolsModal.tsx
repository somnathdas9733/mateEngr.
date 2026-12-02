import React, { useState } from 'react';
import {
  X,
  Calculator,
} from 'lucide-react';

interface LearningToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LearningToolsModal: React.FC<LearningToolsModalProps> = ({ isOpen, onClose }) => {
  const [activeTool, setActiveTool] = useState<'gpa' | 'binary' | 'boolean'>('gpa');

  // GPA calculator state
  const [grades, setGrades] = useState<{ name: string; credits: number; point: number }[]>([]);

  const [decValue, setDecValue] = useState<string>('');

  if (!isOpen) return null;

  // GPA calculation
  const totalCredits = grades.reduce((acc, g) => acc + g.credits, 0);
  const weightedPoints = grades.reduce((acc, g) => acc + g.credits * g.point, 0);
  const calculatedGPA = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : '—';

  // Base converter calculations
  const parsedDec = decValue.trim() ? parseInt(decValue, 10) : null;
  const binStr = parsedDec === null || isNaN(parsedDec) ? '—' : parsedDec.toString(2);
  const hexStr = parsedDec === null || isNaN(parsedDec) ? '—' : parsedDec.toString(16).toUpperCase();
  const octStr = parsedDec === null || isNaN(parsedDec) ? '—' : parsedDec.toString(8);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <Calculator className="w-4 h-4 text-slate-400" />
            <div>
              <h2 className="text-base font-medium text-white">Study tools</h2>
              <span className="text-sm text-slate-400">
                Calculate GPA, convert numbers, and review logic gates
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTool('gpa')}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTool === 'gpa'
                ? 'bg-blue-500 text-black'
                : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
            }`}
          >
            SGPA / CGPA Calculator
          </button>
          <button
            onClick={() => setActiveTool('binary')}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTool === 'binary'
                ? 'bg-blue-500 text-black'
                : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
            }`}
          >
            Base Converter (Bin/Hex)
          </button>
          <button
            onClick={() => setActiveTool('boolean')}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTool === 'boolean'
                ? 'bg-blue-500 text-black'
                : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
            }`}
          >
            Logic Gates Reference
          </button>
        </div>

        {/* Tool 1: GPA Calculator */}
        {activeTool === 'gpa' && (
          <div className="space-y-4 text-sm flex-1 overflow-y-auto">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">
                  Projected semester GPA
                </span>
                <div className="text-3xl font-medium tabular-nums text-white mt-0.5">
                  {calculatedGPA}{' '}
                  <span className="text-sm font-normal text-slate-400">/ 10.00</span>
                </div>
              </div>
              <div className="text-right text-xs text-slate-400">
                <div>Total credits: {totalCredits}</div>
                <div>Weighted points: {weightedPoints}</div>
              </div>
            </div>

            {grades.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">
                Course grades are not available yet.
              </p>
            ) : (
              <div className="space-y-2">
                <span className="text-sm text-slate-400 block">
                  Course grade points (O: 10, A+: 9, A: 8, B+: 7, B: 6, P: 5)
                </span>
                {grades.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="truncate">
                    <span className="font-medium text-white block truncate">{item.name}</span>
                    <span className="text-xs text-slate-400">{item.credits} credits</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={item.point}
                      onChange={(e) => {
                        const newGrades = [...grades];
                        newGrades[idx].point = Number(e.target.value);
                        setGrades(newGrades);
                      }}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-medium focus:outline-none"
                    >
                      <option value={10}>O (10)</option>
                      <option value={9}>A+ (9)</option>
                      <option value={8}>A (8)</option>
                      <option value={7}>B+ (7)</option>
                      <option value={6}>B (6)</option>
                      <option value={5}>P (5)</option>
                      <option value={0}>F (0)</option>
                    </select>
                  </div>
                </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tool 2: Binary Converter */}
        {activeTool === 'binary' && (
          <div className="space-y-3 text-sm flex-1 overflow-y-auto">
            <div>
              <label className="block text-slate-300 mb-1">Decimal input (base 10)</label>
              <input
                type="number"
                value={decValue}
                onChange={(e) => setDecValue(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">
                  Binary (base 2)
                </span>
                <span className="text-sm tabular-nums text-white break-all">{binStr}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">
                  Hexadecimal (base 16)
                </span>
                <span className="text-sm tabular-nums text-white">0x{hexStr}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-400 block">
                  Octal (base 8)
                </span>
                <span className="text-sm tabular-nums text-white">{octStr}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tool 3: Logic Gates */}
        {activeTool === 'boolean' && (
          <div className="space-y-3 text-sm flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-medium text-white">AND gate (Y = A · B)</div>
                <div className="text-xs text-slate-400">0,0 → 0 · 0,1 → 0 · 1,0 → 0 · 1,1 → 1</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-medium text-white">OR gate (Y = A + B)</div>
                <div className="text-xs text-slate-400">0,0 → 0 · 0,1 → 1 · 1,0 → 1 · 1,1 → 1</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-medium text-white">XOR gate (Y = A ⊕ B)</div>
                <div className="text-xs text-slate-400">0,0 → 0 · 0,1 → 1 · 1,0 → 1 · 1,1 → 0</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-medium text-white">NAND gate (universal)</div>
                <div className="text-xs text-slate-400">0,0 → 1 · 0,1 → 1 · 1,0 → 1 · 1,1 → 0</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
