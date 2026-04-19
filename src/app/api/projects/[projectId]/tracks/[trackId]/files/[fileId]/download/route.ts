import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { getSignedDownloadUrl } from '@/lib/storage';

export async function GET(
  req: NextRequest,
  { params }: { params: { projectId: string; trackId: string; fileId: string } }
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
      'file:download'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const file = await prisma.file.findUnique({
      where: { id: params.fileId },
    });

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    try {
      const url = await getSignedDownloadUrl(file.storageKey);
      return NextResponse.json({ url });
    } catch (error) {
      // For development without S3, return a placeholder URL
      console.error('Storage error:', error);
      return NextResponse.json({
        url: '#',
        message: 'Storage not configured. File download unavailable.',
      });
    }
  } catch (error) {
    console.error('Error getting download URL:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
