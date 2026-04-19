import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createTrackSchema } from '@/lib/validations';
import { checkPermission, getWorkspaceIdForProject } from '@/lib/permissions';

export async function GET(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = await getWorkspaceIdForProject(params.projectId);
    if (!workspaceId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'track:read');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const tracks = await prisma.track.findMany({
      where: { projectId: params.projectId },
      include: {
        files: { where: { isCurrent: true } },
        collaborators: true,
        releaseMetadata: true,
        _count: { select: { files: true, collaborators: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(tracks);
  } catch (error) {
    console.error('Error fetching tracks:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = await getWorkspaceIdForProject(params.projectId);
    if (!workspaceId) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'track:create');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = createTrackSchema.parse(body);

    const track = await prisma.track.create({
      data: {
        ...validatedData,
        projectId: params.projectId,
      },
    });

    // Create release metadata record
    await prisma.releaseMetadata.create({
      data: { trackId: track.id },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'TRACK_CREATED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: track.id,
        metadata: { title: track.workingTitle },
      },
    });

    return NextResponse.json(track);
  } catch (error: any) {
    console.error('Error creating track:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
