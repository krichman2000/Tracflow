import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';

export async function PUT(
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

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'split:update');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const { masterSplits, compositionSplits } = body;

    // Validate master splits total
    if (masterSplits?.length > 0) {
      const masterTotal = masterSplits.reduce(
        (sum: number, s: { percentage: number }) => sum + s.percentage,
        0
      );
      if (Math.abs(masterTotal - 100) > 0.01) {
        return NextResponse.json(
          { error: 'Master splits must total 100%' },
          { status: 400 }
        );
      }
    }

    // Validate composition splits total
    if (compositionSplits?.length > 0) {
      const compTotal = compositionSplits.reduce(
        (sum: number, s: { percentage: number }) => sum + s.percentage,
        0
      );
      if (Math.abs(compTotal - 100) > 0.01) {
        return NextResponse.json(
          { error: 'Composition splits must total 100%' },
          { status: 400 }
        );
      }
    }

    // Get existing splits for audit logging
    const existingMasterSplits = await prisma.masterSplit.findMany({
      where: { trackId: params.trackId },
    });
    const existingCompSplits = await prisma.compositionSplit.findMany({
      where: { trackId: params.trackId },
    });

    // Update master splits
    await prisma.masterSplit.deleteMany({ where: { trackId: params.trackId } });
    if (masterSplits?.length > 0) {
      await prisma.masterSplit.createMany({
        data: masterSplits.map((s: { collaboratorId: string; percentage: number }) => ({
          trackId: params.trackId,
          collaboratorId: s.collaboratorId,
          percentage: s.percentage,
          approvalStatus: 'PENDING',
        })),
      });

      // Create audit log for master splits
      for (const split of masterSplits) {
        const existingSplit = existingMasterSplits.find(
          (e) => e.collaboratorId === split.collaboratorId
        );
        await prisma.splitAuditLog.create({
          data: {
            masterSplitId: null, // We can't link to the new split ID easily here
            action: existingSplit ? 'UPDATED' : 'CREATED',
            oldValue: existingSplit ? { percentage: Number(existingSplit.percentage) } : undefined,
            newValue: { percentage: split.percentage },
            changedBy: session.user.id,
          },
        });
      }
    }

    // Update composition splits
    await prisma.compositionSplit.deleteMany({ where: { trackId: params.trackId } });
    if (compositionSplits?.length > 0) {
      await prisma.compositionSplit.createMany({
        data: compositionSplits.map((s: { collaboratorId: string; percentage: number }) => ({
          trackId: params.trackId,
          collaboratorId: s.collaboratorId,
          percentage: s.percentage,
          approvalStatus: 'PENDING',
        })),
      });
    }

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'SPLIT_UPDATED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: {
          masterCount: masterSplits?.length || 0,
          compositionCount: compositionSplits?.length || 0,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating splits:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
