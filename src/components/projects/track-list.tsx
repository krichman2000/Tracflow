'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  FileMusic,
  Users,
  FileText,
  MessageSquare,
  CheckCircle2,
  Clock,
  Music,
} from 'lucide-react';
import { STATUS_LABELS, STATUS_COLORS, MUSICAL_KEYS } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface Track {
  id: string;
  workingTitle: string;
  bpm: number | null;
  musicalKey: string | null;
  tags: string[];
  mood: string | null;
  status: string;
  releaseMetadata: any;
  approvals: { status: string }[];
  _count: {
    files: number;
    collaborators: number;
    comments: number;
  };
}

interface TrackListProps {
  projectId: string;
  tracks: Track[];
}

export function TrackList({ projectId, tracks }: TrackListProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    workingTitle: '',
    bpm: '',
    musicalKey: '',
  });

  const handleCreate = async () => {
    if (!formData.workingTitle.trim()) {
      toast({ title: 'Title is required', variant: 'destructive' });
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/tracks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workingTitle: formData.workingTitle,
          bpm: formData.bpm ? parseInt(formData.bpm) : null,
          musicalKey: formData.musicalKey || null,
        }),
      });

      if (!response.ok) throw new Error('Failed to create track');

      toast({ title: 'Track created' });
      setIsOpen(false);
      setFormData({ workingTitle: '', bpm: '', musicalKey: '' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to create track', variant: 'destructive' });
    } finally {
      setIsCreating(false);
    }
  };

  const getApprovalStatus = (approvals: { status: string }[]) => {
    if (approvals.length === 0) return 'none';
    if (approvals.every((a) => a.status === 'APPROVED')) return 'approved';
    if (approvals.some((a) => a.status === 'CHANGES_REQUESTED')) return 'changes';
    return 'pending';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Tracks</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Track
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Track</DialogTitle>
              <DialogDescription>
                Create a new track for this project
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="workingTitle">Working Title *</Label>
                <Input
                  id="workingTitle"
                  placeholder="e.g., Summer Vibes"
                  value={formData.workingTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, workingTitle: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bpm">BPM</Label>
                  <Input
                    id="bpm"
                    type="number"
                    placeholder="e.g., 120"
                    value={formData.bpm}
                    onChange={(e) => setFormData({ ...formData, bpm: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="musicalKey">Key</Label>
                  <Select
                    value={formData.musicalKey}
                    onValueChange={(value) =>
                      setFormData({ ...formData, musicalKey: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select key" />
                    </SelectTrigger>
                    <SelectContent>
                      {MUSICAL_KEYS.map((key) => (
                        <SelectItem key={key} value={key}>
                          {key}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create Track'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {tracks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Music className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tracks yet</h3>
            <p className="text-muted-foreground mb-4 text-center">
              Add your first track to start organizing your music
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Track
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tracks.map((track) => {
            const approvalStatus = getApprovalStatus(track.approvals);
            return (
              <Link
                key={track.id}
                href={`/projects/${projectId}/tracks/${track.id}`}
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
                            {approvalStatus === 'approved' && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Approved
                              </Badge>
                            )}
                            {approvalStatus === 'pending' && (
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                <Clock className="h-3 w-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            {track.bpm && <span>{track.bpm} BPM</span>}
                            {track.musicalKey && <span>{track.musicalKey}</span>}
                            {track.mood && <span>{track.mood}</span>}
                          </div>
                          {track.tags.length > 0 && (
                            <div className="flex gap-1 mt-2">
                              {track.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {track.tags.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{track.tags.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          {track._count.files}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {track._count.collaborators}
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          {track._count.comments}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
