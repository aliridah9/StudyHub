import { useState, useEffect } from 'react';
import {
  Paper,
  Button,
  Group,
  Modal,
  TextInput,
  Textarea,
  Select,
  Stack,
  Accordion,
  Text,
  ActionIcon,
  Loader,
  Center,
  Badge,
} from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { HierarchyItem, Grade, Subject } from '../../types';
import { hierarchyApi } from '../../services/api';

export default function HierarchyManagement() {
  const [hierarchy, setHierarchy] = useState<HierarchyItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [gradeModalOpen, setGradeModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  
  const [newGrade, setNewGrade] = useState({ name: '', description: '' });
  const [newSubject, setNewSubject] = useState({ name: '', description: '', gradeId: '' });
  const [newChapter, setNewChapter] = useState({ name: '', description: '', subjectId: '' });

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
        message: 'Failed to load hierarchy',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGrade = async () => {
    if (!newGrade.name.trim()) return;
    
    try {
      await hierarchyApi.createGrade(newGrade);
      notifications.show({
        title: 'Success',
        message: 'Grade created',
        color: 'green',
      });
      setGradeModalOpen(false);
      setNewGrade({ name: '', description: '' });
      loadHierarchy();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to create grade',
        color: 'red',
      });
    }
  };

  const handleCreateSubject = async () => {
    if (!newSubject.name.trim() || !newSubject.gradeId) return;
    
    try {
      await hierarchyApi.createSubject(newSubject);
      notifications.show({
        title: 'Success',
        message: 'Subject created',
        color: 'green',
      });
      setSubjectModalOpen(false);
      setNewSubject({ name: '', description: '', gradeId: '' });
      loadHierarchy();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to create subject',
        color: 'red',
      });
    }
  };

  const handleCreateChapter = async () => {
    if (!newChapter.name.trim() || !newChapter.subjectId) return;
    
    try {
      await hierarchyApi.createChapter(newChapter);
      notifications.show({
        title: 'Success',
        message: 'Chapter created',
        color: 'green',
      });
      setChapterModalOpen(false);
      setNewChapter({ name: '', description: '', subjectId: '' });
      loadHierarchy();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to create chapter',
        color: 'red',
      });
    }
  };

  const handleDeleteGrade = async (id: string) => {
    if (!confirm('Delete this grade and all its subjects/chapters?')) return;
    
    try {
      await hierarchyApi.deleteGrade(id);
      notifications.show({ title: 'Deleted', message: 'Grade deleted', color: 'green' });
      loadHierarchy();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!confirm('Delete this subject and all its chapters?')) return;
    
    try {
      await hierarchyApi.deleteSubject(id);
      notifications.show({ title: 'Deleted', message: 'Subject deleted', color: 'green' });
      loadHierarchy();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  const handleDeleteChapter = async (id: string) => {
    if (!confirm('Delete this chapter?')) return;
    
    try {
      await hierarchyApi.deleteChapter(id);
      notifications.show({ title: 'Deleted', message: 'Chapter deleted', color: 'green' });
      loadHierarchy();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  // Get all subjects for chapter creation dropdown
  const allSubjects = hierarchy.flatMap((g) =>
    g.subjects.map((s) => ({
      value: s._id,
      label: `${g.name} > ${s.name}`,
    }))
  );

  if (loading) {
    return (
      <Center h={200}>
        <Loader />
      </Center>
    );
  }

  return (
    <>
      <Group mb="md">
        <Button leftSection={<IconPlus size={16} />} onClick={() => setGradeModalOpen(true)}>
          Add Grade
        </Button>
        <Button
          leftSection={<IconPlus size={16} />}
          variant="light"
          onClick={() => setSubjectModalOpen(true)}
        >
          Add Subject
        </Button>
        <Button
          leftSection={<IconPlus size={16} />}
          variant="outline"
          onClick={() => setChapterModalOpen(true)}
        >
          Add Chapter
        </Button>
      </Group>

      <Paper shadow="sm" p="md" radius="md">
        {hierarchy.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            No grades yet. Create one to get started.
          </Text>
        ) : (
          <Accordion>
            {hierarchy.map((grade) => (
              <Accordion.Item key={grade._id} value={grade._id}>
                <Accordion.Control>
                  <Group justify="space-between">
                    <Group>
                      <Text fw={600}>{grade.name}</Text>
                      <Badge size="sm">{grade.subjects.length} subjects</Badge>
                    </Group>
                  </Group>
                </Accordion.Control>
                <Accordion.Panel>
                  <Group justify="flex-end" mb="sm">
                    <ActionIcon
                      color="red"
                      variant="subtle"
                      onClick={() => handleDeleteGrade(grade._id)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                  
                  {grade.subjects.length === 0 ? (
                    <Text c="dimmed" size="sm">
                      No subjects in this grade
                    </Text>
                  ) : (
                    <Accordion>
                      {grade.subjects.map((subject) => (
                        <Accordion.Item key={subject._id} value={subject._id}>
                          <Accordion.Control>
                            <Group>
                              <Text>{subject.name}</Text>
                              <Badge size="xs">{subject.chapters.length} chapters</Badge>
                            </Group>
                          </Accordion.Control>
                          <Accordion.Panel>
                            <Group justify="flex-end" mb="sm">
                              <ActionIcon
                                color="red"
                                variant="subtle"
                                size="sm"
                                onClick={() => handleDeleteSubject(subject._id)}
                              >
                                <IconTrash size={14} />
                              </ActionIcon>
                            </Group>
                            
                            {subject.chapters.length === 0 ? (
                              <Text c="dimmed" size="sm">
                                No chapters
                              </Text>
                            ) : (
                              <Stack gap="xs">
                                {subject.chapters.map((chapter) => (
                                  <Group key={chapter._id} justify="space-between">
                                    <Text size="sm">{chapter.name}</Text>
                                    <ActionIcon
                                      color="red"
                                      variant="subtle"
                                      size="xs"
                                      onClick={() => handleDeleteChapter(chapter._id)}
                                    >
                                      <IconTrash size={12} />
                                    </ActionIcon>
                                  </Group>
                                ))}
                              </Stack>
                            )}
                          </Accordion.Panel>
                        </Accordion.Item>
                      ))}
                    </Accordion>
                  )}
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        )}
      </Paper>

      {/* Grade Modal */}
      <Modal opened={gradeModalOpen} onClose={() => setGradeModalOpen(false)} title="Add Grade">
        <Stack>
          <TextInput
            label="Name"
            placeholder="e.g., Grade 10"
            value={newGrade.name}
            onChange={(e) => setNewGrade({ ...newGrade, name: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            placeholder="Optional description"
            value={newGrade.description}
            onChange={(e) => setNewGrade({ ...newGrade, description: e.target.value })}
          />
          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setGradeModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateGrade}>Create</Button>
          </Group>
        </Stack>
      </Modal>

      {/* Subject Modal */}
      <Modal opened={subjectModalOpen} onClose={() => setSubjectModalOpen(false)} title="Add Subject">
        <Stack>
          <Select
            label="Grade"
            placeholder="Select a grade"
            data={hierarchy.map((g) => ({ value: g._id, label: g.name }))}
            value={newSubject.gradeId}
            onChange={(v) => setNewSubject({ ...newSubject, gradeId: v || '' })}
            required
          />
          <TextInput
            label="Name"
            placeholder="e.g., Mathematics"
            value={newSubject.name}
            onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            placeholder="Optional description"
            value={newSubject.description}
            onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
          />
          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setSubjectModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateSubject}>Create</Button>
          </Group>
        </Stack>
      </Modal>

      {/* Chapter Modal */}
      <Modal opened={chapterModalOpen} onClose={() => setChapterModalOpen(false)} title="Add Chapter">
        <Stack>
          <Select
            label="Subject"
            placeholder="Select a subject"
            data={allSubjects}
            value={newChapter.subjectId}
            onChange={(v) => setNewChapter({ ...newChapter, subjectId: v || '' })}
            required
          />
          <TextInput
            label="Name"
            placeholder="e.g., Algebra Basics"
            value={newChapter.name}
            onChange={(e) => setNewChapter({ ...newChapter, name: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            placeholder="Optional description"
            value={newChapter.description}
            onChange={(e) => setNewChapter({ ...newChapter, description: e.target.value })}
          />
          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setChapterModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateChapter}>Create</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

