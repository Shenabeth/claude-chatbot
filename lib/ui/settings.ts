/*
This file defines types for interactive settings UI rendered in chat messages.
*/

import type { PersonalityId } from "@/lib/types";

export interface SettingsCallbacks {
  personalityId: PersonalityId;
  modelId: string;
  onPersonalityChange: (id: PersonalityId) => void;
  onModelChange: (id: string) => void;
  onClearChat: () => void;
}
