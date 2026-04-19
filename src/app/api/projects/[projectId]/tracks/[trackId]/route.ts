import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { updateTrackSchema } from '@/lib/validations';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';

export async function GET(
  req: NextRequest,
  { params }: { params: { projectId: string; trackId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = await getWorkspaceIdForTrack(params.trackId);
    if (!workspaceId) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'track:read');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const track = await prisma.track.findUnique({
      where: { id: params.trackId },
      include: {
        project: true,
        files: {
          include: { uploadedBy: { select: { id: true, name: true, image: true } } },
          orderBy: [{ category: 'asc' }, { version: 'desc' }],
        },
        collaborators: true,
        masterSplits: {
          include: { collaborator: true, approvals: true },
        },
        compositionSplits: {
          include: { collaborator: true, approvals: true },
        },
        comments: {
          include: { author: { select: { id: true, name: true, image: true } } },
          orderBy: { createdAt: 'desc' },
        },
        approvals: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        releaseMetadata: true,
        activities: {
          include: { user: { select: { id: true, name: true, image: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!track) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    return NextResponse.json(track);
  } catch (error) {
    console.error('Error fetching track:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { projectId: string; trackId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = await getWorkspaceIdForTrack(params.trackId);
    if (!workspaceId) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'track:update');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = updateTrackSchema.parse(body);

    const existingTrack = await prisma.track.findUnique({
      where: { id: params.trackId },
    });

    const track = await prisma.track.update({
      where: { id: params.trackId },
      data: validatedData,
    });

    // Create activity for status change
    if (validatedData.status && validatedData.status !== existingTrack?.status) {
      await prisma.activity.create({
        data: {
          type: 'TRACK_STATUS_CHANGED',
          userId: session.user.id,
          projectId: params.projectId,
          trackId: params.trackId,
          metadata: { from: existingTrack?.status, to: validatedData.status },
        },
      });
    } else {
      await prisma.activity.create({
        data: {
          type: 'TRACK_UPDATED',
          userId: session.user.id,
          projectId: params.projectId,
          trackId: params.trackId,
          metadata: { changes: Object.keys(validatedData) },
        },
      });
    }

    return NextResponse.json(track);
  } catch (error: any) {
    console.error('Error updating track:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { projectId: string; trackId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = await getWorkspaceIdForTrack(params.trackId);
    if (!workspaceId) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'track:delete');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    await prisma.track.delete({
      where: { id: params.trackId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting track:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
