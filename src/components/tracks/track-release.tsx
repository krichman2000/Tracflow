'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Save,
  Music,
  Image,
  FileText,
  Users,
  PieChart,
} from 'lucide-react';
import { GENRES, LANGUAGES } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface ReleaseMetadata {
  id: string;
  primaryArtist: string | null;
  featuredArtists: string[];
  songwriterCredits: string | null;
  producerCredits: string | null;
  isExplicit: boolean;
  genre: string | null;
  language: string | null;
  releaseDate: Date | null;
  isrc: string | null;
  upc: string | null;
  hasArtwork: boolean;
  hasMaster: boolean;
  splitsFinalized: boolean;
  creditsCompleted: boolean;
  hasLyrics: boolean;
}

interface TrackReleaseProps {
  trackId: string;
  projectId: string;
  releaseMetadata: ReleaseMetadata | null;
  files: any[];
  collaborators: any[];
  masterSplits: any[];
  compositionSplits: any[];
}

export function TrackRelease({
  trackId,
  projectId,
  releaseMetadata,
  files,
  collaborators,
  masterSplits,
  compositionSplits,
}: TrackReleaseProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    primaryArtist: releaseMetadata?.primaryArtist || '',
    featuredArtists: releaseMetadata?.featuredArtists?.join(', ') || '',
    songwriterCredits: releaseMetadata?.songwriterCredits || '',
    producerCredits: releaseMetadata?.producerCredits || '',
    isExplicit: releaseMetadata?.isExplicit || false,
    genre: releaseMetadata?.genre || '',
    language: releaseMetadata?.language || '',
    releaseDate: releaseMetadata?.releaseDate
      ? new Date(releaseMetadata.releaseDate).toISOString().split('T')[0]
      : '',
    isrc: releaseMetadata?.isrc || '',
    upc: releaseMetadata?.upc || '',
  });

  // Calculate readiness from actual data
  const hasArtwork = files.some((f) => f.category === 'ARTWORK' && f.isCurrent);
  const hasMaster = files.some((f) => f.category === 'AUDIO' && f.isCurrent);
  const hasLyrics = files.some((f) => f.category === 'LYRICS' && f.isCurrent);
  const hasCollaborators = collaborators.length > 0;

  const masterTotal = masterSplits.reduce((sum: number, s: any) => sum + Number(s.percentage), 0);
  const compositionTotal = compositionSplits.reduce(
    (sum: number, s: any) => sum + Number(s.percentage),
    0
  );
  const splitsFinalized =
    (masterSplits.length === 0 || Math.abs(masterTotal - 100) < 0.01) &&
    (compositionSplits.length === 0 || Math.abs(compositionTotal - 100) < 0.01) &&
    (masterSplits.length > 0 || compositionSplits.length > 0);

  const creditsCompleted = !!(formData.primaryArtist && formData.songwriterCredits);

  const checklistItems = [
    { label: 'Artwork uploaded', checked: hasArtwork, icon: Image },
    { label: 'Master uploaded', checked: hasMaster, icon: Music },
    { label: 'Splits finalized', checked: splitsFinalized, icon: PieChart },
    { label: 'Credits completed', checked: creditsCompleted, icon: Users },
    { label: 'Lyrics attached', checked: hasLyrics, icon: FileText },
  ];

  const readinessScore = checklistItems.filter((item) => item.checked).length;
  const isReleaseReady = readinessScore === checklistItems.length;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/release`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            featuredArtists: formData.featuredArtists
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            releaseDate: formData.releaseDate || null,
            hasArtwork,
            hasMaster,
            hasLyrics,
            splitsFinalized,
            creditsCompleted,
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to save release metadata');

      toast({ title: 'Release metadata saved' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to save', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Release Metadata</h2>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Metadata'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Release Readiness */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Release Readiness</CardTitle>
            <CardDescription>
              {readinessScore}/{checklistItems.length} items complete
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {checklistItems.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                {item.checked ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
                <span
                  className={`text-sm ${
                    item.checked ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            ))}
            <Separator className="my-4" />
            {isReleaseReady ? (
              <Badge className="w-full justify-center py-2 bg-green-100 text-green-800">
                Ready for Release
              </Badge>
            ) : (
              <Badge
                variant="secondary"
                className="w-full justify-center py-2 bg-yellow-100 text-yellow-800"
              >
                Not Ready
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Metadata Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Track Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary Artist *</label>
                <Input
                  value={formData.primaryArtist}
                  onChange={(e) =>
                    setFormData({ ...formData, primaryArtist: e.target.value })
                  }
                  placeholder="Main artist name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Featured Artists</label>
                <Input
                  value={formData.featuredArtists}
                  onChange={(e) =>
                    setFormData({ ...formData, featuredArtists: e.target.value })
                  }
                  placeholder="Comma-separated names"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Genre</label>
                <Select
                  value={formData.genre}
                  onValueChange={(value) => setFormData({ ...formData, genre: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select genre" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENRES.map((genre) => (
                      <SelectItem key={genre} value={genre}>
                        {genre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Language</label>
                <Select
                  value={formData.language}
                  onValueChange={(value) => setFormData({ ...formData, language: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {lang}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Songwriter Credits *</label>
              <Textarea
                value={formData.songwriterCredits}
                onChange={(e) =>
                  setFormData({ ...formData, songwriterCredits: e.target.value })
                }
                placeholder="List all songwriters..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Producer Credits</label>
              <Textarea
                value={formData.producerCredits}
                onChange={(e) =>
                  setFormData({ ...formData, producerCredits: e.target.value })
                }
                placeholder="List all producers..."
                rows={2}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Release Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={formData.releaseDate}
                    onChange={(e) =>
                      setFormData({ ...formData, releaseDate: e.target.value })
                    }
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">ISRC</label>
                <Input
                  value={formData.isrc}
                  onChange={(e) => setFormData({ ...formData, isrc: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">UPC</label>
                <Input
                  value={formData.upc}
                  onChange={(e) => setFormData({ ...formData, upc: e.target.value })}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="explicit"
                checked={formData.isExplicit}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isExplicit: checked as boolean })
                }
              />
              <label htmlFor="explicit" className="text-sm font-medium cursor-pointer">
                Contains explicit content
              </label>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
