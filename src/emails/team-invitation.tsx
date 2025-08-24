import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface TeamInvitationEmailProps {
  recipientName: string;
  teamName: string;
  inviterName: string;
  invitationUrl: string;
}

export const TeamInvitationEmail = ({
  recipientName = 'John Doe',
  teamName = 'TaskFlow Development Team',
  inviterName = 'Jane Smith',
  invitationUrl = 'https://taskflow.com/invitations/123',
}: TeamInvitationEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>You're invited to join {teamName} on TaskFlow</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={box}>
            <Heading style={h1}>Team Invitation</Heading>
            <Text style={text}>Hi {recipientName},</Text>
            <Text style={text}>
              Great news! <strong>{inviterName}</strong> has invited you to join the{' '}
              <strong>{teamName}</strong> team on TaskFlow.
            </Text>
            
            <Section style={invitationCard}>
              <Text style={teamNameText}>{teamName}</Text>
              <Text style={inviterText}>Invited by {inviterName}</Text>
            </Section>

            <Text style={text}>
              TaskFlow is a powerful project management platform that helps teams
              collaborate effectively, track progress, and deliver projects on time.
            </Text>

            <Section style={featuresSection}>
              <Text style={featuresTitle}>What you can do with TaskFlow:</Text>
              <Text style={feature}>✅ Manage tasks with Kanban boards</Text>
              <Text style={feature}>📊 Track project progress and analytics</Text>
              <Text style={feature}>💬 Collaborate with team members</Text>
              <Text style={feature}>📧 Integrate with your email workflow</Text>
              <Text style={feature}>📱 Access from any device</Text>
            </Section>

            <Section style={buttonContainer}>
              <Button style={button} href={invitationUrl}>
                Join Team
              </Button>
            </Section>

            <Text style={noteText}>
              <strong>Note:</strong> This invitation will expire in 7 days. If you don't
              want to join this team, you can safely ignore this email.
            </Text>

            <Hr style={hr} />
            <Text style={footer}>
              Need help? Reply to this email or visit our{' '}
              <Link href="https://taskflow.com/support" style={link}>
                support center
              </Link>
              .
            </Text>
            <Text style={footer}>
              Best regards,<br />
              The TaskFlow Team
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
};

const box = {
  padding: '0 48px',
};

const h1 = {
  color: '#3B82F6',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '40px 0',
  padding: '0',
};

const text = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 0',
};

const invitationCard = {
  backgroundColor: '#f0f9ff',
  border: '2px solid #3B82F6',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 0',
  textAlign: 'center' as const,
};

const teamNameText = {
  color: '#1e40af',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '0 0 8px 0',
};

const inviterText = {
  color: '#6b7280',
  fontSize: '14px',
  margin: '0',
};

const featuresSection = {
  backgroundColor: '#f9fafb',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
};

const featuresTitle = {
  color: '#111827',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0 0 16px 0',
};

const feature = {
  color: '#374151',
  fontSize: '14px',
  lineHeight: '20px',
  margin: '8px 0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#3B82F6',
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 28px',
};

const noteText = {
  backgroundColor: '#fef3cd',
  border: '1px solid #f59e0b',
  borderRadius: '6px',
  color: '#92400e',
  fontSize: '14px',
  padding: '12px',
  margin: '24px 0',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
};

const footer = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '20px',
  margin: '16px 0',
};

const link = {
  color: '#3B82F6',
  textDecoration: 'underline',
};