import { throwIfNotOk } from "@/server/http";
import type { CreateOrganicAmendmentsInput } from "@/server/models/practices_type/organic_amendments";
import { appendPhotos, toRequestDate } from "@/server/utils";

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
