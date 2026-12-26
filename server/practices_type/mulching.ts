import { throwIfNotOk } from "@/server/http";
import { IPractice, IRawPractice } from "@/server/models/practices";
import {
  CreateMulchingInput,
  IMulchingDetails,
  IRawMulchingDetails,
} from "@/server/models/practices_type/mulching";
import { appendPhotos } from "@/server/utils";

export const getMulchingPracticeById = async (
  token: string | null,
  areaId: string,
  practiceId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/mulching/${practiceId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawPractice: IRawPractice<IRawMulchingDetails> = await response.json();
  const practice: IPractice<IMulchingDetails> = {
    id: rawPractice.id,
    type: rawPractice.type,
    crop: rawPractice.crop,
    startedAt: new Date(rawPractice.started_at),
    finishedAt: rawPractice.finished_at
      ? new Date(rawPractice.finished_at)
      : null,
    tillagePractice: rawPractice.tillage_practice,
    details: {
      material: rawPractice.details.material,
      materialOther: rawPractice.details.material_other,
      materialState: rawPractice.details.material_state,
      source: rawPractice.details.source,
      sourceDescription: rawPractice.details.source_description,
      mulchAmountInKg: rawPractice.details.mulch_amount_in_kg,
      coverage: rawPractice.details.coverage,
    },
    photoList: rawPractice.photoList,
  };

  return practice;
};

export const registerMulchingPracticeInArea = async (
  token: string | null,
  areaId: string,
  requestBody: CreateMulchingInput,
) => {
  const formData = new FormData();
  formData.append("crop", requestBody.crop);
  if (requestBody.plantedAt) {
    formData.append("plantedAt", requestBody.plantedAt.toISOString());
  }
  formData.append("startedAt", requestBody.startedAt.toISOString());
  formData.append("material", requestBody.material);
  if (requestBody.material === "other" && requestBody.materialOther) {
    formData.append("materialOther", requestBody.materialOther);
  }
  formData.append("materialState", requestBody.materialState);
  formData.append("source", requestBody.source);
  if (requestBody.source === "brought_in" && requestBody.sourceDescription) {
    formData.append("sourceDescription", requestBody.sourceDescription);
  }
  formData.append("mulchAmountInKg", String(requestBody.mulchAmountInKg));
  formData.append("coverage", requestBody.coverage);
  if (requestBody.tillage) {
    formData.append("tillage", JSON.stringify(requestBody.tillage));
  }
  if (requestBody.fertilizer) {
    // The product name only goes with "other": the backend rejects it otherwise.
    const { fertilizer } = requestBody;
    formData.append(
      "fertilizer",
      JSON.stringify({
        ...fertilizer,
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
        other: burning.material === "other" ? burning.other : undefined,
      }),
    );
  }

  appendPhotos(formData, "photoList", requestBody.photoList, "mulching");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/mulching`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};
