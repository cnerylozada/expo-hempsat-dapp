import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

export type CheckInTimelineItem = {
  title: string;
  date: Date;
  // What was recorded that day. It changes with each practice type.
  detailList?: string[];
  // The practice's own start: a filled dot instead of a ring.
  isStart?: boolean;
};

export type CheckInTimelineProps = {
  // Already in display order: newest first, the start last.
  itemList: CheckInTimelineItem[];
};

// The check-ins of any practice. It only draws the items it is given.
export const CheckInTimeline = ({ itemList }: CheckInTimelineProps) => (
  <Box className="gap-3">
    <Text
      size="sm"
      bold
      className="uppercase tracking-wider text-muted-foreground"
    >
      Check-ins
    </Text>

    <Box className="rounded-2xl border border-border bg-card p-3">
      {itemList.map((item, index) => {
        const isLast = index === itemList.length - 1;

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
