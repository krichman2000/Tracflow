import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FolderKanban,
  FileMusic,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Plus,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils';

async function getDashboardData(userId: string) {
  const workspaceMember = await prisma.workspaceMember.findFirst({
    where: { userId },
    include: { workspace: true },
  });

  if (!workspaceMember) {
    return null;
  }

  const workspaceId = workspaceMember.workspaceId;

  const [
    projects,
    tracks,
    pendingApprovals,
    pendingSplitApprovals,
    upcomingReleases,
    recentActivity
  ] = await Promise.all([
    prisma.project.findMany({
      where: { workspaceId },
      include: { tracks: true },
      orderBy: { updatedAt: 'desc' },
      take: 5,
    }),
    prisma.track.findMany({
      where: { project: { workspaceId } },
      include: { project: true },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.approval.findMany({
      where: {
        track: { project: { workspaceId } },
        status: 'PENDING',
      },
      include: { track: { include: { project: true } }, user: true },
    }),
    prisma.masterSplit.findMany({
      where: {
        track: { project: { workspaceId } },
        approvalStatus: 'PENDING',
      },
      include: { track: { include: { project: true } }, collaborator: true },
    }),
    prisma.releaseMetadata.findMany({
      where: {
        track: { project: { workspaceId } },
        releaseDate: { gte: new Date() },
      },
      include: { track: { include: { project: true } } },
      orderBy: { releaseDate: 'asc' },
      take: 5,
    }),
    prisma.activity.findMany({
      where: { project: { workspaceId } },
      include: { user: true, project: true, track: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  const tracksByStatus = tracks.reduce((acc, track) => {
    acc[track.status] = (acc[track.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    workspace: workspaceMember.workspace,
    projects,
    tracks,
    tracksByStatus,
    pendingApprovals,
    pendingSplitApprovals,
    upcomingReleases,
    recentActivity,
  };
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user?.id) return null;

  const data = await getDashboardData(session.user.id);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">No workspace found</h2>
        <p className="text-muted-foreground mb-4">Create a workspace to get started</p>
        <Button asChild>
          <Link href="/settings/workspace">Create Workspace</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">{data.workspace.name}</p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.projects.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tracks</CardTitle>
            <FileMusic className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.tracks.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.pendingApprovals.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Releases</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.upcomingReleases.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tracks by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Tracks by Status</CardTitle>
          <CardDescription>Overview of all tracks in your workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <div key={status} className="flex items-center gap-2">
                <Badge className={STATUS_COLORS[status]}>{label}</Badge>
                <span className="text-sm font-medium">{data.tracksByStatus[status] || 0}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Projects */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>Your latest projects</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/projects">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FolderKanban className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No projects yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block p-3 rounded-lg border hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{project.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {project.artistName || 'No artist'} · {project.tracks.length} tracks
                        </p>
                      </div>
                      <Badge className={STATUS_COLORS[project.status]}>
                        {STATUS_LABELS[project.status]}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Actions</CardTitle>
            <CardDescription>Items requiring your attention</CardDescription>
          </CardHeader>
          <CardContent>
            {data.pendingApprovals.length === 0 && data.pendingSplitApprovals.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>All caught up!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.pendingApprovals.slice(0, 3).map((approval) => (
                  <div
                    key={approval.id}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                  >
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Track approval pending</p>
                      <p className="text-xs text-muted-foreground">
                        {approval.track.workingTitle}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/projects/${approval.track.projectId}/tracks/${approval.track.id}`}>
                        Review
                      </Link>
                    </Button>
                  </div>
                ))}
                {data.pendingSplitApprovals.slice(0, 3).map((split) => (
                  <div
                    key={split.id}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                  >
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Split approval pending</p>
                      <p className="text-xs text-muted-foreground">
                        {split.collaborator.name} - {split.track.workingTitle}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/projects/${split.track.projectId}/tracks/${split.track.id}`}>
                        Review
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Releases */}
      {data.upcomingReleases.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Releases</CardTitle>
            <CardDescription>Tracks scheduled for release</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.upcomingReleases.map((release) => (
                <div
                  key={release.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{release.track.workingTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {release.primaryArtist || release.track.project.artistName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {release.releaseDate ? formatDate(release.releaseDate) : 'TBD'}
                    </p>
                    <div className="flex gap-2 mt-1">
                      {release.hasArtwork && (
                        <Badge variant="secondary" className="text-xs">Artwork</Badge>
                      )}
                      {release.hasMaster && (
                        <Badge variant="secondary" className="text-xs">Master</Badge>
                      )}
                      {release.splitsFinalized && (
                        <Badge variant="secondary" className="text-xs">Splits</Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
