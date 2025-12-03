import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  Text,
  Avatar,
  Menu,
  UnstyledButton,
  rem,
  Badge,
  Divider,
  Box,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBooks,
  IconMessages,
  IconSchool,
  IconUpload,
  IconSettings,
  IconLogout,
  IconUser,
  IconCalendar,
  IconSparkles,
  IconShield,
  IconChevronDown,
  IconCrown,
  IconFileText,
} from '@tabler/icons-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

export default function MainLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { user, logout, hasRole, isPremium } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Library', icon: IconBooks, path: '/library', roles: null },
    { label: 'Forum', icon: IconMessages, path: '/forum', roles: null },
    { label: 'Tutors', icon: IconSchool, path: '/tutors', roles: null },
    { label: 'My Bookings', icon: IconCalendar, path: '/my-bookings', roles: null },
    { 
      label: 'AI Tools', 
      icon: IconSparkles, 
      path: '/ai-tools', 
      roles: null,
      premium: true 
    },
    { 
      label: 'Upload Resource', 
      icon: IconUpload, 
      path: '/upload', 
      roles: [UserRole.Contributor, UserRole.Admin] 
    },
    { 
      label: 'My Resources', 
      icon: IconFileText, 
      path: '/my-resources', 
      roles: [UserRole.Contributor, UserRole.Admin] 
    },
    { 
      label: 'Moderation', 
      icon: IconShield, 
      path: '/mod', 
      roles: [UserRole.Moderator, UserRole.Admin] 
    },
    { 
      label: 'Admin Panel', 
      icon: IconSettings, 
      path: '/admin', 
      roles: [UserRole.Admin] 
    },
  ];

  const visibleNavItems = navItems.filter((item) => {
    if (!user) return false;
    if (item.roles === null) return true;
    return item.roles.some((role) => hasRole(role));
  });

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 280,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Link to="/" style={{ textDecoration: 'none' }}>
              <Group gap="xs">
                <Box
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: 'linear-gradient(135deg, #8dd4d0 0%, #5abfb6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconBooks size={22} color="white" />
                </Box>
                <Text
                  size="xl"
                  fw={700}
                  style={{
                    background: 'linear-gradient(135deg, #1a1a2e 0%, #3a3a5e 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  StudyHub
                </Text>
              </Group>
            </Link>
          </Group>

          {user && (
            <Menu shadow="md" width={200} position="bottom-end">
              <Menu.Target>
                <UnstyledButton>
                  <Group gap="xs">
                    <Avatar color="teal" radius="xl" size="sm">
                      {user.firstName?.[0] || user.email[0].toUpperCase()}
                    </Avatar>
                    <Box visibleFrom="sm">
                      <Group gap={4}>
                        <Text size="sm" fw={500}>
                          {user.firstName || user.email.split('@')[0]}
                        </Text>
                        {isPremium && (
                          <IconCrown size={14} color="#f59e0b" fill="#f59e0b" />
                        )}
                      </Group>
                      <Text size="xs" c="dimmed">
                        {user.role}
                      </Text>
                    </Box>
                    <IconChevronDown size={14} />
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>Account</Menu.Label>
                <Menu.Item leftSection={<IconUser size={14} />}>
                  Profile
                </Menu.Item>
                {!isPremium && (
                  <Menu.Item leftSection={<IconCrown size={14} />} color="yellow">
                    Upgrade to Premium
                  </Menu.Item>
                )}
                <Menu.Divider />
                <Menu.Item
                  color="red"
                  leftSection={<IconLogout size={14} />}
                  onClick={handleLogout}
                >
                  Logout
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          )}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section grow>
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              component={Link}
              to={item.path}
              label={
                <Group gap="xs">
                  <Text>{item.label}</Text>
                  {item.premium && !isPremium && (
                    <Badge size="xs" color="yellow" variant="light">
                      Premium
                    </Badge>
                  )}
                </Group>
              }
              leftSection={<item.icon size={20} stroke={1.5} />}
              active={location.pathname.startsWith(item.path)}
              style={{ borderRadius: rem(8), marginBottom: rem(4) }}
            />
          ))}
        </AppShell.Section>

        {user && (
          <AppShell.Section>
            <Divider my="sm" />
            <Box p="xs">
              <Group gap="xs">
                <Badge
                  color={
                    user.subscriptionPlan === 'Premium'
                      ? 'yellow'
                      : user.subscriptionPlan === 'Base'
                      ? 'teal'
                      : 'gray'
                  }
                  variant="light"
                >
                  {user.subscriptionPlan} Plan
                </Badge>
                <Badge color="blue" variant="light">
                  {user.role}
                </Badge>
              </Group>
            </Box>
          </AppShell.Section>
        )}
      </AppShell.Navbar>

      <AppShell.Main>
        <Box className="page-enter">
          <Outlet />
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}

