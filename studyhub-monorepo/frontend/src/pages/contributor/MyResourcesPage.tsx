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
  Stack,
  Loader,
  Center,
  Paper,
  ThemeIcon,
  SimpleGrid,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconPlus,
  IconFileText,
  IconTestPipe,
  IconVideo,
  IconBrain,
  IconEye,
  IconEdit,
  IconTrash,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Resource, ResourceType, ResourceStatus } from '../../types';
import { resourcesApi } from '../../services/api';

const resourceTypeIcons: Record<ResourceType, React.ReactNode> = {
  [ResourceType.Note]: <IconFileText size={20} />,
  [ResourceType.Test]: <IconTestPipe size={20} />,
  [ResourceType.Video]: <IconVideo size={20} />,
  [ResourceType.MindMap]: <IconBrain size={20} />,
};

const statusColors: Record<ResourceStatus, string> = {
  [ResourceStatus.Pending]: 'yellow',
  [ResourceStatus.Approved]: 'green',
  [ResourceStatus.Rejected]: 'red',
};

export default function MyResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      const res = await resourcesApi.getMy();
      setResources(res.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load resources',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;

    try {
      await resourcesApi.delete(id);
      notifications.show({
        title: 'Deleted',
        message: 'Resource has been deleted',
        color: 'green',
      });
      loadResources();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to delete resource',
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

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="lg">
        <div>
          <Title order={2}>My Resources</Title>
          <Text c="dimmed">Manage your contributed resources</Text>
        </div>
        <Button component={Link} to="/upload" leftSection={<IconPlus size={16} />}>
          Upload New
        </Button>
      </Group>

      {resources.length === 0 ? (
        <Paper p="xl" ta="center" radius="md">
          <ThemeIcon size={48} radius="xl" variant="light" mb="md" mx="auto">
            <IconFileText size={24} />
          </ThemeIcon>
          <Text c="dimmed" mb="md">
            You haven't uploaded any resources yet
          </Text>
          <Button component={Link} to="/upload" variant="light">
            Upload Your First Resource
          </Button>
        </Paper>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {resources.map((resource) => {
            const gradeName =
              typeof resource.gradeId === 'object' ? resource.gradeId.name : '';
            const subjectName =
              typeof resource.subjectId === 'object' ? resource.subjectId.name : '';

            return (
              <Card key={resource._id} shadow="sm" padding="lg" radius="md">
                <Group justify="space-between" mb="xs">
                  <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color="teal">
                      {resourceTypeIcons[resource.type]}
                    </ThemeIcon>
                    <Badge variant="light" size="sm">
                      {resource.type}
                    </Badge>
                  </Group>
                  <Badge color={statusColors[resource.status]} size="sm">
                    {resource.status}
                  </Badge>
                </Group>

                <Text fw={600} lineClamp={2}>
                  {resource.title}
                </Text>

                {resource.description && (
                  <Text size="sm" c="dimmed" mt="xs" lineClamp={2}>
                    {resource.description}
                  </Text>
                )}

                <Text size="xs" c="dimmed" mt="sm">
                  {gradeName} • {subjectName}
                </Text>

                <Group gap="xs" mt="md">
                  <Badge variant="light" leftSection={<IconEye size={12} />}>
                    {resource.engagementCount} views
                  </Badge>
                  {resource.isPremium && (
                    <Badge color="yellow" variant="filled" size="sm">
                      Premium
                    </Badge>
                  )}
                </Group>

                <Group mt="md" gap="xs">
                  <Button
                    component={Link}
                    to={`/library/${resource._id}`}
                    variant="light"
                    size="xs"
                    style={{ flex: 1 }}
                  >
                    View
                  </Button>
                  <Tooltip label="Delete">
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => handleDelete(resource._id)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Card>
            );
          })}
        </SimpleGrid>
      )}
    </Container>
  );
}

