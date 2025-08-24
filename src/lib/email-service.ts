import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import { TaskAssignedEmail } from '@/emails/task-assigned';
import { TaskDueEmail } from '@/emails/task-due';
import { TeamInvitationEmail } from '@/emails/team-invitation';

interface EmailConfig {
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
  };
  from: {
    name: string;
    email: string;
  };
}

const emailConfig: EmailConfig = {
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  },
  from: {
    name: process.env.EMAIL_FROM_NAME || 'TaskFlow',
    email: process.env.EMAIL_FROM || 'noreply@taskflow.com',
  },
};

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter(emailConfig.smtp);
  }

  private async sendEmail(to: string, subject: string, html: string) {
    try {
      if (!emailConfig.smtp.auth.user || !emailConfig.smtp.auth.pass) {
        console.warn('Email service not configured, skipping email send');
        return;
      }

      const info = await this.transporter.sendMail({
        from: `${emailConfig.from.name} <${emailConfig.from.email}>`,
        to,
        subject,
        html,
      });

      console.log('Email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  async sendTaskAssignedEmail(data: {
    recipientEmail: string;
    recipientName: string;
    taskTitle: string;
    taskDescription?: string;
    projectName: string;
    assignerName: string;
    dueDate?: Date;
    taskUrl: string;
  }) {
    const html = render(TaskAssignedEmail(data));
    
    await this.sendEmail(
      data.recipientEmail,
      `Task Assigned: ${data.taskTitle}`,
      html
    );
  }

  async sendTaskDueEmail(data: {
    recipientEmail: string;
    recipientName: string;
    taskTitle: string;
    taskDescription?: string;
    projectName: string;
    dueDate: Date;
    taskUrl: string;
  }) {
    const html = render(TaskDueEmail(data));
    
    await this.sendEmail(
      data.recipientEmail,
      `Task Due Soon: ${data.taskTitle}`,
      html
    );
  }

  async sendTeamInvitationEmail(data: {
    recipientEmail: string;
    recipientName: string;
    teamName: string;
    inviterName: string;
    invitationUrl: string;
  }) {
    const html = render(TeamInvitationEmail(data));
    
    await this.sendEmail(
      data.recipientEmail,
      `You're invited to join ${data.teamName}`,
      html
    );
  }

  async sendTaskCommentEmail(data: {
    recipientEmail: string;
    recipientName: string;
    taskTitle: string;
    commenterName: string;
    comment: string;
    taskUrl: string;
  }) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3B82F6;">New Comment on Task</h2>
        <p>Hi ${data.recipientName},</p>
        <p><strong>${data.commenterName}</strong> left a comment on the task <strong>"${data.taskTitle}"</strong>:</p>
        <blockquote style="border-left: 4px solid #3B82F6; padding-left: 16px; margin: 16px 0; color: #666;">
          ${data.comment}
        </blockquote>
        <a href="${data.taskUrl}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 16px;">View Task</a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          Best regards,<br>
          The TaskFlow Team
        </p>
      </div>
    `;
    
    await this.sendEmail(
      data.recipientEmail,
      `New comment on: ${data.taskTitle}`,
      html
    );
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('Email service connection verified');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();