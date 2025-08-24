import { prisma } from "@/lib/prisma";
import { googleOAuth } from "@/lib/oauth/google-oauth";
import { microsoftOAuth } from "@/lib/oauth/microsoft-oauth";
import { EmailProvider } from "@prisma/client";

export class EmailSyncService {
  /**
   * Sync emails for a specific email account
   */
  async syncEmailAccount(accountId: string) {
    try {
      // Get email account details
      const account = await prisma.emailAccount.findUnique({
        where: { id: accountId },
        include: { user: true },
      });

      if (!account || !account.syncEnabled) {
        console.log(`Sync disabled or account not found: ${accountId}`);
        return;
      }

      if (!account.accessToken) {
        console.error(`No access token for account: ${accountId}`);
        return;
      }

      // Check if token needs refresh
      if (account.expiresAt && account.expiresAt < new Date()) {
        await this.refreshAccessToken(account.id, account.provider, account.refreshToken);
        // Re-fetch account with updated token
        const refreshedAccount = await prisma.emailAccount.findUnique({
          where: { id: accountId },
        });
        if (refreshedAccount) {
          account.accessToken = refreshedAccount.accessToken;
        }
      }

      // Sync based on provider
      switch (account.provider) {
        case EmailProvider.GMAIL:
          await this.syncGmailAccount(account);
          break;
        case EmailProvider.OUTLOOK:
          await this.syncOutlookAccount(account);
          break;
        default:
          console.log(`Unsupported provider: ${account.provider}`);
      }

      // Update last sync time
      await prisma.emailAccount.update({
        where: { id: accountId },
        data: { lastSyncAt: new Date() },
      });

    } catch (error) {
      console.error(`Error syncing email account ${accountId}:`, error);
      throw error;
    }
  }

