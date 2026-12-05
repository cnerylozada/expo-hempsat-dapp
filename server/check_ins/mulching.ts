import { throwIfNotOk } from "@/server/http";
import type {
  CreateMulchingCheckInInput,
  IMulchingCheckIn,
  IRawMulchingCheckIn,
} from "@/server/models/check_ins/mulching";
import { appendPhotos } from "@/server/utils";

// The farmer picks a day; the app picks the time. Same time for every date,
// so the same day always compares as equal. Noon stays on the same UTC day for
// anyone within 11 hours of UTC.
const toRequestDate = (date: Date) => {
  const noon = new Date(date);
  noon.setHours(12, 0, 0, 0);
  return noon.toISOString();
};

export const registerMulchingCheckInInPractice = async (
  token: string | null,
  areaId: string,
  practiceId: string,
  requestBody: CreateMulchingCheckInInput,
) => {
  const formData = new FormData();
  formData.append("checkedAt", toRequestDate(requestBody.checkedAt));
  if (requestBody.mulchRemaining) {
    formData.append("mulchRemaining", requestBody.mulchRemaining);
  }
  if (requestBody.mulchAddedAt) {
    formData.append("mulchAddedAt", toRequestDate(requestBody.mulchAddedAt));
  }
  if (requestBody.material) {
    formData.append("material", requestBody.material);
  }
  if (requestBody.material === "other" && requestBody.materialOther) {
    formData.append("materialOther", requestBody.materialOther);
  }
  if (requestBody.materialState) {
    formData.append("materialState", requestBody.materialState);
  }
  if (requestBody.source) {
    formData.append("source", requestBody.source);
  }
  if (requestBody.source === "brought_in" && requestBody.sourceDescription) {
    formData.append("sourceDescription", requestBody.sourceDescription);
  }
  if (requestBody.mulchAmountInKg) {
    formData.append("mulchAmountInKg", String(requestBody.mulchAmountInKg));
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
    // Only "other" sends the product name.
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

  appendPhotos(formData, "photoList", requestBody.photoList, "check-in");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/mulching/${practiceId}/check-ins`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};

// The backend returns them newest first.
export const getMulchingCheckInListByPracticeId = async (
  token: string | null,
  areaId: string,
  practiceId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/mulching/${practiceId}/check-ins`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawCheckInList: IRawMulchingCheckIn[] = await response.json();

  const checkInList: IMulchingCheckIn[] = rawCheckInList.map((rawCheckIn) => ({
    id: rawCheckIn.id,
    checkedAt: new Date(rawCheckIn.checked_at),
    added: rawCheckIn.added && {
      amountInKg: rawCheckIn.added.amount_in_kg,
      material: rawCheckIn.added.material,
      materialOther: rawCheckIn.added.material_other,
    },
    mulchRemaining: rawCheckIn.mulch_remaining,
  }));

  return checkInList;
};
