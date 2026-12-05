export type EndReason =
  "season_finished" | "crop_failed" | "switching" | "cannot_continue";

export const END_REASONS: Record<EndReason, { label: string; hint: string }> = {
  season_finished: {
    label: "The season finished",
    hint: "You harvested or the cycle is done",
  },
  crop_failed: {
    label: "The crop failed",
    hint: "Drought, flood, pests or disease",
  },
  switching: {
    label: "I'm switching to another practice",
    hint: "You'll start the new one right after",
  },
  cannot_continue: {
    label: "I can't continue",
    hint: "No longer farming this area",
  },
};

export const endReasonOptions = (
  Object.entries(END_REASONS) as [EndReason, (typeof END_REASONS)[EndReason]][]
).map(([value, { label, hint }]) => ({ value, label, hint }));

export const MAX_CLOUSURE_PHOTOS = 10;
