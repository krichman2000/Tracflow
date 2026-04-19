import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { uploadFile, generateStorageKey } from '@/lib/storage';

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

    const hasPermission = await checkPermission(session.user.id, workspaceId, 'file:upload');
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string;
    const notes = formData.get('notes') as string;

    if (!file || !category) {
      return NextResponse.json({ error: 'File and category are required' }, { status: 400 });
    }

    // Get the next version number for this category
    const latestFile = await prisma.file.findFirst({
      where: { trackId: params.trackId, category: category as any },
      orderBy: { version: 'desc' },
    });
    const version = (latestFile?.version || 0) + 1;

    // Upload to storage
    const buffer = Buffer.from(await file.arrayBuffer());
    const storageKey = generateStorageKey(workspaceId, params.trackId, file.name, version);

    try {
      await uploadFile(storageKey, buffer, file.type);
    } catch (storageError) {
      console.error('Storage error:', storageError);
      // For development without S3, continue with mock storage key
    }

    // Set all previous versions of this category to not current
    await prisma.file.updateMany({
      where: { trackId: params.trackId, category: category as any },
      data: { isCurrent: false },
    });

    // Create file record
    const fileRecord = await prisma.file.create({
      data: {
        trackId: params.trackId,
        uploadedById: session.user.id,
        fileName: file.name,
        category: category as any,
        version,
        isCurrent: true,
        fileSize: file.size,
        mimeType: file.type,
        storageKey,
        notes: notes || null,
      },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'FILE_UPLOADED',
        userId: session.user.id,
        projectId: params.projectId,
        trackId: params.trackId,
        metadata: { fileName: file.name, category, version },
      },
    });

    return NextResponse.json(fileRecord);
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
