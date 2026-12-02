import { ChatMessage } from '../types';

export interface MissedIntensityInfo {
  level: 0 | 1 | 2 | 3;
  label: string;
  circleClass: string;
}

export function getMissedIntensityInfo(missedCount: number): MissedIntensityInfo {
  if (missedCount <= 0) {
    return {
      level: 0,
      label: 'No absences',
      circleClass: 'text-slate-300 hover:bg-slate-800/80 border border-slate-800/60',
    };
  }
  if (missedCount === 1) {
    return {
      level: 1,
      label: '1 miss',
      circleClass: 'bg-rose-950 border border-rose-500/60 text-rose-200 font-semibold',
    };
  }
  if (missedCount === 2) {
    return {
      level: 2,
      label: '2 misses',
      circleClass: 'bg-red-800 border border-red-500 text-red-100 font-bold',
    };
  }
  return {
    level: 3,
    label: '3+ misses',
    circleClass:
      'bg-red-600 border border-red-300 text-white font-bold ring-2 ring-red-500/40',
  };
}

export interface SafeBunkResult {
  isSafe: boolean;
  percentage: number;
  safeBunks: number;
  classesNeeded: number;
}

export function calculateSafeBunks(
  totalClassesHeld: number,
  attendedClasses: number,
  targetRatio = 0.75
): SafeBunkResult {
  if (totalClassesHeld <= 0) {
    return { isSafe: true, percentage: 100, safeBunks: 0, classesNeeded: 0 };
  }

  const ratio = attendedClasses / totalClassesHeld;
  const percentage = Math.round(ratio * 1000) / 10;

  if (ratio >= targetRatio) {
    const safeBunks = Math.max(
      0,
      Math.floor(attendedClasses / targetRatio - totalClassesHeld)
    );
    return { isSafe: true, percentage, safeBunks, classesNeeded: 0 };
  }

  const classesNeeded = Math.max(
    1,
    Math.ceil(
      (targetRatio * totalClassesHeld - attendedClasses) / (1 - targetRatio)
    )
  );
  return { isSafe: false, percentage, safeBunks: 0, classesNeeded };
}

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
export const DAILY_MESSAGE_LIMIT = 5;
export const DAILY_FILE_LIMIT = 1;
export const MAX_CHAT_FILE_BYTES = 1024 * 1024;

export function filterActive24hChatMessages(
  messages: ChatMessage[],
  nowMs: number = Date.now()
): ChatMessage[] {
  return messages.filter((msg) => nowMs - msg.timestamp < TWENTY_FOUR_HOURS_MS);
}

export interface DailyChatQuota {
  messagesUsed: number;
  messagesRemaining: number;
  filesUsed: number;
  filesRemaining: number;
  canSendMessage: boolean;
  canSendFile: boolean;
}

export function getUserDailyChatQuota(
  activeMessages: ChatMessage[],
  userId: string
): DailyChatQuota {
  const userMsgs = activeMessages.filter((m) => m.sender_id === userId);
  const messagesUsed = userMsgs.length;
  const filesUsed = userMsgs.filter((m) => Boolean(m.file_attachment)).length;

  const messagesRemaining = Math.max(0, DAILY_MESSAGE_LIMIT - messagesUsed);
  const filesRemaining = Math.max(0, DAILY_FILE_LIMIT - filesUsed);

  return {
    messagesUsed,
    messagesRemaining,
    filesUsed,
    filesRemaining,
    canSendMessage: messagesRemaining > 0,
    canSendFile: filesRemaining > 0,
  };
}

export function validateChatMessageSubmission(
  text: string,
  file: { name: string; size_bytes: number; file_type: string } | null,
  quota: DailyChatQuota
): { valid: boolean; error?: string } {
  if (!quota.canSendMessage) {
    return {
      valid: false,
      error: 'Daily message limit reached (5 messages per 24 hours).',
    };
  }

  if (!text.trim() && !file) {
    return {
      valid: false,
      error: 'Please enter a message or attach a file.',
    };
  }

  if (file) {
    if (!quota.canSendFile) {
      return {
        valid: false,
        error: 'Daily file limit reached (1 file per 24 hours).',
      };
    }
    if (file.size_bytes > MAX_CHAT_FILE_BYTES) {
      return {
        valid: false,
        error: 'Attachment exceeds the strict 1 MB size limit.',
      };
    }
  }

  return { valid: true };
}
