import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createCollaboratorSchema } from '@/lib/validations';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';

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
      'collaborator:create'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = createCollaboratorSchema.parse(body);

    const collaborator = await prisma.collaborator.create({
      data: {
        ...validatedData,
        email: validatedData.email || null,
        trackId: params.trackId,
      },
    });

    await prisma.activity.create({
      data: {
        type: 'COLLABORATOR_ADDED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: { name: collaborator.name, role: collaborator.role },
      },
    });

    return NextResponse.json(collaborator);
  } catch (error: any) {
    console.error('Error creating collaborator:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
