import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Card,
  Group,
  Badge,
  SimpleGrid,
  Select,
  TextInput,
  Stack,
  Box,
  ThemeIcon,
  Loader,
  Center,
  Paper,
  NavLink,
  ScrollArea,
  Divider,
  ActionIcon,
  Tooltip,
  rem,
} from '@mantine/core';
import {
  IconSearch,
  IconFileText,
  IconTestPipe,
  IconVideo,
  IconBrain,
  IconFlag,
  IconLock,
  IconChevronRight,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Resource, HierarchyItem, ResourceType } from '../../types';
import { resourcesApi, hierarchyApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ReportModal from '../../components/common/ReportModal';

const resourceTypeIcons: Record<ResourceType, React.ReactNode> = {
  [ResourceType.Note]: <IconFileText size={20} />,
  [ResourceType.Test]: <IconTestPipe size={20} />,
  [ResourceType.Video]: <IconVideo size={20} />,
  [ResourceType.MindMap]: <IconBrain size={20} />,
};

const resourceTypeColors: Record<ResourceType, string> = {
  [ResourceType.Note]: 'blue',
  [ResourceType.Test]: 'green',
  [ResourceType.Video]: 'red',
  [ResourceType.MindMap]: 'purple',
};

export default function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [hierarchy, setHierarchy] = useState<HierarchyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportingResource, setReportingResource] = useState<Resource | null>(null);
  
  const { isPremium } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadResources();
  }, [selectedGrade, selectedSubject, selectedChapter, selectedType]);

  const loadData = async () => {
    try {
      const [hierarchyRes] = await Promise.all([
        hierarchyApi.getFullHierarchy(),
      ]);
      setHierarchy(hierarchyRes.data);
      await loadResources();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load data',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadResources = async () => {
    try {
      const filters: any = {};
      if (selectedGrade) filters.gradeId = selectedGrade;
      if (selectedSubject) filters.subjectId = selectedSubject;
      if (selectedChapter) filters.chapterId = selectedChapter;
      if (selectedType) filters.type = selectedType;

      const res = await resourcesApi.getApproved(filters);
      setResources(res.data);
    } catch (error) {
      console.error('Failed to load resources', error);
    }
  };

  const handleReport = (resource: Resource) => {
    setReportingResource(resource);
    setReportModalOpen(true);
  };

  const submitReport = async (reason: string) => {
    if (!reportingResource) return;
    
    try {
      await resourcesApi.report(reportingResource._id, reason);
      notifications.show({
        title: 'Report Submitted',
        message: 'Thank you for helping keep our community safe.',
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

  const filteredResources = resources.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  const selectedGradeData = hierarchy.find((g) => g._id === selectedGrade);
  const selectedSubjectData = selectedGradeData?.subjects.find(
    (s) => s._id === selectedSubject
  );

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="xl" py="md">
      <Title order={2} mb="xs">
        Resource Library
      </Title>
      <Text c="dimmed" mb="lg">
        Browse and access study materials organized by grade and subject
      </Text>

      <Group align="flex-start" gap="xl">
        {/* Sidebar */}
        <Paper
          shadow="sm"
          p="md"
          radius="md"
          w={280}
          style={{ position: 'sticky', top: 80 }}
        >
          <Text fw={600} mb="xs">
            Browse by Category
          </Text>
          <ScrollArea h={400}>
            {hierarchy.map((grade) => (
              <NavLink
                key={grade._id}
                label={grade.name}
                active={selectedGrade === grade._id && !selectedSubject}
                onClick={() => {
                  setSelectedGrade(grade._id);
                  setSelectedSubject(null);
                  setSelectedChapter(null);
                }}
                opened={selectedGrade === grade._id}
                childrenOffset={rem(16)}
              >
                {grade.subjects.map((subject) => (
                  <NavLink
                    key={subject._id}
                    label={subject.name}
                    active={selectedSubject === subject._id && !selectedChapter}
                    onClick={() => {
                      setSelectedGrade(grade._id);
                      setSelectedSubject(subject._id);
                      setSelectedChapter(null);
                    }}
                    opened={selectedSubject === subject._id}
                    childrenOffset={rem(16)}
                  >
                    {subject.chapters.map((chapter) => (
                      <NavLink
                        key={chapter._id}
                        label={chapter.name}
                        active={selectedChapter === chapter._id}
                        onClick={() => {
                          setSelectedGrade(grade._id);
                          setSelectedSubject(subject._id);
                          setSelectedChapter(chapter._id);
                        }}
                      />
                    ))}
                  </NavLink>
                ))}
              </NavLink>
            ))}
          </ScrollArea>
        </Paper>

        {/* Main Content */}
        <Box style={{ flex: 1 }}>
          {/* Filters */}
          <Group mb="lg">
            <TextInput
              placeholder="Search resources..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
            <Select
              placeholder="Type"
              data={[
                { value: '', label: 'All Types' },
                { value: 'Note', label: 'Notes' },
                { value: 'Test', label: 'Tests' },
                { value: 'Video', label: 'Videos' },
                { value: 'MindMap', label: 'Mind Maps' },
              ]}
              value={selectedType}
              onChange={setSelectedType}
              clearable
            />
          </Group>

          {/* Resources Grid */}
          {filteredResources.length === 0 ? (
            <Paper p="xl" ta="center" radius="md">
              <Text c="dimmed">No resources found</Text>
            </Paper>
          ) : (
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
              {filteredResources.map((resource) => (
                <Card
                  key={resource._id}
                  shadow="sm"
                  padding="lg"
                  radius="md"
                  style={{
                    opacity: resource.isPremium && !isPremium ? 0.7 : 1,
                  }}
                >
                  <Group justify="space-between" mb="xs">
                    <Group gap="xs">
                      <ThemeIcon
                        size="sm"
                        variant="light"
                        color={resourceTypeColors[resource.type]}
                      >
                        {resourceTypeIcons[resource.type]}
                      </ThemeIcon>
                      <Badge
                        color={resourceTypeColors[resource.type]}
                        variant="light"
                        size="sm"
                      >
                        {resource.type}
                      </Badge>
                    </Group>
                    {resource.isPremium && (
                      <Badge color="yellow" variant="filled" size="sm">
                        Premium
                      </Badge>
                    )}
                  </Group>

                  <Text fw={600} lineClamp={2}>
                    {resource.title}
                  </Text>
                  
                  {resource.description && (
                    <Text size="sm" c="dimmed" mt="xs" lineClamp={2}>
                      {resource.description}
                    </Text>
                  )}

                  <Group justify="space-between" mt="md">
                    {resource.isPremium && !isPremium ? (
                      <Tooltip label="Upgrade to Premium to access">
                        <Badge
                          leftSection={<IconLock size={12} />}
                          color="gray"
                          variant="light"
                        >
                          Locked
                        </Badge>
                      </Tooltip>
                    ) : (
                      <Link
                        to={`/library/${resource._id}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <Group gap={4} c="teal">
                          <Text size="sm" fw={500}>
                            View
                          </Text>
                          <IconChevronRight size={14} />
                        </Group>
                      </Link>
                    )}
                    <Tooltip label="Report this resource">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        onClick={() => handleReport(resource)}
                      >
                        <IconFlag size={14} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          )}
        </Box>
      </Group>

      <ReportModal
        opened={reportModalOpen}
        onClose={() => {
          setReportModalOpen(false);
          setReportingResource(null);
        }}
        onSubmit={submitReport}
        title="Report Resource"
      />
    </Container>
  );
}

