export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: 'todo' | 'in-progress' | 'done';
  assignee?: {
    name: string;
    avatar?: string;
  };
  dueDate?: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  status: 'completed' | 'in-progress' | 'upcoming' | 'planned';
  isAtRisk?: boolean;
}

export interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'png';
  size: string;
  uploadedAt: string;
  category: 'plans' | 'contracts' | 'permits';
  previewUrl?: string;
}
