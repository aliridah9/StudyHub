import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Paper,
  Group,
  Badge,
  Button,
  Stack,
  Box,
  Loader,
  Center,
  ActionIcon,
  Tooltip,
  Textarea,
  Avatar,
  Divider,
  Card,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconArrowUp,
  IconFlag,
  IconCheck,
  IconCrown,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Question, Answer } from '../../types';
import { qandaApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ReportModal from '../../components/common/ReportModal';

export default function QuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAnswer, setNewAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportType, setReportType] = useState<'question' | 'answer'>('question');
  const [reportingId, setReportingId] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    
    try {
      const [questionRes, answersRes] = await Promise.all([
        qandaApi.getQuestionById(id),
        qandaApi.getAnswersByQuestion(id),
      ]);
      setQuestion(questionRes.data);
      setAnswers(answersRes.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load question',
        color: 'red',
      });
      navigate('/forum');
    } finally {
      setLoading(false);
    }
  };

  const handleUpvoteQuestion = async () => {
    if (!id) return;
    try {
      await qandaApi.upvoteQuestion(id);
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to upvote',
        color: 'red',
      });
    }
  };

  const handleUpvoteAnswer = async (answerId: string) => {
    try {
      await qandaApi.upvoteAnswer(answerId);
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to upvote',
        color: 'red',
      });
    }
  };

  const handleAcceptAnswer = async (answerId: string) => {
    try {
      await qandaApi.updateAnswer(answerId, { isAccepted: true });
      if (id) {
        await qandaApi.updateQuestion(id, { isResolved: true });
      }
      notifications.show({
        title: 'Success',
        message: 'Answer accepted!',
        color: 'green',
      });
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to accept answer',
        color: 'red',
      });
    }
  };

  const handleSubmitAnswer = async () => {
    if (!id || !newAnswer.trim()) return;

    setSubmitting(true);
    try {
      await qandaApi.createAnswer({
        content: newAnswer,
        questionId: id,
      });
      notifications.show({
        title: 'Success',
        message: 'Your answer has been posted!',
        color: 'green',
      });
      setNewAnswer('');
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to post answer',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const submitReport = async (reason: string) => {
    if (!reportingId) return;
    
    try {
      if (reportType === 'question') {
        await qandaApi.reportQuestion(reportingId, reason);
      } else {
        await qandaApi.reportAnswer(reportingId, reason);
      }
      notifications.show({
        title: 'Report Submitted',
        message: 'Thank you for your report.',
        color: 'green',
      });
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to submit report',
        color: 'red',
      });
    }
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!question) return null;

  const author = typeof question.authorId === 'object' ? question.authorId : null;
  const isQuestionAuthor = author && user && (author._id === user.id || author._id === user._id);

  return (
    <Container size="lg" py="md">
      <Button
        variant="subtle"
        leftSection={<IconArrowLeft size={16} />}
        onClick={() => navigate('/forum')}
        mb="md"
      >
        Back to Forum
      </Button>

      {/* Question */}
      <Paper shadow="sm" p="xl" radius="md" mb="lg">
        <Group justify="space-between" align="flex-start">
          <Box style={{ flex: 1 }}>
            <Group gap="xs" mb="sm">
              {question.isPriority && (
                <Badge color="yellow" leftSection={<IconCrown size={12} />}>
                  Priority
                </Badge>
              )}
              {question.isResolved && (
                <Badge color="green" leftSection={<IconCheck size={12} />}>
                  Resolved
                </Badge>
              )}
              {question.tags.map((tag) => (
                <Badge key={tag} variant="light" size="sm">
                  {tag}
                </Badge>
              ))}
            </Group>

            <Title order={2} mb="md">
              {question.title}
            </Title>

            <Text style={{ whiteSpace: 'pre-wrap' }} mb="lg">
              {question.content}
            </Text>

            <Group>
              <Avatar size="sm" color="teal" radius="xl">
                {author?.firstName?.[0] || author?.email?.[0] || '?'}
              </Avatar>
              <Text size="sm" c="dimmed">
                Asked by {author?.firstName || author?.email?.split('@')[0] || 'Anonymous'}
              </Text>
            </Group>
          </Box>

          <Stack align="center" gap={4}>
            <ActionIcon variant="subtle" color="teal" onClick={handleUpvoteQuestion}>
              <IconArrowUp size={20} />
            </ActionIcon>
            <Text fw={600} size="lg">
              {question.upvotes}
            </Text>
            <Tooltip label="Report">
              <ActionIcon
                variant="subtle"
                color="red"
                size="sm"
                onClick={() => {
                  setReportType('question');
                  setReportingId(question._id);
                  setReportModalOpen(true);
                }}
              >
                <IconFlag size={14} />
              </ActionIcon>
            </Tooltip>
          </Stack>
        </Group>
      </Paper>

      {/* Answers */}
      <Title order={3} mb="md">
        {answers.length} Answer{answers.length !== 1 ? 's' : ''}
      </Title>

      <Stack gap="md" mb="xl">
        {answers.map((answer) => {
          const answerAuthor = typeof answer.authorId === 'object' ? answer.authorId : null;
          
          return (
            <Card
              key={answer._id}
              shadow="sm"
              padding="lg"
              radius="md"
              style={{
                borderLeft: answer.isAccepted ? '4px solid #40c057' : undefined,
              }}
            >
              <Group justify="space-between" align="flex-start">
                <Box style={{ flex: 1 }}>
                  {answer.isAccepted && (
                    <Badge color="green" leftSection={<IconCheck size={12} />} mb="sm">
                      Accepted Answer
                    </Badge>
                  )}
                  
                  <Text style={{ whiteSpace: 'pre-wrap' }} mb="md">
                    {answer.content}
                  </Text>

                  <Group>
                    <Avatar size="sm" color="blue" radius="xl">
                      {answerAuthor?.firstName?.[0] || answerAuthor?.email?.[0] || '?'}
                    </Avatar>
                    <Text size="sm" c="dimmed">
                      {answerAuthor?.firstName || answerAuthor?.email?.split('@')[0] || 'Anonymous'}
                    </Text>
                  </Group>
                </Box>

                <Stack align="center" gap={4}>
                  <ActionIcon
                    variant="subtle"
                    color="teal"
                    onClick={() => handleUpvoteAnswer(answer._id)}
                  >
                    <IconArrowUp size={18} />
                  </ActionIcon>
                  <Text fw={600}>{answer.upvotes}</Text>
                  
                  {isQuestionAuthor && !answer.isAccepted && !question.isResolved && (
                    <Tooltip label="Accept as best answer">
                      <ActionIcon
                        variant="subtle"
                        color="green"
                        onClick={() => handleAcceptAnswer(answer._id)}
                      >
                        <IconCheck size={18} />
                      </ActionIcon>
                    </Tooltip>
                  )}
                  
                  <Tooltip label="Report">
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      size="sm"
                      onClick={() => {
                        setReportType('answer');
                        setReportingId(answer._id);
                        setReportModalOpen(true);
                      }}
                    >
                      <IconFlag size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Stack>
              </Group>
            </Card>
          );
        })}
      </Stack>

      {/* Add Answer */}
      <Paper shadow="sm" p="lg" radius="md">
        <Title order={4} mb="md">
          Your Answer
        </Title>
        <Textarea
          placeholder="Share your knowledge..."
          minRows={4}
          value={newAnswer}
          onChange={(e) => setNewAnswer(e.target.value)}
          mb="md"
        />
        <Group justify="flex-end">
          <Button onClick={handleSubmitAnswer} loading={submitting} disabled={!newAnswer.trim()}>
            Post Answer
          </Button>
        </Group>
      </Paper>

      <ReportModal
        opened={reportModalOpen}
        onClose={() => {
          setReportModalOpen(false);
          setReportingId(null);
        }}
        onSubmit={submitReport}
        title={reportType === 'question' ? 'Report Question' : 'Report Answer'}
      />
    </Container>
  );
}

