import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Card,
  Group,
  Badge,
  Button,
  TextInput,
  Textarea,
  Stack,
  Box,
  Loader,
  Center,
  Paper,
  ActionIcon,
  Tooltip,
  Modal,
  Select,
  TagsInput,
  Checkbox,
  Avatar,
} from '@mantine/core';
import {
  IconSearch,
  IconPlus,
  IconArrowUp,
  IconMessageCircle,
  IconFlag,
  IconCheck,
  IconCrown,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Question, Subject } from '../../types';
import { qandaApi, hierarchyApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ReportModal from '../../components/common/ReportModal';

export default function ForumPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportingQuestion, setReportingQuestion] = useState<Question | null>(null);
  const [filterPriority, setFilterPriority] = useState(false);
  const [filterResolved, setFilterResolved] = useState<string | null>(null);

  const { user, isPremium } = useAuth();

  // Create question form
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    content: '',
    subjectId: '',
    isPriority: false,
    tags: [] as string[],
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadData();
  }, [filterPriority, filterResolved]);

  const loadData = async () => {
    try {
      const [questionsRes, subjectsRes] = await Promise.all([
        qandaApi.getQuestions({
          isPriority: filterPriority || undefined,
          isResolved: filterResolved === 'true' ? true : filterResolved === 'false' ? false : undefined,
        }),
        hierarchyApi.getSubjects(),
      ]);
      setQuestions(questionsRes.data);
      setSubjects(subjectsRes.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load questions',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (questionId: string) => {
    try {
      await qandaApi.upvoteQuestion(questionId);
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to upvote',
        color: 'red',
      });
    }
  };

  const handleCreateQuestion = async () => {
    if (!newQuestion.title.trim() || !newQuestion.content.trim()) return;

    setCreating(true);
    try {
      await qandaApi.createQuestion({
        title: newQuestion.title,
        content: newQuestion.content,
        subjectId: newQuestion.subjectId || undefined,
        isPriority: newQuestion.isPriority,
        tags: newQuestion.tags,
      });
      notifications.show({
        title: 'Success',
        message: 'Your question has been posted!',
        color: 'green',
      });
      setCreateModalOpen(false);
      setNewQuestion({ title: '', content: '', subjectId: '', isPriority: false, tags: [] });
      loadData();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to create question',
        color: 'red',
      });
    } finally {
      setCreating(false);
    }
  };

  const submitReport = async (reason: string) => {
    if (!reportingQuestion) return;
    
    try {
      await qandaApi.reportQuestion(reportingQuestion._id, reason);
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

  const filteredQuestions = questions.filter((q) =>
    q.title.toLowerCase().includes(search.toLowerCase()) ||
    q.content.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="lg">
        <div>
          <Title order={2}>Community Forum</Title>
          <Text c="dimmed">Ask questions, share knowledge, help others</Text>
        </div>
        <Button leftSection={<IconPlus size={16} />} onClick={() => setCreateModalOpen(true)}>
          Ask Question
        </Button>
      </Group>

      {/* Filters */}
      <Group mb="lg">
        <TextInput
          placeholder="Search questions..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <Select
          placeholder="Filter by status"
          data={[
            { value: '', label: 'All' },
            { value: 'false', label: 'Open' },
            { value: 'true', label: 'Resolved' },
          ]}
          value={filterResolved}
          onChange={setFilterResolved}
          clearable
        />
        <Checkbox
          label="Priority only"
          checked={filterPriority}
          onChange={(e) => setFilterPriority(e.target.checked)}
          disabled={!isPremium}
        />
      </Group>

      {/* Questions List */}
      <Stack gap="md">
        {filteredQuestions.length === 0 ? (
          <Paper p="xl" ta="center" radius="md">
            <Text c="dimmed">No questions found</Text>
          </Paper>
        ) : (
          filteredQuestions.map((question) => {
            const author = typeof question.authorId === 'object' ? question.authorId : null;
            
            return (
              <Card key={question._id} shadow="sm" padding="lg" radius="md">
                <Group justify="space-between" align="flex-start">
                  <Box style={{ flex: 1 }}>
                    <Group gap="xs" mb="xs">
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

                    <Link
                      to={`/forum/${question._id}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <Text fw={600} size="lg" mb="xs">
                        {question.title}
                      </Text>
                    </Link>

                    <Text size="sm" c="dimmed" lineClamp={2} mb="sm">
                      {question.content}
                    </Text>

                    <Group gap="lg">
                      <Group gap="xs">
                        <Avatar size="sm" color="teal" radius="xl">
                          {author?.firstName?.[0] || author?.email?.[0] || '?'}
                        </Avatar>
                        <Text size="xs" c="dimmed">
                          {author?.firstName || author?.email?.split('@')[0] || 'Anonymous'}
                        </Text>
                      </Group>
                      <Group gap={4}>
                        <IconMessageCircle size={14} />
                        <Text size="xs" c="dimmed">
                          View answers
                        </Text>
                      </Group>
                    </Group>
                  </Box>

                  <Stack align="center" gap={4}>
                    <ActionIcon
                      variant="subtle"
                      color="teal"
                      onClick={() => handleUpvote(question._id)}
                    >
                      <IconArrowUp size={18} />
                    </ActionIcon>
                    <Text fw={600}>{question.upvotes}</Text>
                    <Tooltip label="Report">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        onClick={() => {
                          setReportingQuestion(question);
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
          })
        )}
      </Stack>

      {/* Create Question Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Ask a Question"
        size="lg"
      >
        <Stack>
          <TextInput
            label="Title"
            placeholder="What's your question?"
            value={newQuestion.title}
            onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
            required
          />

          <Textarea
            label="Details"
            placeholder="Provide more context..."
            minRows={4}
            value={newQuestion.content}
            onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
            required
          />

          <Select
            label="Subject (optional)"
            placeholder="Select a subject"
            data={subjects.map((s) => ({ value: s._id, label: s.name }))}
            value={newQuestion.subjectId}
            onChange={(v) => setNewQuestion({ ...newQuestion, subjectId: v || '' })}
            clearable
          />

          <TagsInput
            label="Tags (optional)"
            placeholder="Add tags"
            value={newQuestion.tags}
            onChange={(v) => setNewQuestion({ ...newQuestion, tags: v })}
          />

          {isPremium && (
            <Checkbox
              label="Mark as Priority Question (get faster responses)"
              checked={newQuestion.isPriority}
              onChange={(e) => setNewQuestion({ ...newQuestion, isPriority: e.target.checked })}
            />
          )}

          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateQuestion} loading={creating}>
              Post Question
            </Button>
          </Group>
        </Stack>
      </Modal>

      <ReportModal
        opened={reportModalOpen}
        onClose={() => {
          setReportModalOpen(false);
          setReportingQuestion(null);
        }}
        onSubmit={submitReport}
        title="Report Question"
      />
    </Container>
  );
}

