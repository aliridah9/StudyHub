import { useState, useEffect } from 'react';
import {
  Table,
  Badge,
  Button,
  Group,
  Select,
  Loader,
  Center,
  Paper,
  Text,
  ActionIcon,
  Modal,
  TextInput,
  Stack,
} from '@mantine/core';
import { IconTrash, IconEdit, IconSearch } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { User, UserRole, SubscriptionPlan } from '../../types';
import { usersApi } from '../../services/api';

const roleColors: Record<UserRole, string> = {
  [UserRole.Student]: 'blue',
  [UserRole.Contributor]: 'green',
  [UserRole.Tutor]: 'cyan',
  [UserRole.Moderator]: 'orange',
  [UserRole.Admin]: 'red',
};

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ role: '', subscriptionPlan: '' });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await usersApi.getAll();
      setUsers(res.data);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load users',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setEditForm({
      role: user.role,
      subscriptionPlan: user.subscriptionPlan,
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;

    try {
      await usersApi.update(editingUser._id || editingUser.id, editForm);
      notifications.show({
        title: 'Success',
        message: 'User updated successfully',
        color: 'green',
      });
      setEditModalOpen(false);
      loadUsers();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to update user',
        color: 'red',
      });
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await usersApi.delete(userId);
      notifications.show({
        title: 'Deleted',
        message: 'User has been deleted',
        color: 'green',
      });
      loadUsers();
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to delete user',
        color: 'red',
      });
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.firstName?.toLowerCase().includes(search.toLowerCase()) ||
      u.lastName?.toLowerCase().includes(search.toLowerCase())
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
        <TextInput
          placeholder="Search users..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
      </Group>

      <Paper shadow="sm" radius="md" style={{ overflow: 'hidden' }}>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Email</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Subscription</Table.Th>
              <Table.Th>Verified</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredUsers.map((user) => (
              <Table.Tr key={user._id || user.id}>
                <Table.Td>{user.email}</Table.Td>
                <Table.Td>
                  {user.firstName} {user.lastName}
                </Table.Td>
                <Table.Td>
                  <Badge color={roleColors[user.role]}>{user.role}</Badge>
                </Table.Td>
                <Table.Td>
                  <Badge
                    variant="light"
                    color={
                      user.subscriptionPlan === 'Premium'
                        ? 'yellow'
                        : user.subscriptionPlan === 'Base'
                        ? 'teal'
                        : 'gray'
                    }
                  >
                    {user.subscriptionPlan}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  {user.isVerified ? (
                    <Badge color="green">Yes</Badge>
                  ) : (
                    <Badge color="gray">No</Badge>
                  )}
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon
                      variant="subtle"
                      color="blue"
                      onClick={() => handleEdit(user)}
                    >
                      <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => handleDelete(user._id || user.id)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>

      {filteredUsers.length === 0 && (
        <Text ta="center" c="dimmed" mt="lg">
          No users found
        </Text>
      )}

      {/* Edit Modal */}
      <Modal
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit User"
      >
        <Stack>
          <Select
            label="Role"
            data={Object.values(UserRole).map((r) => ({ value: r, label: r }))}
            value={editForm.role}
            onChange={(v) => setEditForm({ ...editForm, role: v || '' })}
          />
          <Select
            label="Subscription Plan"
            data={Object.values(SubscriptionPlan).map((p) => ({ value: p, label: p }))}
            value={editForm.subscriptionPlan}
            onChange={(v) => setEditForm({ ...editForm, subscriptionPlan: v || '' })}
          />
          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

