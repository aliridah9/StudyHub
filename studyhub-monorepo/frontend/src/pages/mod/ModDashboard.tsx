import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Tabs,
  Table,
  Badge,
  Button,
  Group,
  Loader,
  Center,
  Paper,
  Stack,
  rem,
} from '@mantine/core';
import {
  IconFileText,
  IconMessageCircle,
  IconCheck,
  IconX,
  IconFlag,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Resource, Question, Answer, ResourceStatus } from '../../types';
import { resourcesApi, qandaApi } from '../../services/api';

export default function ModDashboard() {
  const [pendingResources, setPendingResources] = useState<Resource[]>([]);
  const [reportedResources, setReportedResources] = useState<Resource[]>([]);
  const [reportedQuestions, setReportedQuestions] = useState<Question[]>([]);
  const [reportedAnswers, setReportedAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pendingRes, reportedRes, reportedQ, reportedA] = await Promise.all([
        resourcesApi.getPending(),
        resourcesApi.getReported(),
        qandaApi.getReportedQuestions(),
        qandaApi.getReportedAnswers(),
      ]);
      setPendingResources(pendingRes.data);
      setReportedResources(reportedRes.data);
      setReportedQuestions(reportedQ.data);
      setReportedAnswers(reportedA.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load moderation data',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveResource = async (id: string) => {
    try {
      await resourcesApi.updateStatus(id, ResourceStatus.Approved);
      notifications.show({ title: 'Approved', message: 'Resource approved', color: 'green' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to approve', color: 'red' });
    }
  };

  const handleRejectResource = async (id: string) => {
    try {
      await resourcesApi.updateStatus(id, ResourceStatus.Rejected);
      notifications.show({ title: 'Rejected', message: 'Resource rejected', color: 'orange' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to reject', color: 'red' });
    }
  };

  const handleDismissResourceReport = async (id: string) => {
    try {
      await resourcesApi.update(id, { isReported: false, reportReason: null });
      notifications.show({ title: 'Dismissed', message: 'Report dismissed', color: 'blue' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to dismiss', color: 'red' });
    }
  };

  const handleDismissQuestionReport = async (id: string) => {
    try {
      await qandaApi.updateQuestion(id, { isReported: false, reportReason: null });
      notifications.show({ title: 'Dismissed', message: 'Report dismissed', color: 'blue' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to dismiss', color: 'red' });
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Delete this question?')) return;
    try {
      await qandaApi.deleteQuestion(id);
      notifications.show({ title: 'Deleted', message: 'Question deleted', color: 'green' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  const handleDismissAnswerReport = async (id: string) => {
    try {
      await qandaApi.updateAnswer(id, { isReported: false, reportReason: null });
      notifications.show({ title: 'Dismissed', message: 'Report dismissed', color: 'blue' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to dismiss', color: 'red' });
    }
  };

  const handleDeleteAnswer = async (id: string) => {
    if (!confirm('Delete this answer?')) return;
    try {
      await qandaApi.deleteAnswer(id);
      notifications.show({ title: 'Deleted', message: 'Answer deleted', color: 'green' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="xl" py="md">
      <Title order={2} mb="lg">
        Moderation Dashboard
      </Title>

      <Tabs defaultValue="pending">
        <Tabs.List mb="xl">
          <Tabs.Tab
            value="pending"
            leftSection={<IconFileText size={rem(14)} />}
            rightSection={
              <Badge size="sm" variant="filled">
                {pendingResources.length}
              </Badge>
            }
          >
            Pending Resources
          </Tabs.Tab>
          <Tabs.Tab
            value="reported-resources"
            leftSection={<IconFlag size={rem(14)} />}
            rightSection={
              <Badge size="sm" color="red" variant="filled">
                {reportedResources.length}
              </Badge>
            }
          >
            Reported Resources
          </Tabs.Tab>
          <Tabs.Tab
            value="reported-qanda"
            leftSection={<IconMessageCircle size={rem(14)} />}
            rightSection={
              <Badge size="sm" color="red" variant="filled">
                {reportedQuestions.length + reportedAnswers.length}
              </Badge>
            }
          >
            Reported Q&A
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pending">
          {pendingResources.length === 0 ? (
            <Paper p="xl" ta="center" radius="md">
              <Text c="dimmed">No pending resources to review</Text>
            </Paper>
          ) : (
            <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Contributor</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {pendingResources.map((resource) => {
                    const contributor =
                      typeof resource.contributorId === 'object'
                        ? resource.contributorId
                        : null;
                    
                    return (
                      <Table.Tr key={resource._id}>
                        <Table.Td>
                          <Text fw={500}>{resource.title}</Text>
                          {resource.description && (
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {resource.description}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light">{resource.type}</Badge>
                        </Table.Td>
                        <Table.Td>
                          {contributor?.firstName || contributor?.email || 'Unknown'}
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs">
                            <Button
                              size="xs"
                              color="green"
                              leftSection={<IconCheck size={14} />}
                              onClick={() => handleApproveResource(resource._id)}
                            >
                              Approve
                            </Button>
                            <Button
                              size="xs"
                              color="red"
                              variant="light"
                              leftSection={<IconX size={14} />}
                              onClick={() => handleRejectResource(resource._id)}
                            >
                              Reject
                            </Button>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="reported-resources">
          {reportedResources.length === 0 ? (
            <Paper p="xl" ta="center" radius="md">
              <Text c="dimmed">No reported resources</Text>
            </Paper>
          ) : (
            <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Report Reason</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {reportedResources.map((resource) => (
                    <Table.Tr key={resource._id}>
                      <Table.Td>
                        <Text fw={500}>{resource.title}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="red">
                          {resource.reportReason || 'No reason provided'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Button
                            size="xs"
                            variant="light"
                            onClick={() => handleDismissResourceReport(resource._id)}
                          >
                            Dismiss
                          </Button>
                          <Button
                            size="xs"
                            color="red"
                            onClick={() => handleRejectResource(resource._id)}
                          >
                            Remove
                          </Button>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="reported-qanda">
          <Stack gap="xl">
            <div>
              <Text fw={600} mb="md">
                Reported Questions ({reportedQuestions.length})
              </Text>
              {reportedQuestions.length === 0 ? (
                <Paper p="lg" ta="center" radius="md">
                  <Text c="dimmed">No reported questions</Text>
                </Paper>
              ) : (
                <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Question</Table.Th>
                        <Table.Th>Report Reason</Table.Th>
                        <Table.Th>Actions</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {reportedQuestions.map((question) => (
                        <Table.Tr key={question._id}>
                          <Table.Td>
                            <Text fw={500} lineClamp={1}>
                              {question.title}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="red">
                              {question.reportReason || 'No reason'}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Button
                                size="xs"
                                variant="light"
                                onClick={() => handleDismissQuestionReport(question._id)}
                              >
                                Dismiss
                              </Button>
                              <Button
                                size="xs"
                                color="red"
                                onClick={() => handleDeleteQuestion(question._id)}
                              >
                                Delete
                              </Button>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Paper>
              )}
            </div>

            <div>
              <Text fw={600} mb="md">
                Reported Answers ({reportedAnswers.length})
              </Text>
              {reportedAnswers.length === 0 ? (
                <Paper p="lg" ta="center" radius="md">
                  <Text c="dimmed">No reported answers</Text>
                </Paper>
              ) : (
                <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Answer</Table.Th>
                        <Table.Th>Report Reason</Table.Th>
                        <Table.Th>Actions</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {reportedAnswers.map((answer) => (
                        <Table.Tr key={answer._id}>
                          <Table.Td>
                            <Text size="sm" lineClamp={2}>
                              {answer.content}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="red">
                              {answer.reportReason || 'No reason'}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Button
                                size="xs"
                                variant="light"
                                onClick={() => handleDismissAnswerReport(answer._id)}
                              >
                                Dismiss
                              </Button>
                              <Button
                                size="xs"
                                color="red"
                                onClick={() => handleDeleteAnswer(answer._id)}
                              >
                                Delete
                              </Button>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Paper>
              )}
            </div>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}

