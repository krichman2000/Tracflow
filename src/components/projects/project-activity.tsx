'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime, getInitials } from '@/lib/utils';
import {
  FolderPlus,
  FileEdit,
  Music,
  Upload,
  Users,
  PieChart,
  MessageSquare,
  CheckCircle,
  FileText,
} from 'lucide-react';

interface Activity {
  id: string;
  type: string;
  metadata: any;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  track: {
    id: string;
    workingTitle: string;
  } | null;
}

interface ProjectActivityProps {
  activities: Activity[];
}

const ACTIVITY_ICONS: Record<string, any> = {
  PROJECT_CREATED: FolderPlus,
  PROJECT_UPDATED: FileEdit,
  TRACK_CREATED: Music,
  TRACK_UPDATED: FileEdit,
  TRACK_STATUS_CHANGED: FileEdit,
  FILE_UPLOADED: Upload,
  COLLABORATOR_ADDED: Users,
  SPLIT_UPDATED: PieChart,
  COMMENT_ADDED: MessageSquare,
  APPROVAL_SUBMITTED: CheckCircle,
  RELEASE_METADATA_UPDATED: FileText,
};

const ACTIVITY_LABELS: Record<string, string> = {
  PROJECT_CREATED: 'created this project',
  PROJECT_UPDATED: 'updated the project',
  TRACK_CREATED: 'added a new track',
  TRACK_UPDATED: 'updated a track',
  TRACK_STATUS_CHANGED: 'changed track status',
  FILE_UPLOADED: 'uploaded a file',
  COLLABORATOR_ADDED: 'added a collaborator',
  SPLIT_UPDATED: 'updated splits',
  COMMENT_ADDED: 'added a comment',
  APPROVAL_SUBMITTED: 'submitted an approval',
  RELEASE_METADATA_UPDATED: 'updated release metadata',
};

export function ProjectActivity({ activities }: ProjectActivityProps) {
  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No activity yet</h3>
          <p className="text-muted-foreground text-center">
            Activity will appear here as you work on this project
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => {
            const Icon = ACTIVITY_ICONS[activity.type] || FileEdit;
            return (
              <div key={activity.id} className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={activity.user.image || undefined} />
                  <AvatarFallback>
                    {activity.user.name ? getInitials(activity.user.name) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {activity.user.name || 'Unknown'}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {ACTIVITY_LABELS[activity.type] || 'performed an action'}
                    </span>
                  </div>
                  {activity.track && (
                    <p className="text-sm text-muted-foreground">
                      on &quot;{activity.track.workingTitle}&quot;
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDateTime(activity.createdAt)}
                  </p>
                </div>
                <div className="p-2 bg-muted rounded-lg">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
