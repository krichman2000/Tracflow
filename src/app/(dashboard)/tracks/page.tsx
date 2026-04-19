import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileMusic, FolderKanban } from 'lucide-react';
import { STATUS_LABELS, STATUS_COLORS, formatDate } from '@/lib/utils';

async function getAllTracks(userId: string) {
  const workspaceMember = await prisma.workspaceMember.findFirst({
    where: { userId },
  });

  if (!workspaceMember) return [];

  return prisma.track.findMany({
    where: { project: { workspaceId: workspaceMember.workspaceId } },
    include: {
      project: { select: { id: true, title: true } },
      files: { where: { isCurrent: true }, select: { category: true } },
      _count: { select: { collaborators: true, comments: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export default async function TracksPage() {
  const session = await getSession();
  if (!session?.user?.id) return null;

  const tracks = await getAllTracks(session.user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Tracks</h1>
        <p className="text-muted-foreground">View all tracks across your projects</p>
      </div>

      {tracks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileMusic className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tracks yet</h3>
            <p className="text-muted-foreground text-center">
              Create a project and add tracks to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tracks.map((track) => (
            <Link
              key={track.id}
              href={`/projects/${track.project.id}/tracks/${track.id}`}
            >
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <FileMusic className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{track.workingTitle}</h3>
                          <Badge className={STATUS_COLORS[track.status]}>
                            {STATUS_LABELS[track.status]}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <FolderKanban className="h-3 w-3" />
                          <span>{track.project.title}</span>
                          {track.bpm && (
                            <>
                              <span>·</span>
                              <span>{track.bpm} BPM</span>
                            </>
                          )}
                          {track.musicalKey && (
                            <>
                              <span>·</span>
                              <span>{track.musicalKey}</span>
                            </>
                          )}
                        </div>
                        <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                          {track.files.some((f) => f.category === 'AUDIO') && (
                            <Badge variant="outline">Audio</Badge>
                          )}
                          {track.files.some((f) => f.category === 'ARTWORK') && (
                            <Badge variant="outline">Artwork</Badge>
                          )}
                          {track.files.some((f) => f.category === 'LYRICS') && (
                            <Badge variant="outline">Lyrics</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>{track._count.collaborators} collaborators</div>
                      <div>Updated {formatDate(track.updatedAt)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
