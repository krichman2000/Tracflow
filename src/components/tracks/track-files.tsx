'use client';

import { useState, useRef } from 'react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Plus,
  Upload,
  FileAudio,
  FileText,
  Image,
  File,
  Download,
  CheckCircle2,
  Clock,
  Trash2,
} from 'lucide-react';
import { formatFileSize, formatDate, getInitials, FILE_CATEGORY_LABELS } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface FileItem {
  id: string;
  fileName: string;
  category: string;
  version: number;
  isCurrent: boolean;
  fileSize: number;
  mimeType: string;
  storageKey: string;
  notes: string | null;
  uploadedAt: Date;
  uploadedBy: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface TrackFilesProps {
  trackId: string;
  projectId: string;
  files: FileItem[];
}

const FILE_ICONS: Record<string, any> = {
  AUDIO: FileAudio,
  LYRICS: FileText,
  ARTWORK: Image,
  DOCUMENT: File,
};

export function TrackFiles({ trackId, projectId, files }: TrackFilesProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('AUDIO');
  const [uploadNotes, setUploadNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const groupedFiles = files.reduce((acc, file) => {
    if (!acc[file.category]) {
      acc[file.category] = [];
    }
    acc[file.category].push(file);
    return acc;
  }, {} as Record<string, FileItem[]>);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowUploadDialog(true);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('category', selectedCategory);
      formData.append('notes', uploadNotes);

      const response = await fetch(`/api/projects/${projectId}/tracks/${trackId}/files`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to upload file');

      toast({ title: 'File uploaded successfully' });
      setShowUploadDialog(false);
      setSelectedFile(null);
      setUploadNotes('');
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to upload file', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (file: FileItem) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/files/${file.id}/download`
      );
      if (!response.ok) throw new Error('Failed to get download URL');

      const { url } = await response.json();
      window.open(url, '_blank');
    } catch (error) {
      toast({ title: 'Failed to download file', variant: 'destructive' });
    }
  };

  const handleSetCurrent = async (fileId: string) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/files/${fileId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isCurrent: true }),
        }
      );

      if (!response.ok) throw new Error('Failed to update file');

      toast({ title: 'File set as current version' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to update file', variant: 'destructive' });
    }
  };

  const handleDelete = async (fileId: string) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/files/${fileId}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Failed to delete file');

      toast({ title: 'File deleted' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to delete file', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Files</h2>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Upload File
          </Button>
        </div>
      </div>

      {files.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Upload className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No files yet</h3>
            <p className="text-muted-foreground mb-4 text-center">
              Upload audio, lyrics, artwork, or documents
            </p>
            <Button onClick={() => fileInputRef.current?.click()}>
              <Plus className="mr-2 h-4 w-4" />
              Upload First File
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {Object.entries(FILE_CATEGORY_LABELS).map(([category, label]) => {
            const categoryFiles = groupedFiles[category] || [];
            const Icon = FILE_ICONS[category] || File;

            return (
              <Card key={category}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-base">{label}</CardTitle>
                    <Badge variant="secondary">{categoryFiles.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {categoryFiles.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No {label.toLowerCase()} files
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {categoryFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-start justify-between p-3 rounded-lg border bg-muted/30"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-sm truncate">
                                  {file.fileName}
                                </p>
                                {file.isCurrent && (
                                  <Badge
                                    variant="secondary"
                                    className="bg-green-100 text-green-800 text-xs"
                                  >
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    Current
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <span>v{file.version}</span>
                                <span>·</span>
                                <span>{formatFileSize(file.fileSize)}</span>
                                <span>·</span>
                                <span>{formatDate(file.uploadedAt)}</span>
                              </div>
                              {file.notes && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                  {file.notes}
                                </p>
                              )}
                              <div className="flex items-center gap-1 mt-2">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={file.uploadedBy.image || undefined} />
                                  <AvatarFallback className="text-[10px]">
                                    {file.uploadedBy.name
                                      ? getInitials(file.uploadedBy.name)
                                      : 'U'}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground">
                                  {file.uploadedBy.name}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 ml-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleDownload(file)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            {!file.isCurrent && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleSetCurrent(file.id)}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleDelete(file.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload File</DialogTitle>
            <DialogDescription>
              {selectedFile?.name} ({selectedFile && formatFileSize(selectedFile.size)})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FILE_CATEGORY_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes</label>
              <Textarea
                value={uploadNotes}
                onChange={(e) => setUploadNotes(e.target.value)}
                placeholder="Add notes about this version..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Upload'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
