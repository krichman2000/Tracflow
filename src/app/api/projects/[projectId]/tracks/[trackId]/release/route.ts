import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { updateReleaseMetadataSchema } from '@/lib/validations';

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

    const hasPermission = await checkPermission(
      session.user.id,
      workspaceId,
      'release:update'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = updateReleaseMetadataSchema.parse(body);

    const releaseMetadata = await prisma.releaseMetadata.upsert({
      where: { trackId: params.trackId },
      create: {
        trackId: params.trackId,
        ...validatedData,
        releaseDate: validatedData.releaseDate ? new Date(validatedData.releaseDate) : null,
      },
      update: {
        ...validatedData,
        releaseDate: validatedData.releaseDate ? new Date(validatedData.releaseDate) : null,
      },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'RELEASE_METADATA_UPDATED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: { changes: Object.keys(validatedData) },
      },
    });

    return NextResponse.json(releaseMetadata);
  } catch (error: any) {
    console.error('Error updating release metadata:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
