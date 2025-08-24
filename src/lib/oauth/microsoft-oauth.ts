import { ConfidentialClientApplication, AuthorizationUrlRequest, AuthorizationCodeRequest } from '@azure/msal-node';

const SCOPES = [
  'openid',
  'profile',
  'email',
  'offline_access',
  'https://graph.microsoft.com/Mail.Read',
  'https://graph.microsoft.com/Mail.Send',
  'https://graph.microsoft.com/Mail.ReadWrite',
  'https://graph.microsoft.com/Calendars.Read',
  'https://graph.microsoft.com/User.Read',
];

export class MicrosoftOAuthService {
  private msalClient: ConfidentialClientApplication;

  constructor() {
    const config = {
      auth: {
        clientId: process.env.MICROSOFT_CLIENT_ID || '',
        authority: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID || 'common'}`,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
      },
    };

    this.msalClient = new ConfidentialClientApplication(config);
  }

  /**
   * Generate the OAuth authorization URL
   */
  async getAuthorizationUrl(state?: string): Promise<string> {
    const authCodeUrlParameters: AuthorizationUrlRequest = {
      scopes: SCOPES,
      redirectUri: process.env.MICROSOFT_REDIRECT_URI || '',
      state,
    };

    const authUrl = await this.msalClient.getAuthCodeUrl(authCodeUrlParameters);
    return authUrl;
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokensFromCode(code: string) {
    try {
      const tokenRequest: AuthorizationCodeRequest = {
        code,
        scopes: SCOPES,
        redirectUri: process.env.MICROSOFT_REDIRECT_URI || '',
      };

      const response = await this.msalClient.acquireTokenByCode(tokenRequest);
      return {
        accessToken: response.accessToken,
        refreshToken: response.account?.homeAccountId, // MSAL handles refresh internally
        expiresOn: response.expiresOn,
        account: response.account,
      };
    } catch (error) {
      console.error('Error getting tokens from code:', error);
      throw new Error('Failed to exchange authorization code for tokens');
    }
  }

  /**
   * Get user profile information from Microsoft Graph
   */
  async getUserProfile(accessToken: string) {
    try {
      const response = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const profile = await response.json();
      return profile;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw new Error('Failed to get user profile');
    }
  }

  /**
   * List emails from Outlook/Microsoft
   */
  async listEmails(accessToken: string, filter?: string, top: number = 20) {
    try {
      let url = `https://graph.microsoft.com/v1.0/me/messages?$top=${top}&$select=id,subject,from,toRecipients,ccRecipients,body,bodyPreview,receivedDateTime,hasAttachments,isRead,isDraft,flag`;
      
      if (filter) {
        url += `&$filter=${encodeURIComponent(filter)}`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.parseMicrosoftEmails(data.value || []);
    } catch (error) {
      console.error('Error listing emails:', error);
      throw new Error('Failed to list emails');
    }
  }

  /**
   * Send an email via Microsoft Graph
   */
  async sendEmail(
    accessToken: string,
    to: string[],
    subject: string,
    body: string,
    cc?: string[],
    bcc?: string[]
  ) {
    try {
      const message = {
        message: {
          subject,
          body: {
            contentType: 'HTML',
            content: body,
          },
          toRecipients: to.map(email => ({
            emailAddress: { address: email },
          })),
          ccRecipients: cc?.map(email => ({
            emailAddress: { address: email },
          })) || [],
          bccRecipients: bcc?.map(email => ({
            emailAddress: { address: email },
          })) || [],
        },
      };

      const response = await fetch('https://graph.microsoft.com/v1.0/me/sendMail', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to send email: ${error}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }

  /**
   * Mark email as read
   */
  async markAsRead(accessToken: string, messageId: string) {
    try {
      const response = await fetch(
        `https://graph.microsoft.com/v1.0/me/messages/${messageId}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ isRead: true }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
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
      const response = await fetch(
        `https://graph.microsoft.com/v1.0/me/messages/${messageId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting email:', error);
      throw new Error('Failed to delete email');
    }
  }

  /**
   * Get calendar events
   */
  async getCalendarEvents(accessToken: string, startDateTime?: string, endDateTime?: string) {
    try {
      let url = 'https://graph.microsoft.com/v1.0/me/events';
      const params = new URLSearchParams();
      
      if (startDateTime && endDateTime) {
        params.append('$filter', `start/dateTime ge '${startDateTime}' and end/dateTime le '${endDateTime}'`);
      }
      
      params.append('$select', 'subject,body,bodyPreview,start,end,location,attendees,organizer');
      params.append('$orderby', 'start/dateTime');
      params.append('$top', '50');
      
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.value || [];
    } catch (error) {
      console.error('Error getting calendar events:', error);
      throw new Error('Failed to get calendar events');
    }
  }

  /**
   * Parse Microsoft emails to a simpler format
   */
  private parseMicrosoftEmails(emails: any[]) {
    return emails.map(email => ({
      id: email.id,
      conversationId: email.conversationId,
      from: email.from?.emailAddress?.address || '',
      fromName: email.from?.emailAddress?.name || '',
      to: email.toRecipients?.map((r: any) => r.emailAddress.address) || [],
      cc: email.ccRecipients?.map((r: any) => r.emailAddress.address) || [],
      bcc: email.bccRecipients?.map((r: any) => r.emailAddress.address) || [],
      subject: email.subject,
      body: email.body?.content || '',
      bodyPreview: email.bodyPreview,
      receivedDateTime: email.receivedDateTime,
      hasAttachments: email.hasAttachments,
      isRead: email.isRead,
      isDraft: email.isDraft,
      isFlagged: email.flag?.flagStatus === 'flagged',
      importance: email.importance,
      categories: email.categories || [],
    }));
  }

  /**
   * Create a draft email
   */
  async createDraft(
    accessToken: string,
    to: string[],
    subject: string,
    body: string,
    cc?: string[]
  ) {
    try {
      const draft = {
        subject,
        body: {
          contentType: 'HTML',
          content: body,
        },
        toRecipients: to.map(email => ({
          emailAddress: { address: email },
        })),
        ccRecipients: cc?.map(email => ({
          emailAddress: { address: email },
        })) || [],
      };

      const response = await fetch('https://graph.microsoft.com/v1.0/me/messages', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(draft),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating draft:', error);
      throw new Error('Failed to create draft');
    }
  }
}

export const microsoftOAuth = new MicrosoftOAuthService();