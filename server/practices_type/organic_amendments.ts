import { throwIfNotOk } from "@/server/http";
import type { IPractice, IRawPractice } from "@/server/models/practices";
import type {
  CreateOrganicAmendmentsInput,
  IOrganicAmendmentsDetails,
  IRawOrganicAmendmentsDetails,
} from "@/server/models/practices_type/organic_amendments";
import { appendPhotos, toRequestDate } from "@/server/utils";

export const getOrganicAmendmentsPracticeById = async (
  token: string | null,
  areaId: string,
  practiceId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/organic-amendments/${practiceId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawPractice: IRawPractice<IRawOrganicAmendmentsDetails> =
    await response.json();
  const { details } = rawPractice;
  const practice: IPractice<IOrganicAmendmentsDetails> = {
    id: rawPractice.id,
    type: rawPractice.type,
    crop: rawPractice.crop,
    startedAt: new Date(rawPractice.started_at),
    finishedAt: rawPractice.finished_at
      ? new Date(rawPractice.finished_at)
      : null,
    tillagePractice: rawPractice.tillage_practice,
    details: {
      amendmentType: details.amendment_type,
      amendmentOther: details.amendment_other ?? undefined,
      manureAnimal: details.manure_animal ?? undefined,
      manureAnimalOther: details.manure_animal_other ?? undefined,
      moisture: details.moisture,
      source: details.source,
      sourceDescription: details.source_description ?? undefined,
      amendmentAmountInKg: details.amendment_amount_in_kg,
      coverage: details.coverage,
    },
    photoList: rawPractice.photoList,
  };

  return practice;
};

export const registerOrganicAmendmentsPracticeInArea = async (
  token: string | null,
  areaId: string,
  requestBody: CreateOrganicAmendmentsInput,
) => {
  const formData = new FormData();
  formData.append("crop", requestBody.crop);
  if (requestBody.plantedAt) {
    formData.append("plantedAt", toRequestDate(requestBody.plantedAt));
  }
  formData.append("startedAt", toRequestDate(requestBody.startedAt));
  formData.append("amendmentType", requestBody.amendmentType);
  if (requestBody.amendmentType === "other" && requestBody.amendmentOther) {
    formData.append("amendmentOther", requestBody.amendmentOther);
  }
  if (requestBody.amendmentType === "manure" && requestBody.manureAnimal) {
    formData.append("manureAnimal", requestBody.manureAnimal);
    if (requestBody.manureAnimal === "other" && requestBody.manureAnimalOther) {
      formData.append("manureAnimalOther", requestBody.manureAnimalOther);
    }
  }
  formData.append("moisture", requestBody.moisture);
  formData.append("source", requestBody.source);
  if (requestBody.source === "brought_in" && requestBody.sourceDescription) {
    formData.append("sourceDescription", requestBody.sourceDescription);
  }
  formData.append(
    "amendmentAmountInKg",
    String(requestBody.amendmentAmountInKg),
  );
  formData.append("coverage", requestBody.coverage);
  if (requestBody.tillage) {
    formData.append("tillage", JSON.stringify(requestBody.tillage));
  }
  if (requestBody.fertilizer) {
    // Only "other" sends the product name.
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
    // Same as the fertilizer: only "other" says what was burned.
    const { burning } = requestBody;
    formData.append(
      "burning",
      JSON.stringify({
        ...burning,
        other: burning.material === "other" ? burning.other : undefined,
      }),
    );
  }

  appendPhotos(
    formData,
    "photoList",
    requestBody.photoList,
    "organic-amendments",
  );

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/organic-amendments`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};
