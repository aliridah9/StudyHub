import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  Container,
  Title,
  Tabs,
  rem,
} from '@mantine/core';
import {
  IconUsers,
  IconCategory,
  IconUserCheck,
  IconCash,
} from '@tabler/icons-react';
import UserManagement from './UserManagement';
import HierarchyManagement from './HierarchyManagement';
import TutorVerification from './TutorVerification';
import PayoutManagement from './PayoutManagement';

export default function AdminDashboard() {
  const location = useLocation();
  
  const getActiveTab = () => {
    if (location.pathname.includes('/admin/hierarchy')) return 'hierarchy';
    if (location.pathname.includes('/admin/tutors')) return 'tutors';
    if (location.pathname.includes('/admin/payouts')) return 'payouts';
    return 'users';
  };

  return (
    <Container size="xl" py="md">
      <Title order={2} mb="lg">
        Admin Dashboard
      </Title>

      <Tabs value={getActiveTab()} mb="xl">
        <Tabs.List>
          <Tabs.Tab
            value="users"
            component={Link}
            to="/admin"
            leftSection={<IconUsers size={rem(14)} />}
          >
            Users
          </Tabs.Tab>
          <Tabs.Tab
            value="hierarchy"
            component={Link}
            to="/admin/hierarchy"
            leftSection={<IconCategory size={rem(14)} />}
          >
            Hierarchy
          </Tabs.Tab>
          <Tabs.Tab
            value="tutors"
            component={Link}
            to="/admin/tutors"
            leftSection={<IconUserCheck size={rem(14)} />}
          >
            Tutor Verification
          </Tabs.Tab>
          <Tabs.Tab
            value="payouts"
            component={Link}
            to="/admin/payouts"
            leftSection={<IconCash size={rem(14)} />}
          >
            Payouts
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <Routes>
        <Route index element={<UserManagement />} />
        <Route path="hierarchy" element={<HierarchyManagement />} />
        <Route path="tutors" element={<TutorVerification />} />
        <Route path="payouts" element={<PayoutManagement />} />
      </Routes>
    </Container>
  );
}

