import { Icon } from "@/components/ui/icon";
import { X } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useState } from "react";
import { Image, ScrollView } from "react-native";
import ImageViewing from "react-native-image-viewing";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type PhotoGalleryProps = {
  uris: string[];
};

// From this many photos on, a screen can show fewer than all of them.
const MORE_THAN_FITS = 3;

/**
 * A row of thumbnails that scrolls sideways. Tapping one opens it full screen,
 * where you can swipe between photos and zoom. With more than a few photos, a
 * caption under the row gives the total so you know there are more to scroll to.
 */
export const PhotoGallery = ({ uris }: PhotoGalleryProps) => {
  const { top } = useSafeAreaInsets();
  // Index of the photo open full screen, or null when the viewer is closed.
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <Box className="gap-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-3"
        >
          {uris.map((uri, index) => (
            <Pressable
              key={uri}
              onPress={() => setOpenIndex(index)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Photo ${index + 1} of ${uris.length}`}
              className="active:opacity-70"
            >
              <Image
                source={{ uri }}
                className="h-28 w-28 rounded-xl bg-muted"
              />
            </Pressable>
          ))}
        </ScrollView>

        {uris.length > MORE_THAN_FITS && (
          <Text size="sm" className="text-muted-foreground">
            {uris.length} photos · swipe to see all
          </Text>
        )}
      </Box>

      <ImageViewing
        images={uris.map((uri) => ({ uri }))}
        imageIndex={openIndex ?? 0}
        visible={openIndex !== null}
        onRequestClose={() => setOpenIndex(null)}
        HeaderComponent={() => (
          <Box className="items-end px-4 pt-2" style={{ paddingTop: top }}>
            <Pressable
              onPress={() => setOpenIndex(null)}
              accessibilityRole="button"
              accessibilityLabel="Close photos"
              className="p-3 active:opacity-70"
            >
              <Icon as={X} size={28} color="white" />
            </Pressable>
          </Box>
        )}
        FooterComponent={({ imageIndex }) =>
          uris.length > 1 ? (
            <Box className="items-center pb-10">
              <Text size="sm" className="text-white">
                {imageIndex + 1} / {uris.length}
              </Text>
            </Box>
          ) : null
        }
      />
    </>
  );
};
