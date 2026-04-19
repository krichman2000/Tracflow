import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { extractMentions } from '@/lib/utils';

export async function POST(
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

    const hasPermission = await checkPermission(
      session.user.id,
      workspaceId,
      'comment:create'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const mentions = extractMentions(content);

    const comment = await prisma.comment.create({
      data: {
        content,
        authorId: session.user.id,
        trackId: params.trackId,
        mentions,
      },
      include: {
        author: { select: { id: true, name: true, image: true } },
      },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'COMMENT_ADDED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: { preview: content.slice(0, 100) },
      },
    });

    return NextResponse.json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
