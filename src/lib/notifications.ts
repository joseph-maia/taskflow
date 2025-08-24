import { prisma } from "@/lib/prisma";
import { NotificationType } from "@prisma/client";

interface CreateNotificationData {
  type: NotificationType;
  title: string;
  message: string;
  userId: string;
  data?: any;
}

export async function createNotification(data: CreateNotificationData) {
  try {
    const notification = await prisma.notification.create({
      data,
    });
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
}

export async function createTaskAssignedNotification(
  taskId: string,
  taskTitle: string,
  assigneeId: string,
  assignerName: string
) {
  return createNotification({
    type: "TASK_ASSIGNED",
    title: "New Task Assigned",
    message: `${assignerName} assigned you to "${taskTitle}"`,
    userId: assigneeId,
    data: { taskId, taskTitle, assignerName },
  });
}

export async function createTaskUpdatedNotification(
  taskId: string,
  taskTitle: string,
  userId: string,
  updaterName: string,
  changes: string
) {
  return createNotification({
    type: "TASK_UPDATED",
    title: "Task Updated",
    message: `${updaterName} updated "${taskTitle}": ${changes}`,
    userId,
    data: { taskId, taskTitle, updaterName, changes },
  });
}

export async function createTaskCommentedNotification(
  taskId: string,
  taskTitle: string,
  userId: string,
  commenterName: string,
  comment: string
) {
  return createNotification({
    type: "TASK_COMMENTED",
    title: "New Comment",
    message: `${commenterName} commented on "${taskTitle}": ${comment.substring(0, 100)}${comment.length > 100 ? "..." : ""}`,
    userId,
    data: { taskId, taskTitle, commenterName, comment },
  });
}

export async function createTaskDueSoonNotification(
  taskId: string,
  taskTitle: string,
  userId: string,
  dueDate: Date
) {
  const timeUntilDue = dueDate.getTime() - new Date().getTime();
  const hoursUntilDue = Math.round(timeUntilDue / (1000 * 60 * 60));
  
  let message: string;
  if (hoursUntilDue <= 1) {
    message = `"${taskTitle}" is due in less than 1 hour`;
  } else if (hoursUntilDue <= 24) {
    message = `"${taskTitle}" is due in ${hoursUntilDue} hours`;
  } else {
    const daysUntilDue = Math.round(hoursUntilDue / 24);
    message = `"${taskTitle}" is due in ${daysUntilDue} days`;
  }

  return createNotification({
    type: "TASK_DUE_SOON",
    title: "Task Due Soon",
    message,
    userId,
    data: { taskId, taskTitle, dueDate: dueDate.toISOString() },
  });
}

export async function createTeamInvitationNotification(
  teamId: string,
  teamName: string,
  userId: string,
  inviterName: string
) {
  return createNotification({
    type: "TEAM_INVITATION",
    title: "Team Invitation",
    message: `${inviterName} invited you to join "${teamName}"`,
    userId,
    data: { teamId, teamName, inviterName },
  });
}

export async function createMentionNotification(
  taskId: string,
  taskTitle: string,
  userId: string,
  mentionerName: string,
  context: string
) {
  return createNotification({
    type: "MENTION",
    title: "You were mentioned",
    message: `${mentionerName} mentioned you in "${taskTitle}": ${context.substring(0, 100)}${context.length > 100 ? "..." : ""}`,
    userId,
    data: { taskId, taskTitle, mentionerName, context },
  });
}

export async function notifyTaskAssignees(
  taskId: string,
  taskTitle: string,
  assigneeIds: string[],
  assignerName: string
) {
  const notifications = assigneeIds.map(assigneeId =>
    createTaskAssignedNotification(taskId, taskTitle, assigneeId, assignerName)
  );
  
  await Promise.all(notifications);
}

export async function notifyTaskWatchers(
  taskId: string,
  taskTitle: string,
  watcherIds: string[],
  updaterName: string,
  changes: string
) {
  const notifications = watcherIds.map(watcherId =>
    createTaskUpdatedNotification(taskId, taskTitle, watcherId, updaterName, changes)
  );
  
  await Promise.all(notifications);
}