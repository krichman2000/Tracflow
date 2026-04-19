import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Mail, UserPlus } from 'lucide-react';
import { getInitials, ROLE_LABELS, formatDate } from '@/lib/utils';
import { InviteMemberDialog } from '@/components/team/invite-member-dialog';

async function getTeamData(userId: string) {
  const workspaceMember = await prisma.workspaceMember.findFirst({
    where: { userId },
    include: { workspace: true },
  });

  if (!workspaceMember) return null;

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: workspaceMember.workspaceId },
    include: {
      user: { select: { id: true, name: true, email: true, image: true } },
    },
    orderBy: { joinedAt: 'asc' },
  });

  const invitations = await prisma.workspaceInvitation.findMany({
    where: {
      workspaceId: workspaceMember.workspaceId,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  return {
    workspace: workspaceMember.workspace,
    members,
    invitations,
    currentUserRole: workspaceMember.role,
  };
}

export default async function TeamPage() {
  const session = await getSession();
  if (!session?.user?.id) return null;

  const data = await getTeamData(session.user.id);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Users className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">No workspace found</h2>
        <p className="text-muted-foreground">Create a workspace to invite team members</p>
      </div>
    );
  }

  const canInvite = data.currentUserRole === 'OWNER' || data.currentUserRole === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground">{data.workspace.name}</p>
        </div>
        {canInvite && <InviteMemberDialog workspaceId={data.workspace.id} />}
      </div>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle>Members ({data.members.length})</CardTitle>
          <CardDescription>People with access to this workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={member.user.image || undefined} />
                    <AvatarFallback>
                      {member.user.name ? getInitials(member.user.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{member.user.name}</p>
                    <p className="text-sm text-muted-foreground">{member.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={member.role === 'OWNER' ? 'default' : 'secondary'}>
                    {ROLE_LABELS[member.role]}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Joined {formatDate(member.joinedAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pending Invitations */}
      {data.invitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations ({data.invitations.length})</CardTitle>
            <CardDescription>Invitations waiting to be accepted</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-full">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">{invitation.email}</p>
                      <p className="text-sm text-muted-foreground">
                        Invited as {ROLE_LABELS[invitation.role]}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Expires {formatDate(invitation.expiresAt)}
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
