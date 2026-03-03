export type ProjectStatus = 'active' | 'archived' | 'completed';

export interface Project {
  id: number;
  name: string;
  description: string | null;
  color: string;
  status: ProjectStatus;
  tasks_count?: number;
  completed_tasks_count?: number;
  members?: { id: number; name: string }[];
  created_at: string;
  updated_at: string;
}
