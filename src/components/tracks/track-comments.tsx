'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
} from 'lucide-react';
import { formatDateTime, getInitials } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface Approval {
  id: string;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface TrackCommentsProps {
  trackId: string;
  projectId: string;
  comments: Comment[];
  approvals: Approval[];
}

export function TrackComments({
  trackId,
  projectId,
  comments,
  approvals,
}: TrackCommentsProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [commentText, setCommentText] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const currentUserApproval = approvals.find((a) => a.user.id === session?.user?.id);

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/comments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: commentText }),
        }
      );

      if (!response.ok) throw new Error('Failed to add comment');

      toast({ title: 'Comment added' });
      setCommentText('');
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to add comment', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproval = async (status: 'APPROVED' | 'CHANGES_REQUESTED') => {
    setIsApproving(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/approvals`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, notes: approvalNotes }),
        }
      );

      if (!response.ok) throw new Error('Failed to submit approval');

      toast({
        title: status === 'APPROVED' ? 'Track approved' : 'Changes requested',
      });
      setApprovalNotes('');
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to submit approval', variant: 'destructive' });
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Approval Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Approval</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Approvals */}
          {approvals.length > 0 && (
            <div className="space-y-3">
              {approvals.map((approval) => (
                <div
                  key={approval.id}
                  className="flex items-start gap-3 p-3 rounded-lg border"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={approval.user.image || undefined} />
                    <AvatarFallback>
                      {approval.user.name ? getInitials(approval.user.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{approval.user.name}</span>
                      {approval.status === 'APPROVED' ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Approved
                        </Badge>
                      ) : approval.status === 'CHANGES_REQUESTED' ? (
                        <Badge className="bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Changes Requested
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                    {approval.notes && (
                      <p className="text-sm text-muted-foreground mt-1">{approval.notes}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDateTime(approval.updatedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Submit Approval */}
          {!currentUserApproval && (
            <div className="space-y-3 pt-2">
              <Textarea
                placeholder="Add notes (optional)..."
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => handleApproval('APPROVED')}
                  disabled={isApproving}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleApproval('CHANGES_REQUESTED')}
                  disabled={isApproving}
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Request Changes
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Comments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Comment */}
          <div className="flex gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={session?.user?.image || undefined} />
              <AvatarFallback>
                {session?.user?.name ? getInitials(session.user.name) : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="Add a comment... Use @name to mention someone"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={2}
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={handleSubmitComment}
                  disabled={isSubmitting || !commentText.trim()}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {isSubmitting ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* Comment List */}
          {comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No comments yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.author.image || undefined} />
                    <AvatarFallback>
                      {comment.author.name ? getInitials(comment.author.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{comment.author.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
