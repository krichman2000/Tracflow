import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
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

    const hasPermission = await checkPermission(
      session.user.id,
      workspaceId,
      'export:create'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const track = await prisma.track.findUnique({
      where: { id: params.trackId },
      include: {
        project: true,
        files: {
          where: { isCurrent: true },
          include: { uploadedBy: { select: { name: true } } },
        },
        collaborators: true,
        masterSplits: { include: { collaborator: true } },
        compositionSplits: { include: { collaborator: true } },
        releaseMetadata: true,
      },
    });

    if (!track) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    // Build release packet
    const releasePacket = {
      exportedAt: new Date().toISOString(),
      metadata: {
        trackTitle: track.workingTitle,
        projectTitle: track.project.title,
        primaryArtist: track.releaseMetadata?.primaryArtist || track.project.artistName,
        featuredArtists: track.releaseMetadata?.featuredArtists || [],
        bpm: track.bpm,
        key: track.musicalKey,
        genre: track.releaseMetadata?.genre,
        language: track.releaseMetadata?.language,
        isExplicit: track.releaseMetadata?.isExplicit || false,
        releaseDate: track.releaseMetadata?.releaseDate,
        isrc: track.releaseMetadata?.isrc,
        upc: track.releaseMetadata?.upc,
      },
      credits: {
        songwriters: track.releaseMetadata?.songwriterCredits,
        producers: track.releaseMetadata?.producerCredits,
        collaborators: track.collaborators.map((c) => ({
          name: c.name,
          role: c.role,
          contributionType: c.contributionType,
        })),
      },
      splits: {
        master: track.masterSplits.map((s) => ({
          name: s.collaborator.name,
          percentage: Number(s.percentage),
          approved: s.approvalStatus === 'APPROVED',
        })),
        composition: track.compositionSplits.map((s) => ({
          name: s.collaborator.name,
          percentage: Number(s.percentage),
          approved: s.approvalStatus === 'APPROVED',
        })),
      },
      files: {
        master: track.files
          .filter((f) => f.category === 'AUDIO')
          .map((f) => ({
            fileName: f.fileName,
            version: f.version,
            uploadedBy: f.uploadedBy.name,
            storageKey: f.storageKey,
          })),
        artwork: track.files
          .filter((f) => f.category === 'ARTWORK')
          .map((f) => ({
            fileName: f.fileName,
            version: f.version,
            storageKey: f.storageKey,
          })),
        lyrics: track.files
          .filter((f) => f.category === 'LYRICS')
          .map((f) => ({
            fileName: f.fileName,
            version: f.version,
            storageKey: f.storageKey,
          })),
      },
      readiness: {
        hasArtwork: track.releaseMetadata?.hasArtwork || false,
        hasMaster: track.releaseMetadata?.hasMaster || false,
        splitsFinalized: track.releaseMetadata?.splitsFinalized || false,
        creditsCompleted: track.releaseMetadata?.creditsCompleted || false,
        hasLyrics: track.releaseMetadata?.hasLyrics || false,
      },
    };

    return NextResponse.json(releasePacket);
  } catch (error) {
    console.error('Error exporting track:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
