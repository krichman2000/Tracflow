import { describe, it, expect } from 'vitest';
import {
  cn,
  slugify,
  getInitials,
  extractMentions,
  formatFileSize,
} from '../utils';

describe('cn (classnames)', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('should handle conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('should merge tailwind classes correctly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });
});

describe('slugify', () => {
  it('should convert text to slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('should remove special characters', () => {
    expect(slugify("Nova's Studio!")).toBe('novas-studio');
  });

  it('should handle multiple spaces', () => {
    expect(slugify('Summer   EP   2024')).toBe('summer-ep-2024');
  });
});

describe('getInitials', () => {
  it('should get initials from full name', () => {
    expect(getInitials('Nova Chen')).toBe('NC');
  });

  it('should handle single name', () => {
    expect(getInitials('Nova')).toBe('N');
  });

  it('should limit to 2 characters', () => {
    expect(getInitials('Nova Chen Smith')).toBe('NC');
  });
});

describe('extractMentions', () => {
  it('should extract mentions from text', () => {
    expect(extractMentions('Hey @alex check this out')).toEqual(['alex']);
  });

  it('should extract multiple mentions', () => {
    expect(extractMentions('@nova and @alex should review')).toEqual(['nova', 'alex']);
  });

  it('should return empty array when no mentions', () => {
    expect(extractMentions('No mentions here')).toEqual([]);
  });
});

describe('formatFileSize', () => {
  it('should format bytes', () => {
    expect(formatFileSize(500)).toBe('500 Bytes');
  });

  it('should format kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1 KB');
  });

  it('should format megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1 MB');
  });

  it('should format gigabytes', () => {
    expect(formatFileSize(1073741824)).toBe('1 GB');
  });

  it('should handle 0 bytes', () => {
    expect(formatFileSize(0)).toBe('0 Bytes');
  });
});
