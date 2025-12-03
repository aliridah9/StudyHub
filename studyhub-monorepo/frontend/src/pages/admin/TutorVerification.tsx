import { useState, useEffect } from 'react';
import {
  Table,
  Badge,
  Button,
  Group,
  Loader,
  Center,
  Paper,
  Text,
  Avatar,
  ThemeIcon,
} from '@mantine/core';
import { IconCheck, IconUserCheck } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { User, UserRole } from '../../types';
import { usersApi } from '../../services/api';

export default function TutorVerification() {
  const [tutors, setTutors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTutors();
  }, []);

  const loadTutors = async () => {
    try {
      const res = await usersApi.getAll();
      // Filter to only show tutors
      const tutorList = res.data.filter((u: User) => u.role === UserRole.Tutor);
      setTutors(tutorList);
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

  const handleVerify = async (tutorId: string) => {
    try {
      await usersApi.verifyTutor(tutorId);
      notifications.show({
        title: 'Success',
        message: 'Tutor has been verified',
        color: 'green',
      });
      loadTutors();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to verify tutor',
        color: 'red',
      });
    }
  };

  if (loading) {
    return (
      <Center h={200}>
        <Loader />
      </Center>
    );
  }

  const unverifiedTutors = tutors.filter((t) => !t.isVerified);
  const verifiedTutors = tutors.filter((t) => t.isVerified);

  return (
    <>
      <Text fw={600} mb="md">
        Pending Verification ({unverifiedTutors.length})
      </Text>

      {unverifiedTutors.length === 0 ? (
        <Paper p="xl" ta="center" radius="md" mb="xl">
          <ThemeIcon size={48} radius="xl" color="green" variant="light" mb="md" mx="auto">
            <IconCheck size={24} />
          </ThemeIcon>
          <Text c="dimmed">All tutors have been verified!</Text>
        </Paper>
      ) : (
        <Paper shadow="sm" radius="md" mb="xl" style={{ overflow: 'hidden' }}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Tutor</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Subscription</Table.Th>
                <Table.Th>Action</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {unverifiedTutors.map((tutor) => (
                <Table.Tr key={tutor._id || tutor.id}>
                  <Table.Td>
                    <Group>
                      <Avatar color="teal" radius="xl">
                        {tutor.firstName?.[0] || tutor.email[0].toUpperCase()}
                      </Avatar>
                      <div>
                        <Text size="sm" fw={500}>
                          {tutor.firstName} {tutor.lastName}
                        </Text>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>{tutor.email}</Table.Td>
                  <Table.Td>
                    <Badge
                      variant="light"
                      color={tutor.subscriptionPlan === 'Premium' ? 'yellow' : 'gray'}
                    >
                      {tutor.subscriptionPlan}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button
                      size="xs"
                      leftSection={<IconUserCheck size={14} />}
                      onClick={() => handleVerify(tutor._id || tutor.id)}
                    >
                      Verify
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      )}

      <Text fw={600} mb="md">
        Verified Tutors ({verifiedTutors.length})
      </Text>

      <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Tutor</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {verifiedTutors.map((tutor) => (
              <Table.Tr key={tutor._id || tutor.id}>
                <Table.Td>
                  <Group>
                    <Avatar color="teal" radius="xl">
                      {tutor.firstName?.[0] || tutor.email[0].toUpperCase()}
                    </Avatar>
                    <Text size="sm" fw={500}>
                      {tutor.firstName} {tutor.lastName}
                    </Text>
                  </Group>
                </Table.Td>
                <Table.Td>{tutor.email}</Table.Td>
                <Table.Td>
                  <Badge color="green" leftSection={<IconCheck size={12} />}>
                    Verified
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </>
  );
}

