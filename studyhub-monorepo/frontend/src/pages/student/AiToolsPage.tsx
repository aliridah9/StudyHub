import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  ThemeIcon,
  SimpleGrid,
  Card,
  Badge,
  Group,
} from '@mantine/core';
import {
  IconSparkles,
  IconBrain,
  IconRobot,
  IconMessages,
} from '@tabler/icons-react';
import { useAuth } from '../../contexts/AuthContext';

const upcomingFeatures = [
  {
    icon: IconRobot,
    title: 'AI Study Agent',
    description: 'Get personalized study recommendations and explanations powered by advanced AI.',
    status: 'Coming Soon',
  },
  {
    icon: IconBrain,
    title: 'Quiz Generation',
    description: 'Automatically generate practice quizzes from your study materials.',
    status: 'Coming Soon',
  },
  {
    icon: IconMessages,
    title: 'AI Tutor Chat',
    description: 'Chat with an AI tutor 24/7 for instant help with any topic.',
    status: 'Coming Soon',
  },
  {
    icon: IconSparkles,
    title: 'Smart Flashcards',
    description: 'AI-powered flashcards that adapt to your learning pace.',
    status: 'Coming Soon',
  },
];

export default function AiToolsPage() {
  const { isPremium } = useAuth();

  return (
    <Container size="lg" py="md">
      <Stack align="center" ta="center" mb="xl">
        <ThemeIcon
          size={80}
          radius="xl"
          variant="gradient"
          gradient={{ from: 'yellow', to: 'orange' }}
        >
          <IconSparkles size={40} />
        </ThemeIcon>
        
        <Title order={1}>AI Study Tools</Title>
        
        <Text c="dimmed" maw={500}>
          Supercharge your learning with AI-powered study tools designed to help you
          learn faster and retain more.
        </Text>

        {isPremium && (
          <Badge size="lg" color="yellow" variant="filled">
            Premium Access Active
          </Badge>
        )}
      </Stack>

      <Paper
        p="xl"
        radius="lg"
        mb="xl"
        style={{
          background: 'linear-gradient(135deg, #fff9e6 0%, #fff3cc 100%)',
          border: '2px solid #ffd43b',
          textAlign: 'center',
        }}
      >
        <Title order={2} mb="xs">
          🚀 AI Study Agent and Quiz Generation
        </Title>
        <Title order={2} c="dimmed" mb="md">
          Coming Soon!
        </Title>
        <Text>
          We're working hard to bring you cutting-edge AI tools to enhance your
          learning experience. Stay tuned for updates!
        </Text>
      </Paper>

      <Title order={2} ta="center" mb="lg">
        Upcoming Features
      </Title>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
        {upcomingFeatures.map((feature) => (
          <Card key={feature.title} shadow="sm" padding="lg" radius="md">
            <Group mb="md">
              <ThemeIcon size={48} radius="md" variant="light" color="yellow">
                <feature.icon size={28} />
              </ThemeIcon>
              <div>
                <Text fw={600}>{feature.title}</Text>
                <Badge size="sm" color="yellow" variant="light">
                  {feature.status}
                </Badge>
              </div>
            </Group>
            <Text size="sm" c="dimmed">
              {feature.description}
            </Text>
          </Card>
        ))}
      </SimpleGrid>
    </Container>
  );
}

