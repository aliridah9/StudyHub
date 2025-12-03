import { useState, useEffect } from 'react';
import {
  Table,
  Badge,
  Button,
  Group,
  Modal,
  TextInput,
  NumberInput,
  Select,
  Stack,
  Loader,
  Center,
  Paper,
  Text,
  SimpleGrid,
  Card,
  ThemeIcon,
  ActionIcon,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconPlus, IconCash, IconTrash } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Payout, User, PayoutType, UserRole } from '../../types';
import { payoutsApi, usersApi } from '../../services/api';
import dayjs from 'dayjs';

export default function PayoutManagement() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [recipients, setRecipients] = useState<User[]>([]);
  const [stats, setStats] = useState({
    totalContributorPayouts: 0,
    totalTutorPayouts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newPayout, setNewPayout] = useState({
    recipientId: '',
    amount: 0,
    type: '' as PayoutType | '',
    date: new Date(),
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [payoutsRes, usersRes, statsRes] = await Promise.all([
        payoutsApi.getAll(),
        usersApi.getAll(),
        payoutsApi.getStats(),
      ]);
      setPayouts(payoutsRes.data);
      // Filter to only Contributors and Tutors
      const eligibleUsers = usersRes.data.filter(
        (u: User) => u.role === UserRole.Contributor || u.role === UserRole.Tutor
      );
      setRecipients(eligibleUsers);
      setStats(statsRes.data);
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

  const handleCreate = async () => {
    if (!newPayout.recipientId || !newPayout.amount || !newPayout.type) return;

    setCreating(true);
    try {
      await payoutsApi.create({
        recipientId: newPayout.recipientId,
        amount: newPayout.amount,
        type: newPayout.type,
        date: newPayout.date.toISOString(),
        notes: newPayout.notes || undefined,
      });
      notifications.show({
        title: 'Success',
        message: 'Payout recorded',
        color: 'green',
      });
      setCreateModalOpen(false);
      setNewPayout({
        recipientId: '',
        amount: 0,
        type: '',
        date: new Date(),
        notes: '',
      });
      loadData();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to create payout',
        color: 'red',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this payout record?')) return;

    try {
      await payoutsApi.delete(id);
      notifications.show({ title: 'Deleted', message: 'Payout deleted', color: 'green' });
      loadData();
    } catch (error) {
      notifications.show({ title: 'Error', message: 'Failed to delete', color: 'red' });
    }
  };

  if (loading) {
    return (
      <Center h={200}>
        <Loader />
      </Center>
    );
  }

  return (
    <>
      {/* Stats Cards */}
      <SimpleGrid cols={{ base: 1, sm: 3 }} mb="xl">
        <Card shadow="sm" padding="lg" radius="md">
          <Group>
            <ThemeIcon size={48} radius="md" variant="light" color="green">
              <IconCash size={24} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed">
                Total Contributor Payouts
              </Text>
              <Text size="xl" fw={700}>
                ${stats.totalContributorPayouts.toFixed(2)}
              </Text>
            </div>
          </Group>
        </Card>
        <Card shadow="sm" padding="lg" radius="md">
          <Group>
            <ThemeIcon size={48} radius="md" variant="light" color="blue">
              <IconCash size={24} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed">
                Total Tutor Payouts
              </Text>
              <Text size="xl" fw={700}>
                ${stats.totalTutorPayouts.toFixed(2)}
              </Text>
            </div>
          </Group>
        </Card>
        <Card shadow="sm" padding="lg" radius="md">
          <Group>
            <ThemeIcon size={48} radius="md" variant="light" color="teal">
              <IconCash size={24} />
            </ThemeIcon>
            <div>
              <Text size="xs" c="dimmed">
                Grand Total
              </Text>
              <Text size="xl" fw={700}>
                ${(stats.totalContributorPayouts + stats.totalTutorPayouts).toFixed(2)}
              </Text>
            </div>
          </Group>
        </Card>
      </SimpleGrid>

      <Group mb="md">
        <Button leftSection={<IconPlus size={16} />} onClick={() => setCreateModalOpen(true)}>
          Record Payout
        </Button>
      </Group>

      <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Recipient</Table.Th>
              <Table.Th>Type</Table.Th>
              <Table.Th>Amount</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th>Notes</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {payouts.length === 0 ? (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text c="dimmed" ta="center" py="md">
                    No payouts recorded yet
                  </Text>
                </Table.Td>
              </Table.Tr>
            ) : (
              payouts.map((payout) => {
                const recipient =
                  typeof payout.recipientId === 'object' ? payout.recipientId : null;
                
                return (
                  <Table.Tr key={payout._id}>
                    <Table.Td>
                      {recipient?.firstName || recipient?.email || 'Unknown'}
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={payout.type === PayoutType.Contributor ? 'green' : 'blue'}
                      >
                        {payout.type}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text fw={600}>${payout.amount.toFixed(2)}</Text>
                    </Table.Td>
                    <Table.Td>{dayjs(payout.date).format('MMM D, YYYY')}</Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {payout.notes || '-'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDelete(payout._id)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                );
              })
            )}
          </Table.Tbody>
        </Table>
      </Paper>

      {/* Create Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Record Payout"
      >
        <Stack>
          <Select
            label="Recipient"
            placeholder="Select recipient"
            data={recipients.map((u) => ({
              value: u._id || u.id,
              label: `${u.firstName || u.email} (${u.role})`,
            }))}
            value={newPayout.recipientId}
            onChange={(v) => setNewPayout({ ...newPayout, recipientId: v || '' })}
            searchable
            required
          />

          <Select
            label="Type"
            placeholder="Select type"
            data={[
              { value: 'Contributor', label: 'Contributor' },
              { value: 'Tutor', label: 'Tutor' },
            ]}
            value={newPayout.type}
            onChange={(v) => setNewPayout({ ...newPayout, type: (v as PayoutType) || '' })}
            required
          />

          <NumberInput
            label="Amount ($)"
            placeholder="0.00"
            min={0}
            decimalScale={2}
            value={newPayout.amount}
            onChange={(v) => setNewPayout({ ...newPayout, amount: Number(v) || 0 })}
            required
          />

          <DateInput
            label="Date"
            value={newPayout.date}
            onChange={(v) => setNewPayout({ ...newPayout, date: v || new Date() })}
          />

          <TextInput
            label="Notes (optional)"
            placeholder="Add any notes..."
            value={newPayout.notes}
            onChange={(e) => setNewPayout({ ...newPayout, notes: e.target.value })}
          />

          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} loading={creating}>
              Record Payout
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

