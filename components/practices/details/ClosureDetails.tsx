import { useAuthedQuery } from "@/components/authedRequests";
import { END_REASONS } from "@/components/practices/closure/models";
import {
  BASELINE_EVENTS,
  BURN_MATERIALS,
} from "@/components/practices/register-practice/mulching/models";
import { CardContainer } from "@/components/shared/CardContainer";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { VerifiedOnChain } from "@/components/shared/VerifiedOnChain";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getClosureByPracticeId } from "@/server/practices";
import {
  Flame,
  FlaskConical,
  RefreshCw,
  Tractor,
  Wheat,
  type LucideIcon,
} from "lucide-react-native";
import { useActiveAccount } from "thirdweb/react";

export type ClosureDetailsProps = {
  areaId: string;
  practiceId: string;
};

// One thing that happened before finishing. Only used here.
const EventRow = ({
  icon,
  title,
  date,
  detail,
}: {
  icon: LucideIcon;
  title: string;
  date: Date;
  detail: string;
}) => (
  <Box className="flex-row items-center gap-3">
    <Box className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
      <Icon as={icon} size="lg" className="text-primary" />
    </Box>
    <Box className="flex-1">
      <Text bold className="text-foreground">
        {title}
      </Text>
      <Text size="sm" className="text-muted-foreground">
        {formatDate(date)} · {detail}
      </Text>
    </Box>
  </Box>
);

// How a finished practice ended, the same for every practice type. The end
// date is not here: PracticeCard already shows it.
export const ClosureDetails = ({ areaId, practiceId }: ClosureDetailsProps) => {
  const { token } = useAuth();
  // With accountAbstraction on, the active account is the smart account.
  const smartAccount = useActiveAccount()?.address;

  const {
    data: closure,
    isLoading,
    isError,
    error,
    refetch,
  } = useAuthedQuery(queryKeys.practices.closure(areaId, practiceId), () =>
    getClosureByPracticeId(token, areaId, practiceId, smartAccount),
  );

  if (isLoading) return <Spinner size="large" />;

  if (isError || !closure)
    return (
      <StatusBanner
        theme="error"
        title="Something went wrong"
        description={error?.message ?? "The closure could not be loaded."}
        action={{
          icon: RefreshCw,
          label: "Retry",
          onPress: () => refetch(),
        }}
      />
    );

  // The backend sends a list, but a practice is closed only once.
  const { endReason, harvestAt, harvestAmountInKg } =
    closure.practiceClosures[0];

  return (
    <Box className="gap-3">
      <Text
        size="sm"
        bold
        className="uppercase tracking-wider text-muted-foreground"
      >
        How it ended
      </Text>

      <CardContainer>
        {closure.isVerified && <VerifiedOnChain variant="card" />}

        <Box className="gap-4 p-4">
          <Text size="lg" bold className="text-foreground">
            {END_REASONS[endReason].label}
          </Text>

          {harvestAt && harvestAmountInKg ? (
            <Box className="flex-row items-center gap-3 rounded-xl bg-primary/10 p-3">
              <Icon as={Wheat} size="lg" className="text-primary" />
              <Box className="flex-1">
                <Text size="2xl" bold className="text-foreground">
                  {harvestAmountInKg.toLocaleString("en-US")} kg
                </Text>
                <Text size="sm" className="text-muted-foreground">
                  Harvested on {formatDate(harvestAt)}
                </Text>
              </Box>
            </Box>
          ) : (
            <Text className="text-muted-foreground">Nothing harvested</Text>
          )}

          {closure.tillageAt && closure.tillageTimes && closure.tillageArea && (
            <EventRow
              icon={Tractor}
              title={BASELINE_EVENTS.tillage}
              date={closure.tillageAt}
              detail={`${TILLAGE_TIMES[closure.tillageTimes]} ${closure.tillageTimes === 1 ? "time" : "times"} · ${COVERAGE_LEVELS[closure.tillageArea]}`}
            />
          )}
          {closure.fertilizerAt && closure.fertilizerType && (
            <EventRow
              icon={FlaskConical}
              title={BASELINE_EVENTS.fertilizer}
              date={closure.fertilizerAt}
              detail={`${closure.fertilizerOther ?? FERTILIZER_TYPES[closure.fertilizerType]} · ${closure.fertilizerAmountInKg} kg`}
            />
          )}
          {closure.burnAt && closure.burnMaterial && closure.burnArea && (
            <EventRow
              icon={Flame}
              title={BASELINE_EVENTS.burning}
              date={closure.burnAt}
              detail={`${closure.burnMaterialOther ?? BURN_MATERIALS[closure.burnMaterial]} · ${COVERAGE_LEVELS[closure.burnArea]}`}
            />
          )}
        </Box>
      </CardContainer>
    </Box>
  );
};
