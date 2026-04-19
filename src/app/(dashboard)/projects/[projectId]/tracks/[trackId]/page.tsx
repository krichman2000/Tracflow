import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForTrack } from '@/lib/permissions';
import { TrackHeader } from '@/components/tracks/track-header';
import { TrackFiles } from '@/components/tracks/track-files';
import { TrackCollaborators } from '@/components/tracks/track-collaborators';
import { TrackSplits } from '@/components/tracks/track-splits';
import { TrackComments } from '@/components/tracks/track-comments';
import { TrackRelease } from '@/components/tracks/track-release';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

async function getTrack(trackId: string, userId: string) {
  const workspaceId = await getWorkspaceIdForTrack(trackId);
  if (!workspaceId) return null;

  const hasPermission = await checkPermission(userId, workspaceId, 'track:read');
  if (!hasPermission) return null;

  return prisma.track.findUnique({
    where: { id: trackId },
    include: {
      project: true,
      files: {
        include: {
          uploadedBy: { select: { id: true, name: true, image: true } },
          comments: {
            include: { author: { select: { id: true, name: true, image: true } } },
          },
        },
        orderBy: [{ category: 'asc' }, { version: 'desc' }],
      },
      collaborators: true,
      masterSplits: {
        include: {
          collaborator: true,
          approvals: { include: { user: true } },
        },
      },
      compositionSplits: {
        include: {
          collaborator: true,
          approvals: { include: { user: true } },
        },
      },
      comments: {
        include: { author: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: 'desc' },
      },
      approvals: {
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      releaseMetadata: true,
    },
  });
}

export default async function TrackDetailPage({
  params,
}: {
  params: { projectId: string; trackId: string };
}) {
  const session = await getSession();
  if (!session?.user?.id) return null;

  const track = await getTrack(params.trackId, session.user.id);
  if (!track) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <TrackHeader track={track} projectId={params.projectId} />

      <Tabs defaultValue="files" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="collaborators">Collaborators</TabsTrigger>
          <TabsTrigger value="splits">Splits</TabsTrigger>
          <TabsTrigger value="release">Release</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>

        <TabsContent value="files">
          <TrackFiles
            trackId={track.id}
            projectId={params.projectId}
            files={track.files}
          />
        </TabsContent>

        <TabsContent value="collaborators">
          <TrackCollaborators
            trackId={track.id}
            projectId={params.projectId}
            collaborators={track.collaborators}
          />
        </TabsContent>

        <TabsContent value="splits">
          <TrackSplits
            trackId={track.id}
            projectId={params.projectId}
            collaborators={track.collaborators}
            masterSplits={track.masterSplits}
            compositionSplits={track.compositionSplits}
          />
        </TabsContent>

        <TabsContent value="release">
          <TrackRelease
            trackId={track.id}
            projectId={params.projectId}
            releaseMetadata={track.releaseMetadata}
            files={track.files}
            collaborators={track.collaborators}
            masterSplits={track.masterSplits}
            compositionSplits={track.compositionSplits}
          />
        </TabsContent>

        <TabsContent value="comments">
          <TrackComments
            trackId={track.id}
            projectId={params.projectId}
            comments={track.comments}
            approvals={track.approvals}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
