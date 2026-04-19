import { describe, it, expect } from 'vitest';
import {
  signUpSchema,
  signInSchema,
  createProjectSchema,
  createTrackSchema,
  updateSplitsSchema,
  createCollaboratorSchema,
} from '../validations';

describe('signUpSchema', () => {
  it('should validate valid signup data', () => {
    const result = signUpSchema.safeParse({
      name: 'Nova Chen',
      email: 'nova@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('should reject short name', () => {
    const result = signUpSchema.safeParse({
      name: 'N',
      email: 'nova@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject invalid email', () => {
    const result = signUpSchema.safeParse({
      name: 'Nova Chen',
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject short password', () => {
    const result = signUpSchema.safeParse({
      name: 'Nova Chen',
      email: 'nova@example.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });
});

describe('signInSchema', () => {
  it('should validate valid signin data', () => {
    const result = signInSchema.safeParse({
      email: 'nova@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('should reject missing password', () => {
    const result = signInSchema.safeParse({
      email: 'nova@example.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('createProjectSchema', () => {
  it('should validate valid project data', () => {
    const result = createProjectSchema.safeParse({
      title: 'Summer EP',
      artistName: 'Nova Chen',
      status: 'IN_PROGRESS',
    });
    expect(result.success).toBe(true);
  });

  it('should require title', () => {
    const result = createProjectSchema.safeParse({
      artistName: 'Nova Chen',
    });
    expect(result.success).toBe(false);
  });

  it('should accept minimal data', () => {
    const result = createProjectSchema.safeParse({
      title: 'Untitled',
    });
    expect(result.success).toBe(true);
  });
});

describe('createTrackSchema', () => {
  it('should validate valid track data', () => {
    const result = createTrackSchema.safeParse({
      workingTitle: 'Digital Sunrise',
      bpm: 128,
      musicalKey: 'A Minor',
      tags: ['electronic', 'ambient'],
    });
    expect(result.success).toBe(true);
  });

  it('should require working title', () => {
    const result = createTrackSchema.safeParse({
      bpm: 128,
    });
    expect(result.success).toBe(false);
  });

  it('should validate BPM range', () => {
    const result = createTrackSchema.safeParse({
      workingTitle: 'Test',
      bpm: 1000,
    });
    expect(result.success).toBe(false);
  });
});

describe('updateSplitsSchema', () => {
  it('should validate splits that total 100%', () => {
    const result = updateSplitsSchema.safeParse({
      splits: [
        { collaboratorId: '1', percentage: 60 },
        { collaboratorId: '2', percentage: 40 },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('should reject splits that do not total 100%', () => {
    const result = updateSplitsSchema.safeParse({
      splits: [
        { collaboratorId: '1', percentage: 60 },
        { collaboratorId: '2', percentage: 30 },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('should handle empty splits', () => {
    const result = updateSplitsSchema.safeParse({
      splits: [],
    });
    expect(result.success).toBe(false);
  });
});

describe('createCollaboratorSchema', () => {
  it('should validate valid collaborator', () => {
    const result = createCollaboratorSchema.safeParse({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      role: 'PRODUCER',
      contributionType: 'Production',
    });
    expect(result.success).toBe(true);
  });

  it('should require name', () => {
    const result = createCollaboratorSchema.safeParse({
      email: 'alex@example.com',
      role: 'PRODUCER',
    });
    expect(result.success).toBe(false);
  });

  it('should validate role enum', () => {
    const result = createCollaboratorSchema.safeParse({
      name: 'Alex Rivera',
      role: 'INVALID_ROLE',
    });
    expect(result.success).toBe(false);
  });

  it('should allow empty email', () => {
    const result = createCollaboratorSchema.safeParse({
      name: 'Alex Rivera',
      email: '',
      role: 'PRODUCER',
    });
    expect(result.success).toBe(true);
  });
});
