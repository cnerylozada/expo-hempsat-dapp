import { Icon } from "@/components/ui/icon";
import { Camera, FileText, Images, Maximize, X } from "lucide-react-native";
import { AppButton } from "@/components/shared/AppButton";
import { InstructionsCard } from "@/components/shared/InstructionsCard";
import { Badge, BadgeText } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { useRouter } from "expo-router";
import type { FieldErrors } from "react-hook-form";
import { Image, TouchableOpacity, View } from "react-native";

type PhotoListItem = {
  id: string;
  uri: string;
  width: number;
  height: number;
  fileSizeInMB: number;
};

type PhotoListErrors = FieldErrors<{ photoList: PhotoListItem[] }>["photoList"];

export type PhotoListFieldProps = {
  photoList: PhotoListItem[];
  maxPhotos: number;
  errors?: PhotoListErrors;
  onRemovePhoto: (index: number) => void;
  label: string;
};

export function PhotoListField({
  photoList,
  maxPhotos,
  errors,
  onRemovePhoto,
  label,
}: PhotoListFieldProps) {
  const router = useRouter();
  const listError = errors?.message ?? errors?.root?.message;

  return (
    <Box className="gap-3">
      <InstructionsCard
        title={label}
        icon={Images}
        items={[
          `1 to ${maxPhotos} photos`,
          "JPG or PNG only",
          "Size: 50 KB – 5 MB",
          "Min. dimensions: 600×900 px",
        ]}
      />

      <Box className="gap-4">
        {photoList.map((photo, index) => {
          const photoError = errors?.[index];
          const messages = [
            photoError?.message,
            photoError?.fileSizeInMB?.message,
          ].filter((message): message is string => Boolean(message));

          return (
            <Box key={photo.id} className="gap-2">
              <Box className="flex-row gap-2">
                <Badge variant="outline" className="gap-1">
                  <Icon as={Maximize} size="sm" className="text-foreground" />
                  <BadgeText>
                    {photo.width}×{photo.height}px
                  </BadgeText>
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Icon as={FileText} size="sm" className="text-foreground" />
                  <BadgeText>{photo.fileSizeInMB.toFixed(3)} MB</BadgeText>
                </Badge>
              </Box>

              {messages.map((message) => (
                <Text key={message} className="text-sm text-destructive">
                  {message}
                </Text>
              ))}

              <Box className="relative">
                <Image
                  source={{ uri: photo.uri }}
                  className="h-44 w-full rounded-lg border border-border"
                />
                <TouchableOpacity
                  onPress={() => onRemovePhoto(index)}
                  className="absolute right-2 top-2 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/75"
                >
                  <Icon as={X} size="lg" className="text-foreground" />
                </TouchableOpacity>
              </Box>
            </Box>
          );
        })}

        <View className="gap-1">
          {photoList.length < maxPhotos && (
            <AppButton
              text="Take a photo"
              icon={Camera}
              onPress={() => router.push("/camera")}
            />
          )}
          {/* The error of the whole list (min / max). A zod resolver puts it on
           * `message`; rules set on the field array itself use `root`. */}
          {listError && (
            <Text className="text-xs font-body text-destructive">
              {listError}
            </Text>
          )}
        </View>
      </Box>
    </Box>
  );
}
