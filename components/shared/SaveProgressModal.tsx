import type { UserOpStep } from "@/components/shared/hooks";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import {
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { Check, Circle, X } from "lucide-react-native";

// What every save goes through: the request, then the userOp.
type SaveStep = "saving" | UserOpStep;

// In the order they run.
const SAVE_STEPS: Record<SaveStep, string> = {
  saving: "Save data",
  signing: "Sign transaction",
  confirming: "Confirm on chain",
};

export type SaveProgressModalProps = {
  isOpen: boolean;
  /** The running step. */
  currentStep: SaveStep;
  /** Set when the current step failed. */
  error?: string | null;
};

// Shows a save that runs in several steps (request, userOp, confirmation...).
// It has no actions and can't be dismissed: the screen closes it.
export function SaveProgressModal({
  isOpen,
  currentStep,
  error,
}: SaveProgressModalProps) {
  const currentIndex = Object.keys(SAVE_STEPS).indexOf(currentStep);

  return (
    <Modal isOpen={isOpen} onClose={() => {}}>
      <ModalBackdrop />
      <ModalContent>
        <ModalHeader className="flex-col items-start gap-1">
          <Text bold size="lg" className="text-foreground">
            Saving your data
          </Text>
          <Text size="sm" className="text-muted-foreground">
            This can take a moment. Keep the app open, we do the rest.
          </Text>
        </ModalHeader>

        <ModalBody>
          <Box className="gap-3">
            {Object.values(SAVE_STEPS).map((label, index) => {
              const isFinished = index < currentIndex;
              const isCurrent = index === currentIndex;
              const hasFailed = isCurrent && !!error;

              return (
                <Box key={label} className="flex-row items-center gap-2">
                  {isFinished && (
                    <Icon as={Check} size="md" className="text-primary" />
                  )}
                  {hasFailed && (
                    <Icon as={X} size="md" className="text-destructive" />
                  )}
                  {isCurrent && !hasFailed && (
                    <Spinner className="text-primary" />
                  )}
                  {index > currentIndex && (
                    <Icon
                      as={Circle}
                      size="md"
                      className="text-muted-foreground"
                    />
                  )}
                  <Text
                    className={
                      isCurrent || isFinished
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {label}
                  </Text>
                </Box>
              );
            })}

            {error && (
              <StatusBanner
                theme="error"
                title={`"${SAVE_STEPS[currentStep]}" failed`}
                description={error}
              />
            )}
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
