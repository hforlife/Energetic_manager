'use client';

import { FiAlertCircle, FiCheckCircle, FiX } from 'react-icons/fi';

export interface FeedbackMessage {
  type: 'success' | 'error';
  message: string;
}

interface FeedbackToastProps {
  feedback: FeedbackMessage;
  onClose: () => void;
}

/**
 * Notification flottante commune aux actions de génération et de mutation.
 *
 * Elle est volontairement non bloquante : l'utilisateur garde le contexte
 * de la page et peut fermer le message.
 */
export function FeedbackToast({ feedback, onClose }: FeedbackToastProps) {
  const isSuccess = feedback.type === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
      aria-atomic="true"
      className={`fixed right-4 top-20 z-[60] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-xl ${
        isSuccess
          ? 'border-status-success-fg/20 bg-status-success-bg text-status-success-fg'
          : 'border-status-urgent-fg/20 bg-status-urgent-bg text-status-urgent-fg'
      }`}
    >
      {isSuccess ? (
        <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <p className="min-w-0 flex-1">{feedback.message}</p>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 rounded-lg p-1 transition-colors hover:bg-black/5"
        title="Fermer la notification"
        aria-label="Fermer la notification"
      >
        <FiX className="h-4 w-4" />
      </button>
    </div>
  );
}
