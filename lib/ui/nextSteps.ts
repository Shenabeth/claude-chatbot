/*
This file defines types for interactive next-step buttons rendered in chat messages.
*/

export interface NextStepsCallbacks {
  onSubmitPrompt: (prompt: string) => void;
  isLoading?: boolean;
}
