import { throwIfNotOk } from "@/server/http";
import type {
  CreateOrganicAmendmentsCheckInInput,
  IOrganicAmendmentsCheckIn,
  IRawOrganicAmendmentsCheckIn,
} from "@/server/models/check_ins/organic_amendments";
import { appendPhotos, toRequestDate } from "@/server/utils";

export const registerOrganicAmendmentsCheckInInPractice = async (
  token: string | null,
  areaId: string,
  practiceId: string,
  requestBody: CreateOrganicAmendmentsCheckInInput,
) => {
  const formData = new FormData();
  formData.append("checkedAt", toRequestDate(requestBody.checkedAt));

  // The backend takes the six applied fields all together or none of them.
  if (requestBody.amendmentAddedAt && requestBody.amendmentType) {
    formData.append(
      "amendmentAddedAt",
      toRequestDate(requestBody.amendmentAddedAt),
    );
    formData.append("amendmentType", requestBody.amendmentType);
    if (requestBody.amendmentType === "other" && requestBody.amendmentOther) {
      formData.append("amendmentOther", requestBody.amendmentOther);
    }
    if (requestBody.amendmentType === "manure" && requestBody.manureAnimal) {
      formData.append("manureAnimal", requestBody.manureAnimal);
      if (
        requestBody.manureAnimal === "other" &&
        requestBody.manureAnimalOther
      ) {
        formData.append("manureAnimalOther", requestBody.manureAnimalOther);
      }
    }
    if (requestBody.moisture) {
      formData.append("moisture", requestBody.moisture);
    }
    if (requestBody.source) {
      formData.append("source", requestBody.source);
    }
    if (requestBody.source === "brought_in" && requestBody.sourceDescription) {
      formData.append("sourceDescription", requestBody.sourceDescription);
    }
    if (requestBody.amendmentAmountInKg) {
      formData.append(
        "amendmentAmountInKg",
        String(requestBody.amendmentAmountInKg),
      );
    }
    if (requestBody.coverage) {
      formData.append("coverage", requestBody.coverage);
    }
  }

  if (requestBody.plantedAt) {
    formData.append("plantedAt", toRequestDate(requestBody.plantedAt));
  }
  if (requestBody.tillage) {
    formData.append(
      "tillage",
      JSON.stringify({
        ...requestBody.tillage,
        at: toRequestDate(requestBody.tillage.at),
      }),
    );
  }
  if (requestBody.fertilizer) {
    const { fertilizer } = requestBody;
    formData.append(
      "fertilizer",
      JSON.stringify({
        ...fertilizer,
        at: toRequestDate(fertilizer.at),
        other: fertilizer.type === "other" ? fertilizer.other : undefined,
      }),
    );
  }

  if (requestBody.burning) {
    const { burning } = requestBody;
    formData.append(
      "burning",
      JSON.stringify({
        ...burning,
        at: toRequestDate(burning.at),
        other: burning.material === "other" ? burning.other : undefined,
      }),
    );
  }

  appendPhotos(formData, "photoList", requestBody.photoList, "check-in");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/organic-amendments/${practiceId}/check-ins`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};

// The backend returns them newest first.
export const getOrganicAmendmentsCheckInListByPracticeId = async (
  token: string | null,
  areaId: string,
  practiceId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/organic-amendments/${practiceId}/check-ins`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawCheckInList: IRawOrganicAmendmentsCheckIn[] = await response.json();

  const checkInList: IOrganicAmendmentsCheckIn[] = rawCheckInList.map(
    ({ id, checked_at, added, coverage }) => ({
      id,
      checkedAt: new Date(checked_at),
      added: added && {
        amountInKg: added.amount_in_kg,
        amendmentType: added.amendment_type,
        amendmentOther: added.amendment_other ?? undefined,
        manureAnimal: added.manure_animal ?? undefined,
        manureAnimalOther: added.manure_animal_other ?? undefined,
      },
      coverage,
    }),
  );

  return checkInList;
};
