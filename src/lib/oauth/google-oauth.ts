import { OAuth2Client } from 'google-auth-library';
import { google } from 'googleapis';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/calendar.readonly',
];

export class GoogleOAuthService {
  private oAuth2Client: OAuth2Client;

  constructor() {
    this.oAuth2Client = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }

  /**
   * Generate the OAuth authorization URL
   */
  getAuthorizationUrl(state?: string): string {
    return this.oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent',
      state,
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokensFromCode(code: string) {
    try {
      const { tokens } = await this.oAuth2Client.getToken(code);
      this.oAuth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      console.error('Error getting tokens from code:', error);
      throw new Error('Failed to exchange authorization code for tokens');
    }
  }

  /**
   * Refresh the access token using the refresh token
   */
  async refreshAccessToken(refreshToken: string) {
    try {
      this.oAuth2Client.setCredentials({ refresh_token: refreshToken });
      const { credentials } = await this.oAuth2Client.refreshAccessToken();
      return credentials;
    } catch (error) {
      console.error('Error refreshing access token:', error);
      throw new Error('Failed to refresh access token');
    }
  }

  /**
   * Get user profile information
   */
  async getUserProfile(accessToken: string) {
    try {
      this.oAuth2Client.setCredentials({ access_token: accessToken });
      const oauth2 = google.oauth2({ version: 'v2', auth: this.oAuth2Client });
      const { data } = await oauth2.userinfo.get();
      return data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw new Error('Failed to get user profile');
    }
  }

  /**
   * Get Gmail service instance
   */
  getGmailService(accessToken: string) {
    this.oAuth2Client.setCredentials({ access_token: accessToken });
    return google.gmail({ version: 'v1', auth: this.oAuth2Client });
  }

  /**
   * Get Calendar service instance
   */
  getCalendarService(accessToken: string) {
    this.oAuth2Client.setCredentials({ access_token: accessToken });
    return google.calendar({ version: 'v3', auth: this.oAuth2Client });
  }

  /**
   * List emails from Gmail
   */
  async listEmails(accessToken: string, query?: string, maxResults: number = 20) {
    try {
      const gmail = this.getGmailService(accessToken);
      const response = await gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults,
      });

      if (!response.data.messages) {
        return [];
      }

      // Fetch full message details for each email
      const emails = await Promise.all(
        response.data.messages.map(async (message) => {
          const fullMessage = await gmail.users.messages.get({
            userId: 'me',
            id: message.id!,
            format: 'full',
          });
          return this.parseGmailMessage(fullMessage.data);
        })
      );

      return emails;
    } catch (error) {
      console.error('Error listing emails:', error);
      throw new Error('Failed to list emails');
    }
  }

  /**
   * Send an email via Gmail
   */
  async sendEmail(
    accessToken: string,
    to: string,
    subject: string,
    body: string,
    cc?: string[],
    bcc?: string[]
  ) {
    try {
      const gmail = this.getGmailService(accessToken);
      
      // Create email in RFC 2822 format
      const messageParts = [
        `To: ${to}`,
        cc && cc.length > 0 ? `Cc: ${cc.join(', ')}` : '',
        bcc && bcc.length > 0 ? `Bcc: ${bcc.join(', ')}` : '',
        `Subject: ${subject}`,
        'Content-Type: text/html; charset=utf-8',
        '',
        body,
      ].filter(Boolean).join('\n');

      const encodedMessage = Buffer.from(messageParts)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const result = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });

      return result.data;
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }

  /**
   * Parse Gmail message to a simpler format
   */
  private parseGmailMessage(message: any) {
    const headers = message.payload?.headers || [];
    const getHeader = (name: string) => 
      headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

    // Extract body
    let body = '';
    let htmlBody = '';
    
    const extractBody = (parts: any[]): void => {
      for (const part of parts) {
        if (part.mimeType === 'text/plain' && part.body?.data) {
          body = Buffer.from(part.body.data, 'base64').toString('utf-8');
        } else if (part.mimeType === 'text/html' && part.body?.data) {
          htmlBody = Buffer.from(part.body.data, 'base64').toString('utf-8');
        } else if (part.parts) {
          extractBody(part.parts);
        }
      }
    };

    if (message.payload?.parts) {
      extractBody(message.payload.parts);
    } else if (message.payload?.body?.data) {
      body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
    }

    return {
      id: message.id,
      threadId: message.threadId,
      from: getHeader('From'),
      to: getHeader('To'),
      cc: getHeader('Cc').split(',').filter(Boolean),
      bcc: getHeader('Bcc').split(',').filter(Boolean),
      subject: getHeader('Subject'),
      date: getHeader('Date'),
      body: body || htmlBody,
      htmlBody,
      snippet: message.snippet,
      labelIds: message.labelIds || [],
      isRead: !message.labelIds?.includes('UNREAD'),
      isStarred: message.labelIds?.includes('STARRED'),
      isDraft: message.labelIds?.includes('DRAFT'),
      attachments: message.payload?.parts?.filter((p: any) => p.filename) || [],
    };
  }

  /**
   * Mark email as read
   */
  async markAsRead(accessToken: string, messageId: string) {
    try {
      const gmail = this.getGmailService(accessToken);
      await gmail.users.messages.modify({
        userId: 'me',
        id: messageId,
        requestBody: {
          removeLabelIds: ['UNREAD'],
        },
      });
    } catch (error) {
      console.error('Error marking email as read:', error);
      throw new Error('Failed to mark email as read');
    }
  }

  /**
   * Delete an email
   */
  async deleteEmail(accessToken: string, messageId: string) {
    try {
      const gmail = this.getGmailService(accessToken);
      await gmail.users.messages.trash({
        userId: 'me',
        id: messageId,
      });
    } catch (error) {
      console.error('Error deleting email:', error);
      throw new Error('Failed to delete email');
    }
  }
}

export const googleOAuth = new GoogleOAuthService();