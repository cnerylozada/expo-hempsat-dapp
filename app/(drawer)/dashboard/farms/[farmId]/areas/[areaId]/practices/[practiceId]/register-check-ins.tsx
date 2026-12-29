import { RegisterMulchingCheckInForm } from "@/components/check-ins/mulching/RegisterMulchingCheckInForm";
import { RegisterOrganicAmendmentsCheckInForm } from "@/components/check-ins/organic_amendments/RegisterOrganicAmendmentsCheckInForm";
import { PracticeLabel } from "@/components/practices/PracticeLabel";
import { PRACTICES } from "@/components/practices/utils";
import { ScreenLayout } from "@/components/ScreenLayout";
import { PRACTICE_COLORS } from "@/components/shared/models";
import type { PracticeType } from "@/server/models/practices";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

// The check-in form of the practice's type. areaId, practiceId and type come
// from the route.
export default function RegisterCheckIns() {
  const { farmId, areaId, practiceId, type } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
    type: PracticeType;
  }>();
  const practice = PRACTICES.find(({ id }) => id === type);

  return (
    <ScreenLayout>
      <View className="flex-1 gap-3">
        {practice && (
          <PracticeLabel
            name={practice.name}
            color={PRACTICE_COLORS[practice.id]}
          />
        )}
        {type === "mulching" && (
          <RegisterMulchingCheckInForm
            farmId={farmId}
            areaId={areaId}
            practiceId={practiceId}
          />
        )}
        {type === "organic_amendments" && (
          <RegisterOrganicAmendmentsCheckInForm
            farmId={farmId}
            areaId={areaId}
            practiceId={practiceId}
          />
        )}
      </View>
    </ScreenLayout>
  );
}
