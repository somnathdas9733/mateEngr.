export type Role = 'student' | 'teacher';

export interface UserProfile {
  id: string;
  name: string;
  rollOrId: string;
  branchOrDept: string;
  role: Role;
  avatarUrl?: string;
  semester?: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  credits: number;
  instructor: string;
  room: string;
  syllabus: {
    unit: string;
    title: string;
    topics: string[];
  }[];
  marksDivision: {
    internal: number; // e.g. 30
    midsem: number;   // e.g. 20
    endsem: number;   // e.g. 50
    lab: number;      // e.g. 25
    maxMarks: number; // 100 or 125
  };
  currentScore?: {
    internalObtained: number;
    midsemObtained: number;
    projectedGrade: string;
  };
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  subject: string;
  teacherName: string;
  roomNo: string;
  timeDuration: string;
  slotType: 'Lecture' | 'Lab' | 'Tutorial';
}

export interface MissedClassDetail {
  id: string;
  dateStr: string; // 'YYYY-MM-DD'
  subject: string;
  teacherName: string;
  timeDuration: string;
  roomNo: string;
  reason?: string;
  status: 'unexcused' | 'medical' | 'college-duty';
}

export interface AttendanceRecord {
  dateStr: string; // e.g. '2026-10-08'
  missedCount: number;
  classesMissed: MissedClassDetail[];
  notes?: string;
}

export interface CollegeHoliday {
  dateStr: string;
  name: string;
  type: 'Gazetted' | 'Restricted' | 'Semester Break' | 'Exam Preparation';
  description: string;
}

export interface StudyMaterial {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  fileType: 'pdf' | 'notes' | 'slides' | 'pyq';
  fileSize: string;
  uploadedBy: string;
  uploadDate: string;
  downloadUrl: string;
  description: string;
}

export interface Notice {
  id: string;
  title: string;
  date: string;
  category: 'Academic' | 'Examination' | 'Placement' | 'Events' | 'Fee & Scholarship';
  priority: 'High' | 'Normal' | 'Urgent';
  department: string;
  content: string;
  author: string;
  attachmentName?: string;
}

export interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  is_user: boolean;
  text: string;
  timestamp: number; // epoch milliseconds or seconds
  file_attachment?: {
    name: string;
    size_bytes: number;
    file_type: string;
  };
}

export interface EasyFindItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Room / Lab' | 'Faculty' | 'Administrative' | 'Resource / Facility';
  location: string;
  description: string;
  contact?: string;
}
