'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowLeft, MoreHorizontal, Pencil, Trash2, Download } from 'lucide-react';
import { STATUS_LABELS, STATUS_COLORS, MUSICAL_KEYS } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface TrackHeaderProps {
  track: {
    id: string;
    workingTitle: string;
    bpm: number | null;
    musicalKey: string | null;
    tags: string[];
    mood: string | null;
    status: string;
    project: {
      id: string;
      title: string;
    };
  };
  projectId: string;
}

export function TrackHeader({ track, projectId }: TrackHeaderProps) {
  const router = useRouter();
  const [status, setStatus] = useState(track.status);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editData, setEditData] = useState({
    workingTitle: track.workingTitle,
    bpm: track.bpm?.toString() || '',
    musicalKey: track.musicalKey || '',
    mood: track.mood || '',
  });

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    try {
      const response = await fetch(`/api/projects/${projectId}/tracks/${track.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update status');

      toast({ title: 'Status updated' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to update status', variant: 'destructive' });
      setStatus(track.status);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tracks/${track.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workingTitle: editData.workingTitle,
          bpm: editData.bpm ? parseInt(editData.bpm) : null,
          musicalKey: editData.musicalKey || null,
          mood: editData.mood || null,
        }),
      });

      if (!response.ok) throw new Error('Failed to update track');

      toast({ title: 'Track updated' });
      setIsEditing(false);
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to update track', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/tracks/${track.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete track');

      toast({ title: 'Track deleted' });
      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to delete track', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tracks/${track.id}/export`);
      if (!response.ok) throw new Error('Failed to export');

      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${track.workingTitle.replace(/\s+/g, '_')}_release_packet.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({ title: 'Release packet exported' });
    } catch (error) {
      toast({ title: 'Failed to export', variant: 'destructive' });
    }
  };

  return (
    <>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/projects/${projectId}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <p className="text-sm text-muted-foreground mb-1">
              <Link href={`/projects/${projectId}`} className="hover:underline">
                {track.project.title}
              </Link>
            </p>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{track.workingTitle}</h1>
              <Badge className={STATUS_COLORS[status]}>{STATUS_LABELS[status]}</Badge>
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              {track.bpm && <span>{track.bpm} BPM</span>}
              {track.musicalKey && <span>{track.musicalKey}</span>}
              {track.mood && <span>{track.mood}</span>}
            </div>
            {track.tags.length > 0 && (
              <div className="flex gap-1 mt-2">
                {track.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsEditing(true)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Track
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Track
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Track</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Working Title</label>
              <Input
                value={editData.workingTitle}
                onChange={(e) => setEditData({ ...editData, workingTitle: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">BPM</label>
                <Input
                  type="number"
                  value={editData.bpm}
                  onChange={(e) => setEditData({ ...editData, bpm: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Key</label>
                <Select
                  value={editData.musicalKey}
                  onValueChange={(value) => setEditData({ ...editData, musicalKey: value })}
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
            <div className="space-y-2">
              <label className="text-sm font-medium">Mood</label>
              <Input
                value={editData.mood}
                onChange={(e) => setEditData({ ...editData, mood: e.target.value })}
                placeholder="e.g., Uplifting, Melancholic"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Track</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{track.workingTitle}&quot;? This will delete all
              files, collaborators, splits, and comments.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
