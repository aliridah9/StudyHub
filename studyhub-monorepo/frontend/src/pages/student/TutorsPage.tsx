import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Card,
  Group,
  Badge,
  Button,
  SimpleGrid,
  Avatar,
  Stack,
  Loader,
  Center,
  Modal,
  Select,
  Textarea,
  Rating,
  Paper,
  ThemeIcon,
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { IconStar, IconCalendar, IconCheck } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { User, Subject } from '../../types';
import { usersApi, tutoringApi, hierarchyApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface TutorWithRating extends User {
  averageRating?: number;
  ratingCount?: number;
}

export default function TutorsPage() {
  const [tutors, setTutors] = useState<TutorWithRating[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState<TutorWithRating | null>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    sessionDateTime: null as Date | null,
    subjectId: '',
    notes: '',
  });

  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tutorsRes, subjectsRes] = await Promise.all([
        usersApi.getTutors(),
        hierarchyApi.getSubjects(),
      ]);
      
      // Load ratings for each tutor
      const tutorsWithRatings = await Promise.all(
        tutorsRes.data.map(async (tutor: User) => {
          try {
            const ratingRes = await tutoringApi.getTutorAverageRating(tutor._id || tutor.id);
            return {
              ...tutor,
              averageRating: ratingRes.data.average,
              ratingCount: ratingRes.data.count,
            };
          } catch {
            return { ...tutor, averageRating: 0, ratingCount: 0 };
          }
        })
      );
      
      setTutors(tutorsWithRatings);
      setSubjects(subjectsRes.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load tutors',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = (tutor: TutorWithRating) => {
    setSelectedTutor(tutor);
    setBookingForm({ sessionDateTime: null, subjectId: '', notes: '' });
    setBookingModalOpen(true);
  };

  const submitBooking = async () => {
    if (!selectedTutor || !bookingForm.sessionDateTime) return;

    setBookingSubmitting(true);
    try {
      await tutoringApi.createBooking({
        tutorId: selectedTutor._id || selectedTutor.id,
        sessionDateTime: bookingForm.sessionDateTime.toISOString(),
        subjectId: bookingForm.subjectId || undefined,
        notes: bookingForm.notes || undefined,
      });
      
      notifications.show({
        title: 'Booking Requested',
        message: 'Your session request has been sent to the tutor.',
        color: 'green',
      });
      setBookingModalOpen(false);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to create booking',
        color: 'red',
      });
    } finally {
      setBookingSubmitting(false);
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
      <Title order={2} mb="xs">
        Find a Tutor
      </Title>
      <Text c="dimmed" mb="lg">
        Connect with verified tutors for personalized learning sessions
      </Text>

      {tutors.length === 0 ? (
        <Paper p="xl" ta="center" radius="md">
          <Text c="dimmed">No tutors available at the moment</Text>
        </Paper>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {tutors.map((tutor) => (
            <Card key={tutor._id || tutor.id} shadow="sm" padding="lg" radius="md">
              <Group mb="md">
                <Avatar size="lg" color="teal" radius="xl">
                  {tutor.firstName?.[0] || tutor.email[0].toUpperCase()}
                </Avatar>
                <div>
                  <Group gap="xs">
                    <Text fw={600}>
                      {tutor.firstName} {tutor.lastName}
                    </Text>
                    {tutor.isVerified && (
                      <ThemeIcon size="sm" color="green" variant="light" radius="xl">
                        <IconCheck size={12} />
                      </ThemeIcon>
                    )}
                  </Group>
                  <Text size="sm" c="dimmed">
                    {tutor.email}
                  </Text>
                </div>
              </Group>

              <Group gap="xs" mb="md">
                <Group gap={4}>
                  <IconStar size={16} color="#fab005" fill="#fab005" />
                  <Text size="sm" fw={500}>
                    {tutor.averageRating?.toFixed(1) || 'N/A'}
                  </Text>
                </Group>
                <Text size="xs" c="dimmed">
                  ({tutor.ratingCount} reviews)
                </Text>
              </Group>

              <Stack gap="xs">
                {tutor.isVerified ? (
                  <Badge color="green" variant="light">
                    Verified Tutor
                  </Badge>
                ) : (
                  <Badge color="gray" variant="light">
                    Pending Verification
                  </Badge>
                )}
                <Badge color="teal" variant="light">
                  {tutor.subscriptionPlan} Plan
                </Badge>
              </Stack>

              <Button
                fullWidth
                mt="md"
                leftSection={<IconCalendar size={16} />}
                onClick={() => handleBookSession(tutor)}
                disabled={!tutor.isVerified}
              >
                Book Session
              </Button>
            </Card>
          ))}
        </SimpleGrid>
      )}

      {/* Booking Modal */}
      <Modal
        opened={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={`Book Session with ${selectedTutor?.firstName || 'Tutor'}`}
        size="md"
      >
        <Stack>
          <DateTimePicker
            label="Session Date & Time"
            placeholder="Select date and time"
            value={bookingForm.sessionDateTime}
            onChange={(date) => setBookingForm({ ...bookingForm, sessionDateTime: date })}
            minDate={new Date()}
            required
          />

          <Select
            label="Subject (optional)"
            placeholder="Select a subject"
            data={subjects.map((s) => ({ value: s._id, label: s.name }))}
            value={bookingForm.subjectId}
            onChange={(v) => setBookingForm({ ...bookingForm, subjectId: v || '' })}
            clearable
          />

          <Textarea
            label="Notes (optional)"
            placeholder="What would you like to focus on?"
            value={bookingForm.notes}
            onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
            minRows={3}
          />

          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setBookingModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={submitBooking}
              loading={bookingSubmitting}
              disabled={!bookingForm.sessionDateTime}
            >
              Request Booking
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
}

