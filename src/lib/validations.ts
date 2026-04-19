import { z } from 'zod';

// Auth schemas
export const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const magicLinkSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Workspace schemas
export const createWorkspaceSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  description: z.string().max(500).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['ADMIN', 'CONTRIBUTOR', 'VIEWER']),
});

// Project schemas
export const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  artistName: z.string().max(200).optional(),
  status: z.enum(['IDEA', 'IN_PROGRESS', 'REVIEW', 'APPROVED', 'RELEASE_PREP', 'RELEASED']).optional(),
  notes: z.string().max(5000).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

// Track schemas
export const createTrackSchema = z.object({
  workingTitle: z.string().min(1, 'Title is required').max(200),
  bpm: z.number().int().min(1).max(999).optional().nullable(),
  musicalKey: z.string().max(20).optional().nullable(),
  tags: z.array(z.string()).optional(),
  mood: z.string().max(100).optional().nullable(),
  status: z.enum(['IDEA', 'IN_PROGRESS', 'REVIEW', 'APPROVED', 'RELEASE_PREP', 'RELEASED']).optional(),
});

export const updateTrackSchema = createTrackSchema.partial();

// File schemas
export const uploadFileSchema = z.object({
  fileName: z.string().min(1),
  category: z.enum(['AUDIO', 'LYRICS', 'ARTWORK', 'DOCUMENT']),
  notes: z.string().max(1000).optional(),
});

// Collaborator schemas
export const createCollaboratorSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  email: z.string().email().optional().or(z.literal('')),
  role: z.enum(['ARTIST', 'PRODUCER', 'SONGWRITER', 'ENGINEER', 'FEATURED_ARTIST', 'MANAGER', 'OTHER']),
  contributionType: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
});

export const updateCollaboratorSchema = createCollaboratorSchema.partial();

// Split schemas
export const splitSchema = z.object({
  collaboratorId: z.string().min(1),
  percentage: z.number().min(0).max(100),
});

export const updateSplitsSchema = z.object({
  splits: z.array(splitSchema),
}).refine(
  (data) => {
    const total = data.splits.reduce((sum, s) => sum + s.percentage, 0);
    return Math.abs(total - 100) < 0.01;
  },
  { message: 'Split percentages must total exactly 100%' }
);

// Comment schemas
export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(5000),
  projectId: z.string().optional(),
  trackId: z.string().optional(),
  fileId: z.string().optional(),
});

// Approval schemas
export const submitApprovalSchema = z.object({
  status: z.enum(['APPROVED', 'CHANGES_REQUESTED']),
  notes: z.string().max(2000).optional(),
});

// Release metadata schemas
export const updateReleaseMetadataSchema = z.object({
  primaryArtist: z.string().max(200).optional().nullable(),
  featuredArtists: z.array(z.string()).optional(),
  songwriterCredits: z.string().max(2000).optional().nullable(),
  producerCredits: z.string().max(2000).optional().nullable(),
  isExplicit: z.boolean().optional(),
  genre: z.string().max(100).optional().nullable(),
  language: z.string().max(50).optional().nullable(),
  releaseDate: z.string().optional().nullable(),
  isrc: z.string().max(20).optional().nullable(),
  upc: z.string().max(20).optional().nullable(),
  hasArtwork: z.boolean().optional(),
  hasMaster: z.boolean().optional(),
  splitsFinalized: z.boolean().optional(),
  creditsCompleted: z.boolean().optional(),
  hasLyrics: z.boolean().optional(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateTrackInput = z.infer<typeof createTrackSchema>;
export type UpdateTrackInput = z.infer<typeof updateTrackSchema>;
export type CreateCollaboratorInput = z.infer<typeof createCollaboratorSchema>;
export type UpdateCollaboratorInput = z.infer<typeof updateCollaboratorSchema>;
export type UpdateSplitsInput = z.infer<typeof updateSplitsSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type SubmitApprovalInput = z.infer<typeof submitApprovalSchema>;
export type UpdateReleaseMetadataInput = z.infer<typeof updateReleaseMetadataSchema>;
