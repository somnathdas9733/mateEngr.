import React, { useState } from 'react';
import {
  FileText,
  Download,
  Eye,
  Search,
  Calendar,
  User,
  Plus,
} from 'lucide-react';
import { StudyMaterial } from '../types';

interface MaterialsViewProps {
  materials: StudyMaterial[];
  isTeacher?: boolean;
  onUploadClick?: () => void;
}

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  materials,
  isTeacher = false,
  onUploadClick,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePreview, setActivePreview] = useState<StudyMaterial | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const subjects = Array.from(new Set(materials.map((m) => m.subjectName)));

  const filteredMaterials = materials.filter((item) => {
    if (selectedSubject !== 'all' && item.subjectName !== selectedSubject) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        item.title.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleDownload = (item: StudyMaterial) => {
    if (!item.downloadUrl || item.downloadUrl === '#') {
      setDownloadError(`No download link is available for "${item.title}".`);
      return;
    }
    setDownloadError(null);
    window.open(item.downloadUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Materials
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Study materials will appear here when available
          </p>
        </div>

        {isTeacher && onUploadClick && (
          <button
            onClick={onUploadClick}
            className="flex min-h-10 items-center gap-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Material</span>
          </button>
        )}
      </div>

      {/* Search and Subject Filter bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search materials"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedSubject('all')}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-blue-500 text-black border-blue-500'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border-slate-800'
            }`}
          >
            All Subjects
          </button>
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border cursor-pointer ${
                selectedSubject === sub
                  ? 'bg-blue-500 text-black border-blue-500'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {downloadError && (
        <div role="alert" className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs">
          {downloadError}
        </div>
      )}

      {/* Material cards matching wireframe: 'subject 1: study materials, pdf etc...' */}
      <div className="space-y-3">
        {filteredMaterials.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
            <FileText className="w-6 h-6 text-slate-500 mx-auto mb-3" />
            <p className="text-base font-medium text-slate-200">No materials available yet</p>
            <p className="text-sm text-slate-400 mt-1">Materials will appear here when added.</p>
          </div>
        ) : (
          filteredMaterials.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-slate-300">
                    {item.subjectName}
                  </span>
                  <span className="text-sm text-slate-400">
                    {item.fileType}
                  </span>
                  <span className="text-sm text-slate-400">{item.fileSize}</span>
                </div>

                <h2 className="text-lg font-medium text-white">{item.title}</h2>
                <p className="text-sm text-slate-400">{item.description}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400 pt-1">
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    <span>Uploaded by {item.uploadedBy}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <Calendar className="w-4 h-4" />
                    <span>{item.uploadDate}</span>
                  </div>
                </div>
              </div>

              {/* Actions: Preview & Download */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setActivePreview(item)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition-colors"
                  aria-label={`Preview ${item.title}`}
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>

                <button
                  onClick={() => handleDownload(item)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium transition-colors"
                  aria-label={`Download ${item.title}`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* PDF / Document Preview Modal */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-slate-900 rounded-2xl border border-slate-700 p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-sm text-slate-400 block">
                  {activePreview.subjectName} · {activePreview.fileType}
                </span>
                <h3 className="text-lg font-medium text-white">{activePreview.title}</h3>
              </div>
              <button
                onClick={() => setActivePreview(null)}
                className="text-sm px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Close Preview
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-300 space-y-3">
              <p>{activePreview.description || 'No description available.'}</p>
              {activePreview.downloadUrl && activePreview.downloadUrl !== '#' ? (
                <a
                  href={activePreview.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-300 underline underline-offset-2"
                >
                  Open attached document
                </a>
              ) : (
                <p className="text-slate-500">No document link is available yet.</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-slate-400">Size: {activePreview.fileSize}</span>
              <button
                onClick={() => {
                  handleDownload(activePreview);
                  setActivePreview(null);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-black text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
