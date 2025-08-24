import { prisma } from "@/lib/prisma";
import { createMentionNotification } from "@/lib/notifications";

/**
 * Extract mentions from text content
 * Supports @username, @user.name, and @email@domain.com patterns
 */
export function extractMentions(text: string): string[] {
  const mentionRegex = /@([a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[a-zA-Z0-9._-]+)/g;
  const matches = text.match(mentionRegex);
  
  if (!matches) return [];
  
  // Remove @ symbol and deduplicate
  const mentions = matches.map(match => match.slice(1));
  return [...new Set(mentions)];
}

/**
 * Find users by mentions (email or name)
 */
export async function findUsersByMentions(mentions: string[], teamId?: string): Promise<any[]> {
  if (mentions.length === 0) return [];

  // Build where condition
  const whereConditions = mentions.map(mention => {
    if (mention.includes('@')) {
      // It's an email
      return { email: mention };
    } else {
      // It's a name (search in name field)
      return { name: { contains: mention, mode: 'insensitive' as const } };
    }
  });

  let users = await prisma.user.findMany({
    where: {
      OR: whereConditions,
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
    },
  });

  // If teamId is provided, filter users to only include team members
  if (teamId && users.length > 0) {
    const teamMembers = await prisma.teamMember.findMany({
      where: {
        teamId,
        userId: { in: users.map(u => u.id) },
      },
      select: { userId: true },
    });

    const teamMemberIds = new Set(teamMembers.map(tm => tm.userId));
    users = users.filter(user => teamMemberIds.has(user.id));
  }

  return users;
}

/**
 * Process mentions in a comment or task description
 */
export async function processMentions({
  content,
  taskId,
  mentionerName,
  teamId,
  excludeUserId,
}: {
  content: string;
  taskId: string;
  mentionerName: string;
  teamId?: string;
  excludeUserId?: string;
}) {
  try {
    // Extract mentions from content
    const mentions = extractMentions(content);
    
    if (mentions.length === 0) {
      return [];
    }

    // Find users by mentions
    const mentionedUsers = await findUsersByMentions(mentions, teamId);
    
    // Filter out the mentioner
    const filteredUsers = mentionedUsers.filter(user => user.id !== excludeUserId);

    // Create notifications for mentioned users
    const notificationPromises = filteredUsers.map(user =>
      createMentionNotification(
        taskId,
        `Mentioned in task discussion`, // This would be the task title in practice
        user.id,
        mentionerName,
        content
      )
    );

    await Promise.all(notificationPromises);

    return filteredUsers;
  } catch (error) {
    console.error('Error processing mentions:', error);
    return [];
  }
}

/**
 * Get team members for mention suggestions
 */
export async function getTeamMembersForMentions(teamId: string, query?: string) {
  try {
    const members = await prisma.teamMember.findMany({
      where: {
        teamId,
        ...(query && {
          user: {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
            ],
          },
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      take: 10,
    });

    return members.map(member => ({
      id: member.user.id,
      name: member.user.name,
      email: member.user.email,
      avatar: member.user.avatar,
      displayName: member.user.name || member.user.email,
    }));
  } catch (error) {
    console.error('Error getting team members for mentions:', error);
    return [];
  }
}

/**
 * Format content with mentions highlighted
 */
export function formatContentWithMentions(content: string): string {
  const mentionRegex = /@([a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[a-zA-Z0-9._-]+)/g;
  
  return content.replace(mentionRegex, (match) => {
    return `<span class="mention">${match}</span>`;
  });
}

/**
 * Validate mention format
 */
export function isValidMention(mention: string): boolean {
  // Remove @ if present
  const cleanMention = mention.startsWith('@') ? mention.slice(1) : mention;
  
  // Check if it's an email
  const emailRegex = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (emailRegex.test(cleanMention)) {
    return true;
  }
  
  // Check if it's a valid username (alphanumeric + dots, underscores, hyphens)
  const usernameRegex = /^[a-zA-Z0-9._-]+$/;
  return usernameRegex.test(cleanMention);
}

/**
 * Get mention statistics for a user
 */
export async function getMentionStats(userId: string, timeframe?: 'week' | 'month' | 'all') {
  try {
    let dateFilter = {};
    
    if (timeframe === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      dateFilter = { createdAt: { gte: oneWeekAgo } };
    } else if (timeframe === 'month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      dateFilter = { createdAt: { gte: oneMonthAgo } };
    }

    const mentionNotifications = await prisma.notification.count({
      where: {
        userId,
        type: 'MENTION',
        ...dateFilter,
      },
    });

    return {
      totalMentions: mentionNotifications,
      timeframe: timeframe || 'all',
    };
  } catch (error) {
    console.error('Error getting mention stats:', error);
    return { totalMentions: 0, timeframe: timeframe || 'all' };
  }
}