  /**
   * Sync all email accounts for a user
   */
  async syncUserEmails(userId: string) {
    try {
      const accounts = await prisma.emailAccount.findMany({
        where: {
          userId,
          syncEnabled: true,
        },
      });

      const syncPromises = accounts.map(account => 
        this.syncEmailAccount(account.id).catch(err => {
          console.error(`Failed to sync account ${account.email}:`, err);
        })
      );

      await Promise.all(syncPromises);
    } catch (error) {
      console.error(`Error syncing user emails ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Sync Gmail account
   */
  private async syncGmailAccount(account: any) {
    try {
      if (!account.accessToken) return;

      // Get recent emails
      const emails = await googleOAuth.listEmails(
        account.accessToken,
        `is:unread OR newer_than:7d`,
        50
      );

      for (const email of emails) {
        // Check if email already exists
        const existingEmail = await prisma.email.findUnique({
          where: { messageId: email.id },
        });

        if (!existingEmail) {
          // Create new email record
          await prisma.email.create({
            data: {
              messageId: email.id,
              threadId: email.threadId,
              fromAccountId: account.id,
              subject: email.subject || "(No Subject)",
              body: email.body || email.snippet || "",
              htmlBody: email.htmlBody,
              cc: email.cc || [],
              bcc: email.bcc || [],
              isRead: email.isRead || false,
              isStarred: email.isStarred || false,
              isDraft: email.isDraft || false,
              labels: email.labelIds || [],
              receivedAt: email.date ? new Date(email.date) : new Date(),
              attachments: email.attachments?.length > 0 ? email.attachments : undefined,
            },
          });
        } else if (!existingEmail.isRead && email.isRead) {
          // Update read status if changed
          await prisma.email.update({
            where: { id: existingEmail.id },
            data: { isRead: true },
          });
        }
      }
    } catch (error) {
      console.error("Error syncing Gmail account:", error);
      throw error;
    }
  }

  /**
   * Sync Outlook/Microsoft account
   */
  private async syncOutlookAccount(account: any) {
    try {
      if (!account.accessToken) return;

      // Get recent emails
      const emails = await microsoftOAuth.listEmails(
        account.accessToken,
        `receivedDateTime ge ${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()}`,
        50
      );

      for (const email of emails) {
        // Check if email already exists
        const existingEmail = await prisma.email.findUnique({
          where: { messageId: email.id },
        });

        if (!existingEmail) {
          // Create new email record
          await prisma.email.create({
            data: {
              messageId: email.id,
              threadId: email.conversationId,
              fromAccountId: account.id,
              subject: email.subject || "(No Subject)",
              body: email.bodyPreview || email.body || "",
              htmlBody: email.body,
              cc: email.cc || [],
              bcc: email.bcc || [],
              isRead: email.isRead || false,
              isStarred: email.isFlagged || false,
              isDraft: email.isDraft || false,
              labels: email.categories || [],
              receivedAt: email.receivedDateTime ? new Date(email.receivedDateTime) : new Date(),
              attachments: email.hasAttachments ? { hasAttachments: true } : undefined,
            },
          });
        } else if (!existingEmail.isRead && email.isRead) {
          // Update read status if changed
          await prisma.email.update({
            where: { id: existingEmail.id },
            data: { isRead: true },
          });
        }
      }
    } catch (error) {
      console.error("Error syncing Outlook account:", error);
      throw error;
    }
  }

  /**
   * Refresh access token for an account
   */
  private async refreshAccessToken(
    accountId: string,
    provider: EmailProvider,
    refreshToken: string | null
  ) {
    if (!refreshToken) {
      console.error(`No refresh token for account ${accountId}`);
      return;
    }

    try {
      let newTokens: any;

      switch (provider) {
        case EmailProvider.GMAIL:
          newTokens = await googleOAuth.refreshAccessToken(refreshToken);
          break;
        // Microsoft handles refresh internally through MSAL
        default:
          return;
      }

      if (newTokens?.access_token) {
        await prisma.emailAccount.update({
          where: { id: accountId },
          data: {
            accessToken: newTokens.access_token,
            expiresAt: newTokens.expiry_date ? new Date(newTokens.expiry_date) : null,
          },
        });
      }
    } catch (error) {
      console.error(`Error refreshing token for account ${accountId}:`, error);
      throw error;
    }
  }

  /**
   * Send email from a connected account
   */
  async sendEmail(
    accountId: string,
    to: string[],
    subject: string,
    body: string,
    cc?: string[],
    bcc?: string[]
  ) {
    try {
      const account = await prisma.emailAccount.findUnique({
        where: { id: accountId },
      });

      if (!account || !account.accessToken) {
        throw new Error("Email account not found or not connected");
      }

      let result;

      switch (account.provider) {
        case EmailProvider.GMAIL:
          result = await googleOAuth.sendEmail(
            account.accessToken,
            to.join(", "),
            subject,
            body,
            cc,
            bcc
          );
          break;
        case EmailProvider.OUTLOOK:
          result = await microsoftOAuth.sendEmail(
            account.accessToken,
            to,
            subject,
            body,
            cc,
            bcc
          );
          break;
        default:
          throw new Error(`Unsupported provider: ${account.provider}`);
      }

      // Save sent email to database
      await prisma.email.create({
        data: {
          fromAccountId: accountId,
          subject,
          body,
          htmlBody: body,
          cc: cc || [],
          bcc: bcc || [],
          isSent: true,
          sentAt: new Date(),
        },
      });

      return result;
    } catch (error) {
      console.error("Error sending email:", error);
      throw error;
    }
  }

  /**
   * Mark email as read
   */
  async markAsRead(emailId: string) {
    try {
      const email = await prisma.email.findUnique({
        where: { id: emailId },
        include: { fromAccount: true },
      });

      if (!email || !email.messageId) {
        throw new Error("Email not found");
      }

      const account = email.fromAccount;
      if (!account.accessToken) {
        throw new Error("No access token for email account");
      }

      // Mark as read in provider
      switch (account.provider) {
        case EmailProvider.GMAIL:
          await googleOAuth.markAsRead(account.accessToken, email.messageId);
          break;
        case EmailProvider.OUTLOOK:
          await microsoftOAuth.markAsRead(account.accessToken, email.messageId);
          break;
      }

      // Update local database
      await prisma.email.update({
        where: { id: emailId },
        data: { isRead: true },
      });
    } catch (error) {
      console.error("Error marking email as read:", error);
      throw error;
    }
  }

  /**
   * Delete email
   */
  async deleteEmail(emailId: string) {
    try {
      const email = await prisma.email.findUnique({
        where: { id: emailId },
        include: { fromAccount: true },
      });

      if (!email || !email.messageId) {
        throw new Error("Email not found");
      }

      const account = email.fromAccount;
      if (!account.accessToken) {
        throw new Error("No access token for email account");
      }

      // Delete from provider
      switch (account.provider) {
        case EmailProvider.GMAIL:
          await googleOAuth.deleteEmail(account.accessToken, email.messageId);
          break;
        case EmailProvider.OUTLOOK:
          await microsoftOAuth.deleteEmail(account.accessToken, email.messageId);
          break;
      }

      // Delete from local database
      await prisma.email.delete({
        where: { id: emailId },
      });
    } catch (error) {
      console.error("Error deleting email:", error);
      throw error;
    }
  }
}

export const emailSyncService = new EmailSyncService();