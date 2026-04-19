import { WorkspaceRole } from '@prisma/client';
import prisma from './prisma';

type Permission =
  | 'workspace:read'
  | 'workspace:update'
  | 'workspace:delete'
  | 'workspace:invite'
  | 'workspace:manage_members'
  | 'project:create'
  | 'project:read'
  | 'project:update'
  | 'project:delete'
  | 'track:create'
  | 'track:read'
  | 'track:update'
  | 'track:delete'
  | 'file:upload'
  | 'file:download'
  | 'file:delete'
  | 'collaborator:create'
  | 'collaborator:update'
  | 'collaborator:delete'
  | 'split:update'
  | 'split:approve'
  | 'comment:create'
  | 'comment:delete'
  | 'approval:submit'
  | 'release:update'
  | 'export:create';

const ROLE_PERMISSIONS: Record<WorkspaceRole, Permission[]> = {
  OWNER: [
    'workspace:read',
    'workspace:update',
    'workspace:delete',
    'workspace:invite',
    'workspace:manage_members',
    'project:create',
    'project:read',
    'project:update',
    'project:delete',
    'track:create',
    'track:read',
    'track:update',
    'track:delete',
    'file:upload',
    'file:download',
    'file:delete',
    'collaborator:create',
    'collaborator:update',
    'collaborator:delete',
    'split:update',
    'split:approve',
    'comment:create',
    'comment:delete',
    'approval:submit',
    'release:update',
    'export:create',
  ],
  ADMIN: [
    'workspace:read',
    'workspace:update',
    'workspace:invite',
    'workspace:manage_members',
    'project:create',
    'project:read',
    'project:update',
    'project:delete',
    'track:create',
    'track:read',
    'track:update',
    'track:delete',
    'file:upload',
    'file:download',
    'file:delete',
    'collaborator:create',
    'collaborator:update',
    'collaborator:delete',
    'split:update',
    'split:approve',
    'comment:create',
    'comment:delete',
    'approval:submit',
    'release:update',
    'export:create',
  ],
  CONTRIBUTOR: [
    'workspace:read',
    'project:create',
    'project:read',
    'project:update',
    'track:create',
    'track:read',
    'track:update',
    'file:upload',
    'file:download',
    'collaborator:create',
    'collaborator:update',
    'split:approve',
    'comment:create',
    'approval:submit',
    'release:update',
    'export:create',
  ],
  VIEWER: [
    'workspace:read',
    'project:read',
    'track:read',
    'file:download',
    'comment:create',
  ],
};

export function hasPermission(role: WorkspaceRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export async function getUserWorkspaceRole(
  userId: string,
  workspaceId: string
): Promise<WorkspaceRole | null> {
  const member = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  });

  return member?.role ?? null;
}

export async function checkPermission(
  userId: string,
  workspaceId: string,
  permission: Permission
): Promise<boolean> {
  const role = await getUserWorkspaceRole(userId, workspaceId);
  if (!role) return false;
  return hasPermission(role, permission);
}

export async function requirePermission(
  userId: string,
  workspaceId: string,
  permission: Permission
): Promise<void> {
  const allowed = await checkPermission(userId, workspaceId, permission);
  if (!allowed) {
    throw new Error('Permission denied');
  }
}

export async function getWorkspaceIdForProject(projectId: string): Promise<string | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { workspaceId: true },
  });
  return project?.workspaceId ?? null;
}

export async function getWorkspaceIdForTrack(trackId: string): Promise<string | null> {
  const track = await prisma.track.findUnique({
    where: { id: trackId },
    include: { project: { select: { workspaceId: true } } },
  });
  return track?.project.workspaceId ?? null;
}
