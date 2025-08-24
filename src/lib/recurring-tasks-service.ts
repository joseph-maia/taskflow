import { prisma } from "@/lib/prisma";
import { CronJob } from "cron";
import { addDays, addWeeks, addMonths, addYears, isAfter, startOfDay } from "date-fns";

export class RecurringTasksService {
  private cronJobs: Map<string, CronJob> = new Map();

  /**
   * Start the recurring tasks scheduler
   */
  startScheduler() {
    // Run every day at midnight to check for tasks to create
    const job = new CronJob(
      '0 0 * * *', // Midnight every day
      async () => {
        await this.processRecurringTasks();
      },
      null,
      true,
      'UTC'
    );

    this.cronJobs.set('recurring-tasks', job);
    console.log('Recurring tasks scheduler started');
  }

  /**
   * Stop all cron jobs
   */
  stopScheduler() {
    this.cronJobs.forEach(job => job.stop());
    this.cronJobs.clear();
    console.log('Recurring tasks scheduler stopped');
  }

  /**
   * Process all recurring tasks and create new occurrences
   */
  async processRecurringTasks() {
    try {
      const today = startOfDay(new Date());
      
      // Find all recurring tasks that need to create new occurrences
      const recurringTasks = await prisma.task.findMany({
        where: {
          isRecurring: true,
          parentTaskId: null, // Only parent tasks
          OR: [
            { nextOccurrence: { lte: today } },
            { nextOccurrence: null },
          ],
        },
        include: {
          assignees: true,
          subtasks: true,
        },
      });

      for (const task of recurringTasks) {
        await this.createNextOccurrence(task);
      }
    } catch (error) {
      console.error('Error processing recurring tasks:', error);
    }
  }

  /**
   * Create the next occurrence of a recurring task
   */
  async createNextOccurrence(task: any) {
    try {
      // Check if we should stop creating occurrences
      if (task.recurringEndDate && isAfter(new Date(), task.recurringEndDate)) {
        // Mark the recurring task as completed
        await prisma.task.update({
          where: { id: task.id },
          data: { isRecurring: false },
        });
        return;
      }

      // Calculate next occurrence date
      const nextDate = this.calculateNextOccurrence(task);
      
      if (!nextDate) return;

      // Create new task occurrence
      const newTask = await prisma.task.create({
        data: {
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: 'TODO',
          dueDate: nextDate,
          projectId: task.projectId,
          columnId: task.columnId,
          creatorId: task.creatorId,
          tags: task.tags,
          parentTaskId: task.id,
          estimatedHours: task.estimatedHours,
        },
      });

      // Copy assignees
      if (task.assignees.length > 0) {
        await prisma.taskAssignee.createMany({
          data: task.assignees.map((assignee: any) => ({
            taskId: newTask.id,
            userId: assignee.userId,
          })),
        });
      }

      // Copy subtasks
      if (task.subtasks.length > 0) {
        await prisma.subtask.createMany({
          data: task.subtasks.map((subtask: any) => ({
            title: subtask.title,
            taskId: newTask.id,
            position: subtask.position,
          })),
        });
      }

      // Update parent task's next occurrence
      const followingOccurrence = this.calculateNextOccurrence({
        ...task,
        dueDate: nextDate,
      });

      await prisma.task.update({
        where: { id: task.id },
        data: { nextOccurrence: followingOccurrence },
      });

      // Send notifications to assignees
      await this.notifyAssignees(newTask.id, task.assignees);

    } catch (error) {
      console.error(`Error creating occurrence for task ${task.id}:`, error);
    }
  }

  /**
   * Calculate the next occurrence date based on recurring pattern
   */
  private calculateNextOccurrence(task: any): Date | null {
    const baseDate = task.dueDate || task.nextOccurrence || new Date();
    const interval = task.recurringInterval || 1;

    switch (task.recurringPattern) {
      case 'daily':
        return addDays(baseDate, interval);
      
      case 'weekly':
        // If specific days are set, find the next matching day
        if (task.recurringDays && task.recurringDays.length > 0) {
          return this.getNextWeekdayOccurrence(baseDate, task.recurringDays);
        }
        return addWeeks(baseDate, interval);
      
      case 'monthly':
        return addMonths(baseDate, interval);
      
      case 'yearly':
        return addYears(baseDate, interval);
      
      default:
        return null;
    }
  }

