'use client';

import {
  FeedbackToast,
  type FeedbackMessage,
} from '@/components/ui/feedback-toast';

export type InstallationFeedback = FeedbackMessage;

interface InstallationFeedbackToastProps {
  feedback: InstallationFeedback;
  onClose: () => void;
}

export function InstallationFeedbackToast({
  feedback,
  onClose,
}: InstallationFeedbackToastProps) {
  return <FeedbackToast feedback={feedback} onClose={onClose} />;
}
