import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Paper,
  Stepper,
  Button,
  Group,
  TextInput,
  Textarea,
  Select,
  FileInput,
  Checkbox,
  Stack,
  rem,
  ThemeIcon,
} from '@mantine/core';
import {
  IconUpload,
  IconCheck,
  IconFileText,
  IconCategory,
  IconSettings,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { HierarchyItem, ResourceType } from '../../types';
import { resourcesApi, hierarchyApi } from '../../services/api';

export default function UploadPage() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [hierarchy, setHierarchy] = useState<HierarchyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    gradeId: '',
    subjectId: '',
    chapterId: '',
    type: '' as ResourceType | '',
    file: null as File | null,
    fileUrl: '',
    isPremium: false,
  });

  useEffect(() => {
    loadHierarchy();
  }, []);

  const loadHierarchy = async () => {
    try {
      const res = await hierarchyApi.getFullHierarchy();
      setHierarchy(res.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load categories',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedGrade = hierarchy.find((g) => g._id === formData.gradeId);
  const selectedSubject = selectedGrade?.subjects.find((s) => s._id === formData.subjectId);

  const nextStep = () => setActive((current) => Math.min(current + 1, 3));
  const prevStep = () => setActive((current) => Math.max(current - 1, 0));

  const canProceed = (step: number): boolean => {
    switch (step) {
      case 0:
        return !!formData.gradeId && !!formData.subjectId && !!formData.chapterId;
      case 1:
        return !!formData.title.trim() && !!formData.type;
      case 2:
        return !!formData.file || !!formData.fileUrl.trim();
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      let filePath = formData.fileUrl;

      // Upload file if provided
      if (formData.file) {
        const uploadRes = await resourcesApi.upload(formData.file);
        filePath = uploadRes.data.filePath;
      }

      await resourcesApi.create({
        title: formData.title,
        description: formData.description,
        gradeId: formData.gradeId,
        subjectId: formData.subjectId,
        chapterId: formData.chapterId,
        type: formData.type,
        filePath: filePath || undefined,
        fileUrl: formData.fileUrl || undefined,
        isPremium: formData.isPremium,
      });

      notifications.show({
        title: 'Success',
        message: 'Resource submitted for review!',
        color: 'green',
      });
      navigate('/my-resources');
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to upload resource',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container size="md" py="md">
      <Title order={2} mb="xs">
        Upload Resource
      </Title>
      <Text c="dimmed" mb="lg">
        Share your study materials with the community
      </Text>

      <Paper shadow="sm" p="xl" radius="md">
        <Stepper active={active} onStepClick={setActive} breakpoint="sm" mb="xl">
          <Stepper.Step
            label="Category"
            description="Select location"
            icon={<IconCategory size={18} />}
          >
            <Stack mt="xl">
              <Select
                label="Grade"
                placeholder="Select a grade"
                data={hierarchy.map((g) => ({ value: g._id, label: g.name }))}
                value={formData.gradeId}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    gradeId: v || '',
                    subjectId: '',
                    chapterId: '',
                  })
                }
                required
              />

              <Select
                label="Subject"
                placeholder="Select a subject"
                data={
                  selectedGrade?.subjects.map((s) => ({
                    value: s._id,
                    label: s.name,
                  })) || []
                }
                value={formData.subjectId}
                onChange={(v) =>
                  setFormData({ ...formData, subjectId: v || '', chapterId: '' })
                }
                disabled={!formData.gradeId}
                required
              />

              <Select
                label="Chapter"
                placeholder="Select a chapter"
                data={
                  selectedSubject?.chapters.map((c) => ({
                    value: c._id,
                    label: c.name,
                  })) || []
                }
                value={formData.chapterId}
                onChange={(v) => setFormData({ ...formData, chapterId: v || '' })}
                disabled={!formData.subjectId}
                required
              />
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Details"
            description="Resource info"
            icon={<IconFileText size={18} />}
          >
            <Stack mt="xl">
              <TextInput
                label="Title"
                placeholder="Enter a descriptive title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <Textarea
                label="Description"
                placeholder="Describe your resource..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                minRows={3}
              />

              <Select
                label="Type"
                placeholder="Select resource type"
                data={[
                  { value: 'Note', label: 'Notes' },
                  { value: 'Test', label: 'Test / Quiz' },
                  { value: 'Video', label: 'Video' },
                  { value: 'MindMap', label: 'Mind Map' },
                ]}
                value={formData.type}
                onChange={(v) =>
                  setFormData({ ...formData, type: (v as ResourceType) || '' })
                }
                required
              />
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Upload"
            description="Add file"
            icon={<IconUpload size={18} />}
          >
            <Stack mt="xl">
              <FileInput
                label="Upload File"
                placeholder="Click to select a file"
                leftSection={<IconUpload size={rem(14)} />}
                value={formData.file}
                onChange={(file) => setFormData({ ...formData, file })}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.mp4,.webm"
              />

              <Text size="sm" c="dimmed" ta="center">
                — or —
              </Text>

              <TextInput
                label="External URL"
                placeholder="https://example.com/resource"
                value={formData.fileUrl}
                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
              />

              <Checkbox
                label="Mark as Premium content (requires Premium subscription to access)"
                checked={formData.isPremium}
                onChange={(e) =>
                  setFormData({ ...formData, isPremium: e.target.checked })
                }
              />
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Review"
            description="Confirm & submit"
            icon={<IconSettings size={18} />}
          >
            <Stack mt="xl">
              <Paper p="md" bg="gray.0" radius="md">
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Grade:
                    </Text>
                    <Text size="sm" fw={500}>
                      {selectedGrade?.name || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Subject:
                    </Text>
                    <Text size="sm" fw={500}>
                      {selectedSubject?.name || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Chapter:
                    </Text>
                    <Text size="sm" fw={500}>
                      {selectedSubject?.chapters.find((c) => c._id === formData.chapterId)
                        ?.name || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Title:
                    </Text>
                    <Text size="sm" fw={500}>
                      {formData.title || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Type:
                    </Text>
                    <Text size="sm" fw={500}>
                      {formData.type || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      File:
                    </Text>
                    <Text size="sm" fw={500}>
                      {formData.file?.name || formData.fileUrl || '-'}
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Premium:
                    </Text>
                    <Text size="sm" fw={500}>
                      {formData.isPremium ? 'Yes' : 'No'}
                    </Text>
                  </Group>
                </Stack>
              </Paper>

              <Text size="sm" c="dimmed" ta="center">
                Your resource will be reviewed by moderators before being published.
              </Text>
            </Stack>
          </Stepper.Step>

          <Stepper.Completed>
            <Stack align="center" py="xl">
              <ThemeIcon size={64} radius="xl" color="green">
                <IconCheck size={32} />
              </ThemeIcon>
              <Title order={3}>Resource Submitted!</Title>
              <Text c="dimmed">
                Your resource has been submitted for review.
              </Text>
              <Button onClick={() => navigate('/my-resources')}>
                View My Resources
              </Button>
            </Stack>
          </Stepper.Completed>
        </Stepper>

        {active < 4 && (
          <Group justify="space-between" mt="xl">
            <Button variant="subtle" onClick={prevStep} disabled={active === 0}>
              Back
            </Button>
            {active < 3 ? (
              <Button onClick={nextStep} disabled={!canProceed(active)}>
                Next
              </Button>
            ) : (
              <Button onClick={handleSubmit} loading={submitting}>
                Submit Resource
              </Button>
            )}
          </Group>
        )}
      </Paper>
    </Container>
  );
}

