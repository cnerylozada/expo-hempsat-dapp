import { throwIfNotOk } from "@/server/http";
import { CreateMulchingInput } from "@/server/models/practices";
import { appendPhotos } from "@/server/utils";

export const registerMulchingPracticeInArea = async (
  token: string | null,
  areaId: string,
  mulchingBody: CreateMulchingInput,
) => {
  const formData = new FormData();
  formData.append("crop", mulchingBody.crop);
  if (mulchingBody.plantedAt) {
    formData.append("plantedAt", mulchingBody.plantedAt.toISOString());
  }
  formData.append("startedAt", mulchingBody.startedAt.toISOString());
  formData.append("material", mulchingBody.material);
  if (mulchingBody.material === "other" && mulchingBody.materialOther) {
    formData.append("materialOther", mulchingBody.materialOther);
  }
  formData.append("materialState", mulchingBody.materialState);
  formData.append("source", mulchingBody.source);
  if (mulchingBody.source === "brought_in" && mulchingBody.sourceDescription) {
    formData.append("sourceDescription", mulchingBody.sourceDescription);
  }
  formData.append("mulchAmountInKg", String(mulchingBody.mulchAmountInKg));
  formData.append("coverage", mulchingBody.coverage);
  if (mulchingBody.tillage) {
    formData.append("tillage", JSON.stringify(mulchingBody.tillage));
  }
  if (mulchingBody.fertilizer) {
    formData.append("fertilizer", JSON.stringify(mulchingBody.fertilizer));
  }
  formData.append("attestationSignature", "xxx");

  appendPhotos(formData, "photoList", mulchingBody.photoList, "mulching");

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
