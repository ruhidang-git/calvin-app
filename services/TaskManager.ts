import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, Workstream } from '@/types/Task';

const TASKS_KEY = 'taskflow_tasks';
const WORKSTREAMS_KEY = 'taskflow_workstreams';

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

  // Workstreams
  static async getWorkstreams(): Promise<Workstream[]> {
    try {
      const workstreamsJson = await AsyncStorage.getItem(WORKSTREAMS_KEY);
      if (!workstreamsJson) return [];
      
      const workstreams = JSON.parse(workstreamsJson);
      const tasks = await this.getAllTasks();
      
      return workstreams.map((ws: any) => {
        const workstreamTasks = tasks.filter(task => task.workstreamId === ws.id);
        return {
          ...ws,
          createdAt: new Date(ws.createdAt),
          taskCount: workstreamTasks.length,
          completedTasks: workstreamTasks.filter(task => task.completed).length,
        };
      });
    } catch (error) {
      console.error('Error loading workstreams:', error);
      return [];
    }
  }

  static async saveWorkstreams(workstreams: Workstream[]): Promise<void> {
    try {
      const workstreamsToSave = workstreams.map(ws => ({
        ...ws,
        taskCount: undefined,
        completedTasks: undefined,
      }));
      await AsyncStorage.setItem(WORKSTREAMS_KEY, JSON.stringify(workstreamsToSave));
    } catch (error) {
      console.error('Error saving workstreams:', error);
    }
  }

  static async createWorkstream(
    name: string,
    description?: string,
    color: string = '#14b8a6',
    links: string[] = []
  ): Promise<Workstream> {
    const newWorkstream: Workstream = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      description,
      links,
      color,
      taskCount: 0,
      completedTasks: 0,
      createdAt: new Date(),
    };

    const workstreams = await this.getWorkstreams();
    workstreams.push(newWorkstream);
    await this.saveWorkstreams(workstreams);
    
    return newWorkstream;
  }

  static async deleteWorkstream(workstreamId: string): Promise<void> {
    const workstreams = await this.getWorkstreams();
    const filteredWorkstreams = workstreams.filter(ws => ws.id !== workstreamId);
    await this.saveWorkstreams(filteredWorkstreams);
    
    // Update tasks to remove workstream reference
    const tasks = await this.getAllTasks();
    const updatedTasks = tasks.map(task => 
      task.workstreamId === workstreamId 
        ? { ...task, workstreamId: undefined, updatedAt: new Date() }
        : task
    );
    await this.saveTasks(updatedTasks);
  }
}