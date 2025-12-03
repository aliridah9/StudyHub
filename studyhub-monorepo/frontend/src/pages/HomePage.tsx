import { Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  SimpleGrid,
  Card,
  ThemeIcon,
  Box,
  rem,
  Stack,
} from '@mantine/core';
import {
  IconBooks,
  IconMessages,
  IconSchool,
  IconSparkles,
  IconArrowRight,
  IconCheck,
} from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';

const features = [
  {
    icon: IconBooks,
    title: 'Resource Library',
    description: 'Access a vast collection of study materials, notes, tests, and mind maps organized by grade and subject.',
    link: '/library',
  },
  {
    icon: IconMessages,
    title: 'Q&A Forum',
    description: 'Ask questions, share knowledge, and learn from the community. Get answers from tutors and peers.',
    link: '/forum',
  },
  {
    icon: IconSchool,
    title: 'Find Tutors',
    description: 'Connect with verified tutors for personalized one-on-one learning sessions.',
    link: '/tutors',
  },
  {
    icon: IconSparkles,
    title: 'AI Tools',
    description: 'Premium AI-powered study tools for quiz generation and personalized learning assistance.',
    link: '/ai-tools',
    premium: true,
  },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    features: ['Basic resource access', 'Community Q&A', 'Browse tutors'],
  },
  {
    name: 'Base',
    price: '$9.99/mo',
    features: ['All free features', 'Full resource library', 'Priority support'],
    highlighted: false,
  },
  {
    name: 'Premium',
    price: '$19.99/mo',
    features: ['All Base features', 'AI Study Tools', 'Priority Q&A', 'Unlimited bookings'],
    highlighted: true,
  },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Box>
      {/* Hero Section */}
      <Box
        py={80}
        style={{
          background: 'linear-gradient(135deg, #f8fafa 0%, #e6f7f6 50%, #f8fafa 100%)',
          marginTop: '-1rem',
          marginLeft: '-1rem',
          marginRight: '-1rem',
          paddingLeft: '1rem',
          paddingRight: '1rem',
        }}
      >
        <Container size="lg">
          <Stack align="center" ta="center" gap="lg">
            <Title
              order={1}
              size={rem(48)}
              fw={800}
              style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #3a3a5e 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Learn Smarter, Not Harder
            </Title>
            <Text size="xl" c="dimmed" maw={600}>
              Your all-in-one educational platform with curated resources, expert tutors,
              and a supportive community to help you succeed.
            </Text>
            <Group mt="md">
              {isAuthenticated ? (
                <Button
                  component={Link}
                  to="/library"
                  size="lg"
                  rightSection={<IconArrowRight size={18} />}
                >
                  Go to Library
                </Button>
              ) : (
                <>
                  <Button
                    component={Link}
                    to="/register"
                    size="lg"
                    rightSection={<IconArrowRight size={18} />}
                  >
                    Get Started Free
                  </Button>
                  <Button
                    component={Link}
                    to="/login"
                    variant="outline"
                    size="lg"
                  >
                    Sign In
                  </Button>
                </>
              )}
            </Group>
          </Stack>
        </Container>
      </Box>

      {/* Features Section */}
      <Container size="lg" py={60}>
        <Title order={2} ta="center" mb="md">
          Everything You Need to Excel
        </Title>
        <Text ta="center" c="dimmed" mb={40} maw={600} mx="auto">
          StudyHub provides all the tools and resources you need to achieve your academic goals.
        </Text>

        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="xl">
          {features.map((feature) => (
            <Card
              key={feature.title}
              component={Link}
              to={feature.link}
              shadow="sm"
              padding="lg"
              style={{
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              <ThemeIcon
                size={48}
                radius="md"
                variant="light"
                color={feature.premium ? 'yellow' : 'teal'}
              >
                <feature.icon size={28} />
              </ThemeIcon>
              <Text size="lg" fw={600} mt="md">
                {feature.title}
                {feature.premium && (
                  <Text component="span" size="xs" c="yellow" ml={6}>
                    Premium
                  </Text>
                )}
              </Text>
              <Text size="sm" c="dimmed" mt="xs">
                {feature.description}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </Container>

      {/* Pricing Section */}
      <Box
        py={60}
        style={{
          background: '#fafafa',
          marginLeft: '-1rem',
          marginRight: '-1rem',
          paddingLeft: '1rem',
          paddingRight: '1rem',
        }}
      >
        <Container size="lg">
          <Title order={2} ta="center" mb="md">
            Simple, Transparent Pricing
          </Title>
          <Text ta="center" c="dimmed" mb={40} maw={600} mx="auto">
            Choose the plan that fits your learning needs.
          </Text>

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                shadow={plan.highlighted ? 'lg' : 'sm'}
                padding="xl"
                style={{
                  border: plan.highlighted ? '2px solid #8dd4d0' : '1px solid #eee',
                  transform: plan.highlighted ? 'scale(1.02)' : 'none',
                }}
              >
                <Text size="lg" fw={600}>
                  {plan.name}
                </Text>
                <Title order={2} mt="xs" mb="md">
                  {plan.price}
                </Title>
                <Stack gap="xs">
                  {plan.features.map((feature) => (
                    <Group key={feature} gap="xs">
                      <IconCheck size={16} color="#8dd4d0" />
                      <Text size="sm">{feature}</Text>
                    </Group>
                  ))}
                </Stack>
                <Button
                  fullWidth
                  mt="xl"
                  variant={plan.highlighted ? 'filled' : 'outline'}
                >
                  {plan.name === 'Free' ? 'Get Started' : 'Subscribe'}
                </Button>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </Box>
    </Box>
  );
}

