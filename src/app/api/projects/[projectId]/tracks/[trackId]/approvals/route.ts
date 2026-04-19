import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { submitApprovalSchema } from '@/lib/validations';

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
      'approval:submit'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = submitApprovalSchema.parse(body);

    // Upsert approval (one per user per track)
    const approval = await prisma.approval.upsert({
      where: {
        trackId_userId: {
          trackId: params.trackId,
          userId: session.user.id,
        },
      },
      create: {
        trackId: params.trackId,
        userId: session.user.id,
        status: validatedData.status,
        notes: validatedData.notes || null,
      },
      update: {
        status: validatedData.status,
        notes: validatedData.notes || null,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'APPROVAL_SUBMITTED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: { status: validatedData.status },
      },
    });

    return NextResponse.json(approval);
  } catch (error: any) {
    console.error('Error submitting approval:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
