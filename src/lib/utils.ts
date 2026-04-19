import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function extractMentions(text: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const matches = text.match(mentionRegex);
  return matches ? matches.map((m) => m.slice(1)) : [];
}

export const STATUS_COLORS: Record<string, string> = {
  IDEA: 'bg-gray-100 text-gray-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  REVIEW: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  RELEASE_PREP: 'bg-purple-100 text-purple-800',
  RELEASED: 'bg-emerald-100 text-emerald-800',
};

export const STATUS_LABELS: Record<string, string> = {
  IDEA: 'Idea',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'Review',
  APPROVED: 'Approved',
  RELEASE_PREP: 'Release Prep',
  RELEASED: 'Released',
};

export const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Owner',
  ADMIN: 'Admin',
  CONTRIBUTOR: 'Contributor',
  VIEWER: 'Viewer',
};

export const COLLABORATOR_ROLE_LABELS: Record<string, string> = {
  ARTIST: 'Artist',
  PRODUCER: 'Producer',
  SONGWRITER: 'Songwriter',
  ENGINEER: 'Engineer',
  FEATURED_ARTIST: 'Featured Artist',
  MANAGER: 'Manager',
  OTHER: 'Other',
};

export const FILE_CATEGORY_LABELS: Record<string, string> = {
  AUDIO: 'Audio',
  LYRICS: 'Lyrics',
  ARTWORK: 'Artwork',
  DOCUMENT: 'Document',
};

export const MUSICAL_KEYS = [
  'C Major', 'C Minor', 'C# Major', 'C# Minor',
  'D Major', 'D Minor', 'D# Major', 'D# Minor',
  'E Major', 'E Minor',
  'F Major', 'F Minor', 'F# Major', 'F# Minor',
  'G Major', 'G Minor', 'G# Major', 'G# Minor',
  'A Major', 'A Minor', 'A# Major', 'A# Minor',
  'B Major', 'B Minor',
];

export const GENRES = [
  'Pop', 'Hip-Hop', 'R&B', 'Electronic', 'Rock', 'Alternative',
  'Indie', 'Jazz', 'Classical', 'Country', 'Folk', 'Latin',
  'Reggae', 'Soul', 'Funk', 'Ambient', 'Lo-Fi', 'Other',
];

export const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Portuguese',
  'Italian', 'Japanese', 'Korean', 'Chinese', 'Other',
];
