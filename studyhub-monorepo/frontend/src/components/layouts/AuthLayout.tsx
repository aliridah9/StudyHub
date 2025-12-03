import { Outlet, Navigate } from 'react-router-dom';
import { Container, Paper, Box, Group, Text } from '@mantine/core';
import { IconBooks } from '@tabler/icons-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8fafa 0%, #e6f7f6 50%, #f8fafa 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}
    >
      <Container size={420}>
        <Group justify="center" mb="xl">
          <Box
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #8dd4d0 0%, #5abfb6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(141, 212, 208, 0.3)',
            }}
          >
            <IconBooks size={28} color="white" />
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

        <Paper
          shadow="xl"
          p="xl"
          radius="lg"
          style={{
            background: 'white',
            border: '1px solid #e8e8e8',
          }}
        >
          <Outlet />
        </Paper>

        <Text ta="center" mt="xl" size="sm" c="dimmed">
          Your educational journey starts here
        </Text>
      </Container>
    </Box>
  );
}

