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

export type SaveProgressModalProps = {
  isOpen: boolean;
  title: string;
  /** Every step of the save, in order. */
  steps: string[];
  /** Index of the running step; steps.length once everything is done. */
  currentStep: number;
  /** Set when the current step failed. */
  error?: string | null;
};

// Shows a save that runs in several steps (request, userOp, confirmation...).
// It has no actions and can't be dismissed: the screen closes it.
export function SaveProgressModal({
  isOpen,
  title,
  steps,
  currentStep,
  error,
}: SaveProgressModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={() => {}}>
      <ModalBackdrop />
      <ModalContent>
        <ModalHeader>
          <Text bold size="lg" className="text-foreground">
            {title}
          </Text>
        </ModalHeader>

        <ModalBody>
          <Box className="gap-3">
            {steps.map((label, index) => {
              const isFinished = index < currentStep;
              const isCurrent = index === currentStep;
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
                  {index > currentStep && (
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
                title={`"${steps[currentStep]}" failed`}
                description={error}
              />
            )}
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
