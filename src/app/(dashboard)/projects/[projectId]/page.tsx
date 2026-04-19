import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { checkPermission, getWorkspaceIdForProject } from '@/lib/permissions';
import { ProjectHeader } from '@/components/projects/project-header';
import { TrackList } from '@/components/projects/track-list';
import { ProjectActivity } from '@/components/projects/project-activity';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

async function getProject(projectId: string, userId: string) {
  const workspaceId = await getWorkspaceIdForProject(projectId);
  if (!workspaceId) return null;

  const hasPermission = await checkPermission(userId, workspaceId, 'project:read');
  if (!hasPermission) return null;

  return prisma.project.findUnique({
    where: { id: projectId },
    include: {
      tracks: {
        include: {
          files: { where: { isCurrent: true } },
          collaborators: true,
          releaseMetadata: true,
          approvals: { include: { user: true } },
          _count: { select: { files: true, collaborators: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      comments: {
        include: { author: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      activities: {
        include: {
          user: { select: { id: true, name: true, image: true } },
          track: { select: { id: true, workingTitle: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 30,
      },
    },
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: { projectId: string };
}) {
  const session = await getSession();
  if (!session?.user?.id) return null;

  const project = await getProject(params.projectId, session.user.id);
  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProjectHeader project={project} />

      <Tabs defaultValue="tracks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="tracks">
            Tracks ({project.tracks.length})
          </TabsTrigger>
          <TabsTrigger value="activity">
            Activity ({project.activities.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tracks" className="space-y-4">
          <TrackList projectId={project.id} tracks={project.tracks} />
        </TabsContent>

        <TabsContent value="activity">
          <ProjectActivity activities={project.activities} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
