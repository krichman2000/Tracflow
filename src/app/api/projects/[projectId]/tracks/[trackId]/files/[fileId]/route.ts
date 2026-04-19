import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { deleteFile } from '@/lib/storage';

export async function PATCH(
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

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'file:upload');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();

    if (body.isCurrent) {
      const file = await prisma.file.findUnique({ where: { id: params.fileId } });
      if (!file) {
        return NextResponse.json({ error: 'File not found' }, { status: 404 });
      }

      // Set all other files of the same category to not current
      await prisma.file.updateMany({
        where: {
          trackId: params.trackId,
          category: file.category,
          id: { not: params.fileId },
        },
        data: { isCurrent: false },
      });
    }

    const updatedFile = await prisma.file.update({
      where: { id: params.fileId },
      data: body,
    });

    return NextResponse.json(updatedFile);
  } catch (error) {
    console.error('Error updating file:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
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

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'file:delete');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const file = await prisma.file.findUnique({ where: { id: params.fileId } });
    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Delete from storage
    try {
      await deleteFile(file.storageKey);
    } catch (error) {
      console.error('Error deleting from storage:', error);
    }

    // Delete from database
    await prisma.file.delete({ where: { id: params.fileId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
