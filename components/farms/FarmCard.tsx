import { FieldRow } from "@/components/shared/FieldRow";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { IFarm } from "@/server/models/farms";
import { Link } from "expo-router";
import { Image } from "react-native";

const PLACEHOLDER_IMAGE_URL =
  "https://ladymoonfarms.com/wp-content/uploads/2024/04/LMF-Marc-Laucks-Chambersburg-8216-sunrise-workers-standing-on-trailer-tractor6-1-scaled.jpg";

// The whole card is a link to the farm, so the list only renders it.
export const FarmCard = ({ farmItem }: { farmItem: IFarm }) => {
  const { id, name, country, address, parcelId } = farmItem;
  return (
    <Link
      asChild
      href={{
        pathname: "/(drawer)/dashboard/farms/[farmId]/(tabs)",
        params: { farmId: id },
      }}
    >
      <Pressable className="overflow-hidden rounded-xl border border-border bg-card active:opacity-70">
        <Image
          source={{ uri: PLACEHOLDER_IMAGE_URL }}
          resizeMode="cover"
          className="h-40 w-full"
        />

        <Box className="gap-2 p-4">
          <FieldRow label="Name" value={name} emphasis truncate />
          <FieldRow label="Parcel ID" value={parcelId} emphasis />
          <FieldRow label="Address" value={address} truncate />
          <FieldRow label="Country" value={country} />
        </Box>
      </Pressable>
    </Link>
  );
};
