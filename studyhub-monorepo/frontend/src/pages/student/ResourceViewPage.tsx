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
  ThemeIcon,
  Divider,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconDownload,
  IconEye,
  IconFlag,
  IconFileText,
  IconTestPipe,
  IconVideo,
  IconBrain,
  IconExternalLink,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Resource, ResourceType } from '../../types';
import { resourcesApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ReportModal from '../../components/common/ReportModal';

const resourceTypeIcons: Record<ResourceType, React.ReactNode> = {
  [ResourceType.Note]: <IconFileText size={24} />,
  [ResourceType.Test]: <IconTestPipe size={24} />,
  [ResourceType.Video]: <IconVideo size={24} />,
  [ResourceType.MindMap]: <IconBrain size={24} />,
};

export default function ResourceViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const { isPremium } = useAuth();

  useEffect(() => {
    loadResource();
  }, [id]);

  const loadResource = async () => {
    if (!id) return;
    
    try {
      const res = await resourcesApi.getById(id);
      setResource(res.data);
      
      // Track view
      await resourcesApi.trackView(id);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load resource',
        color: 'red',
      });
      navigate('/library');
    } finally {
      setLoading(false);
    }
  };

  const submitReport = async (reason: string) => {
    if (!resource) return;
    
    try {
      await resourcesApi.report(resource._id, reason);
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

  if (!resource) {
    return null;
  }

  // Check premium access
  if (resource.isPremium && !isPremium) {
    return (
      <Container size="md" py="xl">
        <Paper p="xl" ta="center" radius="md" shadow="sm">
          <ThemeIcon size={64} radius="xl" color="yellow" variant="light" mb="md">
            <IconEye size={32} />
          </ThemeIcon>
          <Title order={2} mb="xs">
            Premium Content
          </Title>
          <Text c="dimmed" mb="lg">
            This resource is only available to Premium subscribers.
          </Text>
          <Button color="yellow">Upgrade to Premium</Button>
        </Paper>
      </Container>
    );
  }

  const gradeName = typeof resource.gradeId === 'object' ? resource.gradeId.name : '';
  const subjectName = typeof resource.subjectId === 'object' ? resource.subjectId.name : '';
  const contributorName = typeof resource.contributorId === 'object' 
    ? resource.contributorId.firstName || resource.contributorId.email
    : '';

  return (
    <Container size="lg" py="md">
      <Button
        variant="subtle"
        leftSection={<IconArrowLeft size={16} />}
        onClick={() => navigate('/library')}
        mb="md"
      >
        Back to Library
      </Button>

      <Paper shadow="sm" p="xl" radius="md">
        <Group justify="space-between" mb="lg">
          <Group>
            <ThemeIcon size={48} radius="md" variant="light" color="teal">
              {resourceTypeIcons[resource.type]}
            </ThemeIcon>
            <div>
              <Group gap="xs">
                <Title order={2}>{resource.title}</Title>
                {resource.isPremium && (
                  <Badge color="yellow" variant="filled">
                    Premium
                  </Badge>
                )}
              </Group>
              <Group gap="xs" mt={4}>
                <Badge variant="light">{resource.type}</Badge>
                <Text size="sm" c="dimmed">
                  {gradeName} • {subjectName}
                </Text>
              </Group>
            </div>
          </Group>

          <Group>
            <Tooltip label="Report">
              <ActionIcon
                variant="subtle"
                color="red"
                onClick={() => setReportModalOpen(true)}
              >
                <IconFlag size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        <Divider my="md" />

        {resource.description && (
          <Box mb="lg">
            <Text fw={500} mb="xs">
              Description
            </Text>
            <Text c="dimmed">{resource.description}</Text>
          </Box>
        )}

        <Group gap="xl" mb="lg">
          <div>
            <Text size="sm" c="dimmed">
              Contributed by
            </Text>
            <Text fw={500}>{contributorName}</Text>
          </div>
          <div>
            <Text size="sm" c="dimmed">
              Views
            </Text>
            <Text fw={500}>{resource.engagementCount}</Text>
          </div>
        </Group>

        <Divider my="md" />

        {/* Resource Content / Download */}
        <Box
          p="xl"
          style={{
            background: '#f8fafa',
            borderRadius: 12,
            textAlign: 'center',
          }}
        >
          <ThemeIcon size={64} radius="xl" variant="light" mb="md">
            <IconDownload size={32} />
          </ThemeIcon>
          <Title order={3} mb="xs">
            Access Resource
          </Title>
          <Text c="dimmed" mb="lg">
            {resource.type === 'Video'
              ? 'Watch the video content'
              : 'Download the resource file'}
          </Text>
          <Group justify="center">
            {resource.fileUrl ? (
              <Button
                component="a"
                href={resource.fileUrl}
                target="_blank"
                leftSection={<IconExternalLink size={16} />}
              >
                Open Resource
              </Button>
            ) : resource.filePath ? (
              <Button
                leftSection={<IconDownload size={16} />}
                onClick={() => {
                  // In a real app, this would trigger a download
                  notifications.show({
                    title: 'Download Started',
                    message: 'Your file is being downloaded.',
                    color: 'green',
                  });
                }}
              >
                Download File
              </Button>
            ) : (
              <Text c="dimmed">No file available</Text>
            )}
          </Group>
        </Box>
      </Paper>

      <ReportModal
        opened={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={submitReport}
        title="Report Resource"
      />
    </Container>
  );
}

