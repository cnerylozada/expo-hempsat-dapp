import type { FlowStep } from "@/components/shared/FlowProgress";
import type Ionicons from "@expo/vector-icons/Ionicons";
import type { PracticeType } from "@/server/models/practices";

export type PracticeInfo = {
  id: PracticeType;
  name: string;
  /** One line shown on the option card. */
  summary: string;
  /** Everything the "what is this?" sheet shows. */
  info: {
    title: string;
    about: string;
    benefits: string[];
    /** What the forms will ask: a label and a short hint of the answer. */
    asks: { label: string; value: string }[];
  };
};

// The life of a practice, for FlowProgress.
export const PRACTICE_FLOW_STEPS: FlowStep[] = [
  {
    title: "Start",
    subtitle: "Choose a practice and tell us how your field looks today.",
    shortSubtitle: "Choose a practice",
  },
  {
    title: "Check in",
    subtitle: "Add photos and notes as the season goes on.",
    shortSubtitle: "Photos and notes",
  },
  {
    title: "Close",
    subtitle: "Finish it at harvest. Then you can start a new one.",
    shortSubtitle: "At harvest",
  },
];

// What the farmer should know before starting a practice.
export const PRACTICE_RULES = [
  "Only one practice at a time on each area.",
  "Once you sign it, the start of the practice can't be changed.",
];

// Why the app offers only these practices, for WhyPracticesSheet.
export const WHY_THESE_PRACTICES: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
}[] = [
  {
    icon: "checkmark-circle-outline",
    title: "Easy to start",
    description: "Use what you already have. No special tools or machines.",
  },
  {
    icon: "globe-outline",
    title: "Works on any farm",
    description:
      "The same chance for every farmer, in Peru, India or Kenya, on your own land.",
  },
  {
    icon: "time-outline",
    title: "Quick to begin",
    description: "Start counting toward credits from your very first season.",
  },
  {
    icon: "layers-outline",
    title: "Several wins in one",
    description:
      "Each practice also counts no burning, less plowing and less chemical fertilizer.",
  },
];

export const PRACTICES: PracticeInfo[] = [
  {
    id: "mulching",
    name: "Mulch & keep crop residue",
    summary:
      "Cover the soil with residue, straw or leaves instead of burning them.",
    info: {
      title: "Mulch & keep crop residue",
      about:
        "You cover bare soil with crop residue, straw or leaves, and you keep your residue instead of burning it. The cover keeps water in, holds the soil in place and slowly feeds it.",
      benefits: [
        "Less water lost from the soil.",
        "Rain and wind carry less soil away.",
        "Fewer weeds come up.",
      ],
      asks: [
        { label: "Material", value: "What you used" },
        { label: "Amount", value: "Kg or tonnes" },
        { label: "Coverage", value: "How much ground" },
        { label: "Photos", value: "1 to 10" },
      ],
    },
  },
  {
    id: "organic_amendments",
    name: "Compost & manure",
    summary:
      "Feed the soil with compost or manure instead of chemical fertilizer.",
    info: {
      title: "Compost & manure",
      about:
        "You spread compost or manure on the soil. It feeds the soil and replaces part of your chemical fertilizer.",
      benefits: [
        "Feeds the living soil.",
        "Holds more water.",
        "Less chemical fertilizer needed.",
      ],
      asks: [
        { label: "What", value: "Compost or manure" },
        { label: "Amount", value: "Kg or tonnes" },
        { label: "Coverage", value: "How much ground" },
        { label: "Photos", value: "1 to 10" },
      ],
    },
  },
  {
    id: "cover_crops",
    name: "Cover crops & beans",
    summary: "Grow beans, clover or other plants between or with your crops.",
    info: {
      title: "Cover crops & beans",
      about:
        "You grow beans, clover or other plants between harvests or alongside your crop. Their roots and leaves protect and feed the soil.",
      benefits: [
        "The soil is never left bare.",
        "Beans and clover add nitrogen for free.",
        "Fewer weeds come up.",
      ],
      asks: [
        { label: "Plants", value: "Which ones" },
        { label: "Seed", value: "Kg or tonnes" },
        { label: "Sown on", value: "The date" },
        { label: "Coverage", value: "How much ground" },
        { label: "Photos", value: "1 to 10" },
      ],
    },
  },
];
