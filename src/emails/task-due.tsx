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

interface TaskDueEmailProps {
  recipientName: string;
  taskTitle: string;
  taskDescription?: string;
  projectName: string;
  dueDate: Date;
  taskUrl: string;
}

export const TaskDueEmail = ({
  recipientName = 'John Doe',
  taskTitle = 'Complete API Documentation',
  taskDescription = 'Write comprehensive API documentation for the new endpoints.',
  projectName = 'TaskFlow Development',
  dueDate = new Date('2024-01-15'),
  taskUrl = 'https://taskflow.com/tasks/123',
}: TaskDueEmailProps) => {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getTimeUntilDue = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (diff < 0) return 'Overdue';
    if (hours < 1) return 'Due in less than 1 hour';
    if (hours < 24) return `Due in ${hours} hours`;
    return `Due in ${days} days`;
  };

  const isOverdue = dueDate.getTime() < new Date().getTime();
  const urgencyColor = isOverdue ? '#dc2626' : '#f59e0b';

  return (
    <Html>
      <Head />
      <Preview>Task reminder: {taskTitle} is due soon</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={box}>
            <Heading style={{ ...h1, color: urgencyColor }}>
              {isOverdue ? 'Task Overdue' : 'Task Due Soon'}
            </Heading>
            <Text style={text}>Hi {recipientName},</Text>
            <Text style={text}>
              This is a reminder that your task{' '}
              <strong>"{taskTitle}"</strong> in the{' '}
              <strong>{projectName}</strong> project is{' '}
              {isOverdue ? 'overdue' : 'due soon'}.
            </Text>
            
            <Section style={{ ...taskCard, borderColor: urgencyColor }}>
              <Heading style={taskTitle}>{taskTitle}</Heading>
              {taskDescription && (
                <Text style={taskDescription}>{taskDescription}</Text>
              )}
              <Text style={projectLabel}>Project: {projectName}</Text>
              <Text style={{ ...dueDateText, color: urgencyColor }}>
                {getTimeUntilDue(dueDate)} - {formatDate(dueDate)}
              </Text>
            </Section>

            <Section style={buttonContainer}>
              <Button style={{ ...button, backgroundColor: urgencyColor }} href={taskUrl}>
                {isOverdue ? 'Update Task' : 'Complete Task'}
              </Button>
            </Section>

            {!isOverdue && (
              <Text style={urgentText}>
                💡 <strong>Tip:</strong> Complete this task before the deadline to keep your project on track!
              </Text>
            )}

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
  border: '2px solid',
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
  fontSize: '14px',
  fontWeight: 'bold',
  margin: '8px 0 0 0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
};

const urgentText = {
  backgroundColor: '#fef3cd',
  border: '1px solid #f59e0b',
  borderRadius: '6px',
  color: '#92400e',
  fontSize: '14px',
  padding: '12px',
  margin: '16px 0',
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