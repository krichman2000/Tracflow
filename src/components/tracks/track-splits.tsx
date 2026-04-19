'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  PieChart,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileDown,
  Save,
} from 'lucide-react';
import { COLLABORATOR_ROLE_LABELS } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

interface Collaborator {
  id: string;
  name: string;
  role: string;
}

interface Split {
  id: string;
  collaboratorId: string;
  percentage: number | { toNumber(): number } | any;
  approvalStatus: string;
  collaborator: Collaborator;
}

interface TrackSplitsProps {
  trackId: string;
  projectId: string;
  collaborators: Collaborator[];
  masterSplits: Split[];
  compositionSplits: Split[];
}

export function TrackSplits({
  trackId,
  projectId,
  collaborators,
  masterSplits,
  compositionSplits,
}: TrackSplitsProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [masterData, setMasterData] = useState(
    masterSplits.map((s) => ({
      collaboratorId: s.collaboratorId,
      percentage: Number(s.percentage),
    }))
  );

  const [compositionData, setCompositionData] = useState(
    compositionSplits.map((s) => ({
      collaboratorId: s.collaboratorId,
      percentage: Number(s.percentage),
    }))
  );

  const masterTotal = masterData.reduce((sum, s) => sum + s.percentage, 0);
  const compositionTotal = compositionData.reduce((sum, s) => sum + s.percentage, 0);

  const addMasterSplit = (collaboratorId: string) => {
    if (masterData.some((s) => s.collaboratorId === collaboratorId)) return;
    setMasterData([...masterData, { collaboratorId, percentage: 0 }]);
  };

  const addCompositionSplit = (collaboratorId: string) => {
    if (compositionData.some((s) => s.collaboratorId === collaboratorId)) return;
    setCompositionData([...compositionData, { collaboratorId, percentage: 0 }]);
  };

  const updateMasterSplit = (collaboratorId: string, percentage: number) => {
    setMasterData(
      masterData.map((s) =>
        s.collaboratorId === collaboratorId ? { ...s, percentage: Math.min(100, Math.max(0, percentage)) } : s
      )
    );
  };

  const updateCompositionSplit = (collaboratorId: string, percentage: number) => {
    setCompositionData(
      compositionData.map((s) =>
        s.collaboratorId === collaboratorId ? { ...s, percentage: Math.min(100, Math.max(0, percentage)) } : s
      )
    );
  };

  const removeMasterSplit = (collaboratorId: string) => {
    setMasterData(masterData.filter((s) => s.collaboratorId !== collaboratorId));
  };

  const removeCompositionSplit = (collaboratorId: string) => {
    setCompositionData(compositionData.filter((s) => s.collaboratorId !== collaboratorId));
  };

  const handleSave = async () => {
    if (masterData.length > 0 && Math.abs(masterTotal - 100) > 0.01) {
      toast({ title: 'Master splits must total 100%', variant: 'destructive' });
      return;
    }
    if (compositionData.length > 0 && Math.abs(compositionTotal - 100) > 0.01) {
      toast({ title: 'Composition splits must total 100%', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/splits`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            masterSplits: masterData,
            compositionSplits: compositionData,
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to save splits');

      toast({ title: 'Splits saved successfully' });
      router.refresh();
    } catch (error) {
      toast({ title: 'Failed to save splits', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/tracks/${trackId}/splits/export`
      );

      if (!response.ok) throw new Error('Failed to export');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'split_sheet.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({ title: 'Split sheet exported' });
    } catch (error) {
      toast({ title: 'Failed to export', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  const getCollaboratorName = (collaboratorId: string) => {
    return collaborators.find((c) => c.id === collaboratorId)?.name || 'Unknown';
  };

  const getCollaboratorRole = (collaboratorId: string) => {
    const role = collaborators.find((c) => c.id === collaboratorId)?.role;
    return role ? COLLABORATOR_ROLE_LABELS[role] || role : '';
  };

  const availableForMaster = collaborators.filter(
    (c) => !masterData.some((s) => s.collaboratorId === c.id)
  );

  const availableForComposition = collaborators.filter(
    (c) => !compositionData.some((s) => s.collaboratorId === c.id)
  );

  if (collaborators.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <PieChart className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Add collaborators first</h3>
          <p className="text-muted-foreground text-center">
            You need to add collaborators before setting up splits
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Split Sheets</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPDF} disabled={isExporting}>
            <FileDown className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Splits'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Master Splits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Master Recording Splits</CardTitle>
            <CardDescription>
              Who owns the master recording rights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <div className="flex items-center gap-2">
                <Progress
                  value={masterTotal}
                  className={`w-24 ${
                    Math.abs(masterTotal - 100) < 0.01
                      ? '[&>div]:bg-green-500'
                      : masterTotal > 100
                      ? '[&>div]:bg-red-500'
                      : ''
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    Math.abs(masterTotal - 100) < 0.01
                      ? 'text-green-600'
                      : masterTotal > 100
                      ? 'text-red-600'
                      : ''
                  }`}
                >
                  {masterTotal.toFixed(2)}%
                </span>
              </div>
            </div>

            <Separator />

            {masterData.map((split) => (
              <div key={split.collaboratorId} className="flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {getCollaboratorName(split.collaboratorId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {getCollaboratorRole(split.collaboratorId)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={split.percentage}
                    onChange={(e) =>
                      updateMasterSplit(split.collaboratorId, parseFloat(e.target.value) || 0)
                    }
                    className="w-20 text-right"
                  />
                  <span className="text-sm">%</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMasterSplit(split.collaboratorId)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}

            {availableForMaster.length > 0 && (
              <Select onValueChange={addMasterSplit}>
                <SelectTrigger>
                  <SelectValue placeholder="Add collaborator..." />
                </SelectTrigger>
                <SelectContent>
                  {availableForMaster.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Composition Splits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Composition Splits</CardTitle>
            <CardDescription>
              Who owns the publishing/songwriting rights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <div className="flex items-center gap-2">
                <Progress
                  value={compositionTotal}
                  className={`w-24 ${
                    Math.abs(compositionTotal - 100) < 0.01
                      ? '[&>div]:bg-green-500'
                      : compositionTotal > 100
                      ? '[&>div]:bg-red-500'
                      : ''
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    Math.abs(compositionTotal - 100) < 0.01
                      ? 'text-green-600'
                      : compositionTotal > 100
                      ? 'text-red-600'
                      : ''
                  }`}
                >
                  {compositionTotal.toFixed(2)}%
                </span>
              </div>
            </div>

            <Separator />

            {compositionData.map((split) => (
              <div key={split.collaboratorId} className="flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {getCollaboratorName(split.collaboratorId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {getCollaboratorRole(split.collaboratorId)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={split.percentage}
                    onChange={(e) =>
                      updateCompositionSplit(
                        split.collaboratorId,
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-20 text-right"
                  />
                  <span className="text-sm">%</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCompositionSplit(split.collaboratorId)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}

            {availableForComposition.length > 0 && (
              <Select onValueChange={addCompositionSplit}>
                <SelectTrigger>
                  <SelectValue placeholder="Add collaborator..." />
                </SelectTrigger>
                <SelectContent>
                  {availableForComposition.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Approval Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Approval Status</CardTitle>
          <CardDescription>
            Track split approvals from collaborators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {masterSplits.map((split) => (
              <div
                key={split.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div>
                  <p className="text-sm font-medium">{split.collaborator.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Master: {Number(split.percentage).toFixed(2)}%
                  </p>
                </div>
                {split.approvalStatus === 'APPROVED' ? (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Approved
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