  /**
   * Get the next occurrence for specific weekdays
   */
  private getNextWeekdayOccurrence(baseDate: Date, weekdays: string[]): Date {
    const dayMap: { [key: string]: number } = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
    };

    let nextDate = addDays(baseDate, 1);
    const maxDays = 7; // Maximum days to check
    
    for (let i = 0; i < maxDays; i++) {
      const dayName = Object.keys(dayMap).find(
        key => dayMap[key] === nextDate.getDay()
      );
      
      if (dayName && weekdays.includes(dayName)) {
        return nextDate;
      }
      
      nextDate = addDays(nextDate, 1);
    }

    return nextDate;
  }

  /**
   * Notify assignees about new task occurrence
   */
  private async notifyAssignees(taskId: string, assignees: any[]) {
    try {
      const task = await prisma.task.findUnique({
        where: { id: taskId },
        include: { project: true },
      });

      if (!task) return;

      for (const assignee of assignees) {
        await prisma.notification.create({
          data: {
            type: 'TASK_ASSIGNED',
            title: 'Recurring Task Created',
            message: `A new occurrence of "${task.title}" has been created`,
            userId: assignee.userId,
            data: { taskId },
          },
        });
      }
    } catch (error) {
      console.error('Error notifying assignees:', error);
    }
  }

  /**
   * Create a recurring task
   */
  async createRecurringTask(data: {
    title: string;
    description?: string;
    priority?: string;
    projectId: string;
    creatorId: string;
    pattern: string;
    interval?: number;
    weekdays?: string[];
    endDate?: Date;
    dueDate?: Date;
    assigneeIds?: string[];
    tags?: string[];
    estimatedHours?: number;
  }) {
    try {
      // Calculate first occurrence
      const firstOccurrence = data.dueDate || this.calculateNextOccurrence({
        recurringPattern: data.pattern,
        recurringInterval: data.interval,
        recurringDays: data.weekdays,
        dueDate: new Date(),
      });

      // Create the parent recurring task
      const task = await prisma.task.create({
        data: {
          title: data.title,
          description: data.description,
          priority: data.priority as any || 'MEDIUM',
          projectId: data.projectId,
          creatorId: data.creatorId,
          isRecurring: true,
          recurringPattern: data.pattern,
          recurringInterval: data.interval,
          recurringDays: data.weekdays || [],
          recurringEndDate: data.endDate,
          nextOccurrence: firstOccurrence,
          dueDate: firstOccurrence,
          tags: data.tags || [],
          estimatedHours: data.estimatedHours,
        },
      });

      // Add assignees if provided
      if (data.assigneeIds && data.assigneeIds.length > 0) {
        await prisma.taskAssignee.createMany({
          data: data.assigneeIds.map(userId => ({
            taskId: task.id,
            userId,
          })),
        });
      }

      // Create the first occurrence immediately
      await this.createNextOccurrence({
        ...task,
        assignees: data.assigneeIds?.map(userId => ({ userId })) || [],
        subtasks: [],
      });

      return task;
    } catch (error) {
      console.error('Error creating recurring task:', error);
      throw error;
    }
  }

  /**
   * Update a recurring task
   */
  async updateRecurringTask(taskId: string, updates: any, updateFutureOnly: boolean = true) {
    try {
      // Update the parent task
      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: updates,
      });

      if (!updateFutureOnly) {
        // Update all child occurrences that haven't been completed
        await prisma.task.updateMany({
          where: {
            parentTaskId: taskId,
            status: { not: 'DONE' },
          },
          data: {
            title: updates.title,
            description: updates.description,
            priority: updates.priority,
            tags: updates.tags,
            estimatedHours: updates.estimatedHours,
          },
        });
      }

      return updatedTask;
    } catch (error) {
      console.error('Error updating recurring task:', error);
      throw error;
    }
  }

  /**
   * Stop a recurring task
   */
  async stopRecurringTask(taskId: string) {
    try {
      const task = await prisma.task.update({
        where: { id: taskId },
        data: {
          isRecurring: false,
          nextOccurrence: null,
        },
      });

      return task;
    } catch (error) {
      console.error('Error stopping recurring task:', error);
      throw error;
    }
  }
}

export const recurringTasksService = new RecurringTasksService();