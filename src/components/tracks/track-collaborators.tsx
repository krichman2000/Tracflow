'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Users, Mail, Pencil, Trash2 } from 'lucide-react';
import { COLLABORATOR_ROLE_LABELS } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface Collaborator {
  id: string;
  name: string;
  email: string | null;
  role: string;
  contributionType: string | null;
  notes: string | null;
}

interface TrackCollaboratorsProps {
  trackId: string;
  projectId: string;
  collaborators: Collaborator[];
}

export function TrackCollaborators({
  trackId,
  projectId,
  collaborators,
}: TrackCollaboratorsProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'ARTIST',
    contributionType: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      role: 'ARTIST',
      contributionType: '',
      notes: '',
    });
    setIsEditing(null);
  };

  const openEdit = (collaborator: Collaborator) => {
    setFormData({
      name: collaborator.name,
      email: collaborator.email || '',
      role: collaborator.role,
      contributionType: collaborator.contributionType || '',
      notes: collaborator.notes || '',
    });
    setIsEditing(collaborator.id);
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      const url = isEditing
        ? `/api/projects/${projectId}/tracks/${trackId}/collaborators/${isEditing}`
        : `/api/projects/${projectId}/tracks/${trackId}/collaborators`;

      const response = await fetch(url, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to save collaborator');

      toast({ title: isEditing ? 'Collaborator updated' : 'Collaborator added' });
      setIsOpen(false);
      resetForm();
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to save collaborator', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (collaboratorId: string) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/collaborators/${collaboratorId}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Failed to delete collaborator');

      toast({ title: 'Collaborator removed' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to remove collaborator', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Collaborators</h2>
        <Button
          onClick={() => {
            resetForm();
            setIsOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Collaborator
        </Button>
      </div>

      {collaborators.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No collaborators yet</h3>
            <p className="text-muted-foreground mb-4 text-center">
              Add artists, producers, songwriters, and other collaborators
            </p>
            <Button
              onClick={() => {
                resetForm();
                setIsOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add First Collaborator
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collaborators.map((collaborator) => (
            <Card key={collaborator.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{collaborator.name}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {COLLABORATOR_ROLE_LABELS[collaborator.role] || collaborator.role}
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(collaborator)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(collaborator.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {collaborator.email && (
                  <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {collaborator.email}
                  </div>
                )}
                {collaborator.contributionType && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {collaborator.contributionType}
                  </p>
                )}
                {collaborator.notes && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {collaborator.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Collaborator' : 'Add Collaborator'}
            </DialogTitle>
            <DialogDescription>
              Add someone who worked on this track
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Collaborator name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="collaborator@email.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(COLLABORATOR_ROLE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Contribution Type</label>
              <Input
                value={formData.contributionType}
                onChange={(e) =>
                  setFormData({ ...formData, contributionType: e.target.value })
                }
                placeholder="e.g., Vocals, Guitar, Mixing"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes</label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Collaborator'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
