import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

type CheckInItem = {
  title: string;
  date: Date;
  // What was recorded that day. It changes with each practice type.
  detailList?: string[];
  // The practice's own start: a filled dot instead of a ring.
  isStart?: boolean;
};

// TODO: replace with the practice's check-ins once the backend returns them.
const MOCK_CHECK_INS: CheckInItem[] = [
  {
    title: "Check-in 2",
    date: new Date("2026-10-02"),
    detailList: ["Added 40 kg coffee husks", "Still covers all the area"],
  },
  {
    title: "Check-in 1",
    date: new Date("2026-09-24"),
    detailList: ["No mulch added", "Still covers about half the area"],
  },
  { title: "Started mulching", date: new Date("2026-09-15"), isStart: true },
];

// The check-ins of a practice, newest first, with its start last.
export const CheckInTimeline = () => (
  <Box className="gap-3">
    <Text
      size="sm"
      bold
      className="uppercase tracking-wider text-muted-foreground"
    >
      Check-ins
    </Text>

    <Box className="rounded-2xl border border-border bg-card p-3">
      {MOCK_CHECK_INS.map((item, index) => {
        const isLast = index === MOCK_CHECK_INS.length - 1;

        return (
          <Box key={`${item.title}-${index}`} className="flex-row gap-3">
            <Box className="items-center gap-1">
              <Box
                className={`size-4 rounded-full border-2 border-primary ${item.isStart ? "bg-primary" : "bg-transparent"}`}
              />
              {!isLast && <Box className="w-0.5 flex-1 bg-border" />}
            </Box>

            <Box className={`flex-1 ${isLast ? "" : "pb-4"}`}>
              <Text bold className="text-foreground">
                {item.title}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                {formatDate(item.date)}
              </Text>
              {item.detailList?.map((detail) => (
                <Text key={detail} size="sm" className="text-muted-foreground">
                  {detail}
                </Text>
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  </Box>
);
