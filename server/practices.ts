import { throwIfNotOk } from "@/server/http";
import {
  CreateClosureInput,
  IClosure,
  IRawClosure,
} from "@/server/models/closure";
import {
  IPracticeSummary,
  IRawPracticeSummary,
} from "@/server/models/practices";
import { verifyRowOnChain } from "@/server/traceability";
import { appendPhotos, toClosure, toRequestDate } from "@/server/utils";

export const getPracticeListByAreaId = async (
  token: string | null,
  areaId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawPracticeList: IRawPracticeSummary[] = await response.json();

  const practiceList: IPracticeSummary[] = rawPracticeList.map(
    (rawPractice) => ({
      ...rawPractice,
      startedAt: new Date(rawPractice.started_at),
      finishedAt: rawPractice.finished_at
        ? new Date(rawPractice.finished_at)
        : null,
      tillagePractice: rawPractice.tillage_practice,
      createdAt: new Date(rawPractice.created_at),
    }),
  );

  return practiceList;
};

// isVerified: the closure's current hash, including the stored photos' hashes,
// matches the one the farmer's smart account recorded on chain.
export const getClosureByPracticeId = async (
  token: string | null,
  areaId: string,
  practiceId: string,
  smartAccount: string | undefined,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/${practiceId}/closure`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawClosure: IRawClosure = await response.json();
  const closure: IClosure = toClosure(rawClosure);

  const isVerified = await verifyRowOnChain(
    smartAccount,
    "practice_closures",
    closure,
    closure.photoList,
  );

  return { ...closure, isVerified };
};

// Closes the practice (sets finishedAt). harvestAt and harvestAmountInKg go
// together or not at all; tillage, fertilizer and burning go as JSON.
export const registerClosureInPractice = async (
  token: string | null,
  areaId: string,
  practiceId: string,
  requestBody: CreateClosureInput,
) => {
  const formData = new FormData();
  formData.append("finishedAt", toRequestDate(requestBody.finishedAt));
  formData.append("endReason", requestBody.endReason);

  if (requestBody.harvestAt && requestBody.harvestAmountInKg) {
    formData.append("harvestAt", toRequestDate(requestBody.harvestAt));
    formData.append("harvestAmountInKg", String(requestBody.harvestAmountInKg));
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
  if (requestBody.burning) {
    // Same as the fertilizer: "other" only says what it was for "other".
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

  appendPhotos(formData, "photoList", requestBody.photoList, "closure");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/${practiceId}/closure`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);

  const rawClosure: IRawClosure = await response.json();
  const closure: IClosure = toClosure(rawClosure);
  return closure;
};

export const updateClosureSignature = async (
  token: string | null,
  areaId: string,
  practiceId: string,
  requestBody: { signature: string },
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/${practiceId}/closure/signature`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    },
  );

  await throwIfNotOk(response);
};
