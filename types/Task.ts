export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  ProjectId?: string;
  estimatedMinutes?: number;
  scheduledDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  links: string[];
  color: string;
  taskCount: number;
  completedTasks: number;
  createdAt: Date;
}

export type PriorityLevel = 'low' | 'medium' | 'high';