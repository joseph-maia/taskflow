import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface TaskAssignedEmailProps {
  recipientName: string;
  taskTitle: string;
  taskDescription?: string;
  projectName: string;
  assignerName: string;
  dueDate?: Date;
  taskUrl: string;
}

export const TaskAssignedEmail = ({
  recipientName = 'John Doe',
  taskTitle = 'Complete API Documentation',
  taskDescription = 'Write comprehensive API documentation for the new endpoints.',
  projectName = 'TaskFlow Development',
  assignerName = 'Jane Smith',
  dueDate = new Date('2024-01-15'),
  taskUrl = 'https://taskflow.com/tasks/123',
}: TaskAssignedEmailProps) => {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Html>
      <Head />
      <Preview>You've been assigned a new task: {taskTitle}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={box}>
            <Heading style={h1}>Task Assigned</Heading>
            <Text style={text}>Hi {recipientName},</Text>
            <Text style={text}>
              <strong>{assignerName}</strong> has assigned you a new task in the{' '}
              <strong>{projectName}</strong> project.
            </Text>
            
            <Section style={taskCard}>
              <Heading style={taskTitle}>{taskTitle}</Heading>
              {taskDescription && (
                <Text style={taskDescription}>{taskDescription}</Text>
              )}
              <Text style={projectLabel}>Project: {projectName}</Text>
              {dueDate && (
                <Text style={dueDateText}>
                  Due: {formatDate(dueDate)}
                </Text>
              )}
            </Section>

            <Section style={buttonContainer}>
              <Button style={button} href={taskUrl}>
                View Task
              </Button>
            </Section>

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

const taskCard = {
  backgroundColor: '#f9fafb',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 0',
};

const taskTitle = {
  color: '#111827',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '0 0 12px 0',
};

const taskDescription = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '20px',
  margin: '8px 0 16px 0',
};

const projectLabel = {
  color: '#3B82F6',
  fontSize: '14px',
  fontWeight: '500',
  margin: '8px 0',
};

const dueDateText = {
  color: '#dc2626',
  fontSize: '14px',
  fontWeight: '500',
  margin: '8px 0 0 0',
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
  padding: '12px 24px',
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