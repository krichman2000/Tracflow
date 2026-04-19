import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { inviteMemberSchema } from '@/lib/validations';
import { checkPermission } from '@/lib/permissions';

export async function POST(
  req: NextRequest,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hasPermission = await checkPermission(
      session.user.id,
      params.workspaceId,
      'workspace:invite'
    );
    if (!hasPermission) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = inviteMemberSchema.parse(body);

    // Check if user already exists in workspace
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      const existingMember = await prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId: params.workspaceId,
            userId: existingUser.id,
          },
        },
      });

      if (existingMember) {
        return NextResponse.json(
          { error: 'User is already a member of this workspace' },
          { status: 400 }
        );
      }
    }

    // Check for existing invitation
    const existingInvitation = await prisma.workspaceInvitation.findUnique({
      where: {
        workspaceId_email: {
          workspaceId: params.workspaceId,
          email: validatedData.email,
        },
      },
    });

    if (existingInvitation && existingInvitation.expiresAt > new Date()) {
      return NextResponse.json(
        { error: 'An invitation has already been sent to this email' },
        { status: 400 }
      );
    }

    // Create or update invitation
    const invitation = await prisma.workspaceInvitation.upsert({
      where: {
        workspaceId_email: {
          workspaceId: params.workspaceId,
          email: validatedData.email,
        },
      },
      create: {
        workspaceId: params.workspaceId,
        email: validatedData.email,
        role: validatedData.role as any,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
      update: {
        role: validatedData.role as any,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // In production, send invitation email here
    // await sendInvitationEmail(validatedData.email, invitation.token, workspace.name);

    return NextResponse.json(invitation);
  } catch (error: any) {
    console.error('Error creating invitation:', error);
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
