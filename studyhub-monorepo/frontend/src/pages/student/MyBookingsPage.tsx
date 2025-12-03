import { useState, useEffect } from 'react';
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
  Avatar,
  Tooltip,
  Modal,
  Textarea,
  ThemeIcon,
} from '@mantine/core';
import {
  IconCalendar,
  IconClock,
  IconX,
  IconCheck,
  IconAlertCircle,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Booking, BookingStatus, UserRole } from '../../types';
import { tutoringApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';

const statusColors: Record<BookingStatus, string> = {
  [BookingStatus.Pending]: 'yellow',
  [BookingStatus.Confirmed]: 'green',
  [BookingStatus.Completed]: 'blue',
  [BookingStatus.Cancelled]: 'red',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await tutoringApi.getMyBookings();
      setBookings(res.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load bookings',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const canCancel = (booking: Booking): boolean => {
    if (![BookingStatus.Pending, BookingStatus.Confirmed].includes(booking.status)) {
      return false;
    }
    
    const sessionDate = new Date(booking.sessionDateTime);
    const now = new Date();
    const hoursUntilSession = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return hoursUntilSession > 24;
  };

  const getTimeUntilSession = (sessionDateTime: string): string => {
    const sessionDate = new Date(sessionDateTime);
    const now = new Date();
    const hoursUntil = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntil < 0) return 'Past';
    if (hoursUntil < 1) return 'Less than 1 hour';
    if (hoursUntil < 24) return `${Math.floor(hoursUntil)} hours`;
    return `${Math.floor(hoursUntil / 24)} days`;
  };

  const handleCancelClick = (booking: Booking) => {
    setCancellingBooking(booking);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const submitCancel = async () => {
    if (!cancellingBooking) return;

    setCancelSubmitting(true);
    try {
      await tutoringApi.cancelBooking(cancellingBooking._id, cancelReason);
      notifications.show({
        title: 'Booking Cancelled',
        message: 'Your booking has been cancelled.',
        color: 'green',
      });
      setCancelModalOpen(false);
      loadBookings();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to cancel booking',
        color: 'red',
      });
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleConfirm = async (bookingId: string) => {
    try {
      await tutoringApi.updateBooking(bookingId, { status: BookingStatus.Confirmed });
      notifications.show({
        title: 'Booking Confirmed',
        message: 'The session has been confirmed.',
        color: 'green',
      });
      loadBookings();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to confirm booking',
        color: 'red',
      });
    }
  };

  const handleComplete = async (bookingId: string) => {
    try {
      await tutoringApi.completeBooking(bookingId);
      notifications.show({
        title: 'Session Completed',
        message: 'The session has been marked as completed.',
        color: 'green',
      });
      loadBookings();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to complete booking',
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

  const isTutor = user?.role === UserRole.Tutor;

  return (
    <Container size="lg" py="md">
      <Title order={2} mb="xs">
        My Bookings
      </Title>
      <Text c="dimmed" mb="lg">
        Manage your tutoring sessions
      </Text>

      {bookings.length === 0 ? (
        <Paper p="xl" ta="center" radius="md">
          <ThemeIcon size={48} radius="xl" variant="light" mb="md" mx="auto">
            <IconCalendar size={24} />
          </ThemeIcon>
          <Text c="dimmed">No bookings yet</Text>
          {!isTutor && (
            <Button component="a" href="/tutors" mt="md" variant="light">
              Find a Tutor
            </Button>
          )}
        </Paper>
      ) : (
        <Stack gap="md">
          {bookings.map((booking) => {
            const otherParty = isTutor
              ? typeof booking.studentId === 'object' ? booking.studentId : null
              : typeof booking.tutorId === 'object' ? booking.tutorId : null;
            
            const sessionDate = new Date(booking.sessionDateTime);
            const isPast = sessionDate < new Date();
            const canCancelBooking = canCancel(booking);
            const hoursUntil = (sessionDate.getTime() - new Date().getTime()) / (1000 * 60 * 60);

            return (
              <Card key={booking._id} shadow="sm" padding="lg" radius="md">
                <Group justify="space-between" wrap="wrap">
                  <Group>
                    <Avatar size="lg" color="teal" radius="xl">
                      {otherParty?.firstName?.[0] || otherParty?.email?.[0] || '?'}
                    </Avatar>
                    <div>
                      <Text fw={600}>
                        {isTutor ? 'Student: ' : 'Tutor: '}
                        {otherParty?.firstName || otherParty?.email?.split('@')[0] || 'Unknown'}
                      </Text>
                      <Group gap="xs" mt={4}>
                        <IconCalendar size={14} />
                        <Text size="sm" c="dimmed">
                          {dayjs(booking.sessionDateTime).format('MMM D, YYYY h:mm A')}
                        </Text>
                        <IconClock size={14} />
                        <Text size="sm" c="dimmed">
                          {booking.durationMinutes} min
                        </Text>
                      </Group>
                    </div>
                  </Group>

                  <Stack align="flex-end" gap="xs">
                    <Badge color={statusColors[booking.status]} size="lg">
                      {booking.status}
                    </Badge>
                    
                    {!isPast && (
                      <Text size="xs" c="dimmed">
                        In {getTimeUntilSession(booking.sessionDateTime)}
                      </Text>
                    )}
                  </Stack>
                </Group>

                {booking.notes && (
                  <Text size="sm" c="dimmed" mt="md">
                    Notes: {booking.notes}
                  </Text>
                )}

                {/* Action buttons */}
                <Group mt="md" gap="xs">
                  {/* Cancel button - only show if can cancel */}
                  {[BookingStatus.Pending, BookingStatus.Confirmed].includes(booking.status) && (
                    canCancelBooking ? (
                      <Button
                        variant="light"
                        color="red"
                        size="sm"
                        leftSection={<IconX size={14} />}
                        onClick={() => handleCancelClick(booking)}
                      >
                        Cancel Booking
                      </Button>
                    ) : (
                      <Tooltip
                        label="Cancellation is only allowed more than 24 hours before the session"
                        multiline
                        w={220}
                      >
                        <Button
                          variant="light"
                          color="gray"
                          size="sm"
                          leftSection={<IconAlertCircle size={14} />}
                          disabled
                        >
                          Cannot Cancel
                        </Button>
                      </Tooltip>
                    )
                  )}

                  {/* Tutor actions */}
                  {isTutor && booking.status === BookingStatus.Pending && (
                    <Button
                      variant="light"
                      color="green"
                      size="sm"
                      leftSection={<IconCheck size={14} />}
                      onClick={() => handleConfirm(booking._id)}
                    >
                      Confirm
                    </Button>
                  )}

                  {isTutor && booking.status === BookingStatus.Confirmed && isPast && (
                    <Button
                      variant="filled"
                      color="blue"
                      size="sm"
                      leftSection={<IconCheck size={14} />}
                      onClick={() => handleComplete(booking._id)}
                    >
                      Mark as Completed
                    </Button>
                  )}
                </Group>
              </Card>
            );
          })}
        </Stack>
      )}

      {/* Cancel Modal */}
      <Modal
        opened={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Booking"
        centered
      >
        <Text size="sm" c="dimmed" mb="md">
          Are you sure you want to cancel this booking? This action cannot be undone.
        </Text>
        
        <Textarea
          label="Reason (optional)"
          placeholder="Why are you cancelling?"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          mb="md"
        />

        <Group justify="flex-end">
          <Button variant="subtle" onClick={() => setCancelModalOpen(false)}>
            Keep Booking
          </Button>
          <Button color="red" onClick={submitCancel} loading={cancelSubmitting}>
            Cancel Booking
          </Button>
        </Group>
      </Modal>
    </Container>
  );
}

