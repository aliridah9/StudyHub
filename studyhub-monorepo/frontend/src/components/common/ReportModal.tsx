import { useState } from 'react';
import {
  Modal,
  Textarea,
  Button,
  Group,
  Text,
} from '@mantine/core';

interface ReportModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void>;
  title: string;
}

export default function ReportModal({
  opened,
  onClose,
  onSubmit,
  title,
}: ReportModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) return;
    
    setLoading(true);
    try {
      await onSubmit(reason);
      setReason('');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <Text size="sm" c="dimmed" mb="md">
        Please describe why you are reporting this content. Our moderation team will review your report.
      </Text>
      
      <Textarea
        placeholder="Describe the issue..."
        minRows={4}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        mb="md"
      />

      <Group justify="flex-end">
        <Button variant="subtle" onClick={onClose}>
          Cancel
        </Button>
        <Button
          color="red"
          onClick={handleSubmit}
          loading={loading}
          disabled={!reason.trim()}
        >
          Submit Report
        </Button>
      </Group>
    </Modal>
  );
}

