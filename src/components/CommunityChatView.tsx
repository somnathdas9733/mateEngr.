import React, { useState, useRef } from 'react';
import {
  Send,
  Paperclip,
  Clock,
  AlertCircle,
  FileText,
  User,
  ShieldAlert,
  Info,
  CheckCircle2,
  X,
} from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';
import {
  getUserDailyChatQuota,
  validateChatMessageSubmission,
  filterActive24hChatMessages,
} from '../utils/collegeLogic';

interface CommunityChatViewProps {
  messages: ChatMessage[];
  currentUser: UserProfile;
  onSendMessage: (text: string, file: { name: string; size_bytes: number; file_type: string } | null) => Promise<{ success: boolean; error?: string }>;
}

export const CommunityChatView: React.FC<CommunityChatViewProps> = ({
  messages,
  currentUser,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size_bytes: number;
    file_type: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter 24 hour ephemeral messages matching wireframe: 'all messages showing upto 24 hrs'
  const activeMessages = filterActive24hChatMessages(messages);
  const quota = getUserDailyChatQuota(activeMessages, currentUser.id);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 1024 * 1024; // 1 MB
    if (file.size > MAX_SIZE) {
      setErrorMessage(
        `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(2)} MB. The limit is 1 MB.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!quota.canSendFile) {
      setErrorMessage("You've reached today's one-file limit.");
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile({
      name: file.name,
      size_bytes: file.size,
      file_type: file.name.split('.').pop() || 'file',
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validate using pure logic engine
    const validation = validateChatMessageSubmission(inputText, selectedFile, quota);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please check your message and attachment.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await onSendMessage(inputText, selectedFile);
      if (!res.success) {
        setErrorMessage(res.error || "Your message couldn't be sent. Please try again.");
      } else {
        setInputText('');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Unable to send chat message:', error);
      setErrorMessage("Your message couldn't be sent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatExpiresIn = (timestamp: number) => {
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    const elapsed = Date.now() - timestamp;
    const remainingMs = twentyFourHoursMs - elapsed;
    if (remainingMs <= 0) return 'Expired';
    const hours = Math.floor(remainingMs / (60 * 60 * 1000));
    const mins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-4">
      {/* View Header with wireframe annotations */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium text-white">
              Community chat
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Campus chat. Messages are removed after 24 hours.
          </p>
        </div>

        {/* Quota meters matching wireframe note:
            'limit :- every days 5 message and one file under 1 mb' */}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <div
            className={`px-3 py-2 rounded-lg border flex items-center gap-2 ${
              quota.messagesRemaining > 0
                ? 'bg-slate-950 border-slate-800 text-slate-300'
                : 'bg-rose-950/60 border-rose-800 text-rose-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Messages: {quota.messagesRemaining}/5 left</span>
          </div>

          <div
            className={`px-3 py-2 rounded-lg border flex items-center gap-2 ${
              quota.filesRemaining > 0
                ? 'bg-slate-950 border-slate-800 text-slate-300'
                : 'bg-rose-950/60 border-rose-800 text-rose-300'
            }`}
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>File: {quota.filesRemaining}/1 left (&lt;1MB)</span>
          </div>
        </div>
      </div>

      {/* Wireframe rules banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300 flex items-start gap-3">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-medium text-white">Community rules and privacy</span>
          <p className="text-slate-400 text-sm">
            1. All messages are automatically deleted after 24 hours.
            2. Anti-spam throttle: strictly 5 messages &amp; 1 document (&lt;1MB) per user daily.
            3. Peer identities are protected as anonymous student handles.
          </p>
        </div>
      </div>

      {/* Chat Window matching wireframe Image 5 */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 sm:p-6 flex flex-col h-[520px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {activeMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
              <Clock className="w-6 h-6 mb-3 text-slate-500" />
              <p className="text-base font-medium text-slate-200">No recent community messages</p>
              <p className="text-sm">Send the first message</p>
            </div>
          ) : (
            activeMessages.map((msg) => {
              const isYou = msg.sender_id === currentUser.id || msg.is_user;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isYou ? 'items-end' : 'items-start'}`}
                >
                  {/* Sender label matching wireframe: 'unknown' on left vs 'you' on right */}
                  <div className="flex items-center gap-2 mb-1 px-1 text-xs text-slate-400">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-300">
                      {isYou ? 'you' : msg.sender_name || 'unknown'}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-xs text-slate-400">
                      expires in {formatExpiresIn(msg.timestamp)}
                    </span>
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] sm:max-w-[70%] p-3 sm:p-4 rounded-xl text-sm leading-relaxed border ${
                      isYou
                        ? 'bg-blue-500 text-black border-blue-500 rounded-tr-sm'
                        : 'bg-slate-800 text-slate-100 border-slate-700 rounded-tl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Attached file if present */}
                    {msg.file_attachment && (
                      <div
                        className={`mt-3 p-2 rounded-lg flex items-center justify-between gap-3 text-sm border ${
                          isYou
                            ? 'bg-black/10 border-black/20 text-black'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 shrink-0" />
                          <span className="truncate">{msg.file_attachment.name}</span>
                        </div>
                        <span className="text-xs shrink-0 opacity-80">
                          {(msg.file_attachment.size_bytes / 1024).toFixed(1)} KB
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Error notice if validation fails */}
        {errorMessage && (
          <div className="mt-3 p-3 rounded-lg bg-rose-950/60 border border-rose-900 text-rose-300 text-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Selected file preview */}
        {selectedFile && (
          <div className="mt-3 p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 truncate">
              <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono truncate">{selectedFile.name}</span>
              <span className="text-xs text-slate-400">
                ({(selectedFile.size_bytes / 1024).toFixed(1)} KB)
              </span>
            </div>
            <button
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="p-1 rounded hover:bg-slate-800 text-slate-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Input Bar matching wireframe: '+ type your message ->' */}
        <form onSubmit={handleSend} className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2">
          {/* File attachment button '+' */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!quota.canSendFile || isSubmitting}
            className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            title="Attach a file under 1 MB"
            aria-label="Attach file under 1MB"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Text Input matching '+ type your message' */}
          <input
            type="text"
            placeholder={
              quota.canSendMessage
                ? 'Message'
                : 'Daily message limit reached'
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={!quota.canSendMessage || isSubmitting}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />

          {/* Send Button matching '->' in wireframe */}
          <button
            type="submit"
            disabled={(!inputText.trim() && !selectedFile) || !quota.canSendMessage || isSubmitting}
            className="w-10 h-10 rounded-lg bg-blue-500 hover:bg-blue-400 text-black flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            aria-label={isSubmitting ? 'Sending message' : 'Send message'}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
