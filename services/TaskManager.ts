import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, Project } from '@/types/Task';

const TASKS_KEY = 'taskflow_tasks';
const ProjectS_KEY = 'taskflow_Projects';

export class TaskManager {
  static async getAllTasks(): Promise<Task[]> {
    try {
      const tasksJson = await AsyncStorage.getItem(TASKS_KEY);
      if (!tasksJson) return [];
      
      const tasks = JSON.parse(tasksJson);
      return tasks.map((task: any) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        scheduledDate: task.scheduledDate ? new Date(task.scheduledDate) : undefined,
      }));
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  }

  static async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  }

  static async createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const tasks = await this.getAllTasks();
    tasks.push(newTask);
    await this.saveTasks(tasks);
    
    return newTask;
  }

  static async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
    const tasks = await this.getAllTasks();
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
      tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...updates,
        updatedAt: new Date(),
      };
      await this.saveTasks(tasks);
    }
  }

  static async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.getAllTasks();
    const filteredTasks = tasks.filter(task => task.id !== taskId);
    await this.saveTasks(filteredTasks);
  }

  static async toggleTaskComplete(taskId: string): Promise<void> {
    const tasks = await this.getAllTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
      await this.updateTask(taskId, { completed: !task.completed });
    }
  }

  static async getTodaysTasks(): Promise<Task[]> {
    const tasks = await this.getAllTasks();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return tasks.filter(task => {
      if (!task.scheduledDate) return false;
      const taskDate = new Date(task.scheduledDate);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() === today.getTime();
    });
  }

  static async getUnscheduledTasks(): Promise<Task[]> {
    const tasks = await this.getAllTasks();
    return tasks.filter(task => !task.scheduledDate && !task.completed);
  }

  // Projects
  static async getProjects(): Promise<Project[]> {
    try {
      const ProjectsJson = await AsyncStorage.getItem(ProjectS_KEY);
      if (!ProjectsJson) return [];
      
      const Projects = JSON.parse(ProjectsJson);
      const tasks = await this.getAllTasks();
      
      return Projects.map((ws: any) => {
        const ProjectTasks = tasks.filter(task => task.ProjectId === ws.id);
        return {
          ...ws,
          createdAt: new Date(ws.createdAt),
          taskCount: ProjectTasks.length,
          completedTasks: ProjectTasks.filter(task => task.completed).length,
        };
      });
    } catch (error) {
      console.error('Error loading Projects:', error);
      return [];
    }
  }

  static async saveProjects(Projects: Project[]): Promise<void> {
    try {
      const ProjectsToSave = Projects.map(ws => ({
        ...ws,
        taskCount: undefined,
        completedTasks: undefined,
      }));
      await AsyncStorage.setItem(ProjectS_KEY, JSON.stringify(ProjectsToSave));
    } catch (error) {
      console.error('Error saving Projects:', error);
    }
  }

  static async createProject(
    name: string,
    description?: string,
    color: string = '#14b8a6',
    links: string[] = []
  ): Promise<Project> {
    const newProject: Project = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      description,
      links,
      color,
      taskCount: 0,
      completedTasks: 0,
      createdAt: new Date(),
    };

    const Projects = await this.getProjects();
    Projects.push(newProject);
    await this.saveProjects(Projects);
    
    return newProject;
  }

  static async deleteProject(ProjectId: string): Promise<void> {
    const Projects = await this.getProjects();
    const filteredProjects = Projects.filter(ws => ws.id !== ProjectId);
    await this.saveProjects(filteredProjects);
    
    // Update tasks to remove Project reference
    const tasks = await this.getAllTasks();
    const updatedTasks = tasks.map(task => 
      task.ProjectId === ProjectId 
        ? { ...task, ProjectId: undefined, updatedAt: new Date() }
        : task
    );
    await this.saveTasks(updatedTasks);
  }
}