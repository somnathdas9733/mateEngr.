import React, { useState } from 'react';
import {
  X,
  Search,
  MapPin,
  Phone,
} from 'lucide-react';
import { EasyFindItem } from '../types';

interface EasyFindModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: EasyFindItem[];
}

export const EasyFindModal: React.FC<EasyFindModalProps> = ({ isOpen, onClose, items }) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  if (!isOpen) return null;

  const categories = ['all', 'Room / Lab', 'Faculty', 'Administrative', 'Resource / Facility'];

  const filteredItems = items.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <div>
              <h2 className="text-base font-medium text-white">Campus directory</h2>
              <span className="text-sm text-slate-400">
                Rooms, labs, faculty, and facilities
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

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            placeholder="Search locations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-500 text-black border-blue-500'
                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Directory' : cat}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No campus directory data available yet.
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{item.location}</span>
                  </div>
                </div>

                <h3 className="text-base font-medium text-white">{item.title}</h3>
                <p className="text-sm text-slate-300">{item.subtitle}</p>
                <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>

                {item.contact && (
                  <div className="pt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{item.contact}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
