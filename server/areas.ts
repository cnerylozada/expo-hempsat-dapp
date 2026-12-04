import { throwIfNotOk } from "@/server/http";
import {
  CreateAreaInput,
  IAreaDetail,
  IAreaSummary,
  IRawAreaDetail,
  IRawAreaSummary,
} from "@/server/models/areas";
import { appendPhotos } from "@/server/utils";

export const getAreaListByFarmId = async (
  token: string | null,
  farmId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawAreaList: IRawAreaSummary[] = await response.json();
  const areaList: IAreaSummary[] = rawAreaList.map((rawArea) => ({
    ...rawArea,
    createdAt: new Date(rawArea.created_at),
  }));

  return areaList;
};

export const getAreaById = async (
  token: string | null,
  farmId: string,
  areaId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}/${areaId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawAreaDetail: IRawAreaDetail = await response.json();
  const areaDetail: IAreaDetail = {
    id: rawAreaDetail.id,
    name: rawAreaDetail.name,
    description: rawAreaDetail.description,
    boundaries: rawAreaDetail.boundaries,
    photoList: rawAreaDetail.photoList,
    tillagePractice: rawAreaDetail.tillage_practice,
    crop: rawAreaDetail.crop,
    monthsUnderPractice: rawAreaDetail.months_under_practice,
    createdAt: new Date(rawAreaDetail.created_at),
  };
  return areaDetail;
};

export const registerAreaInFarm = async (
  token: string | null,
  farmId: string,
  requestBody: CreateAreaInput,
) => {
  const formData = new FormData();
  formData.append("name", requestBody.name);
  formData.append("description", requestBody.description);
  formData.append("crop", requestBody.crop);
  formData.append(
    "monthsUnderPractice",
    String(
      requestBody.yearsUnderPractice * 12 + requestBody.monthsUnderPractice,
    ),
  );
  formData.append("tillageTimes", String(requestBody.tillageTimes));
  // Only sent when the soil is worked at all; a stale answer is dropped.
  if (requestBody.tillageTimes > 0 && requestBody.tillageArea)
    formData.append("tillageArea", requestBody.tillageArea);
  formData.append("residueManagement", requestBody.residueManagement);
  formData.append("addedAmendments", String(requestBody.addedAmendments));
  formData.append("grewCoverCrops", String(requestBody.grewCoverCrops));
  // No fertilizer answer means "no": the backend has no flag for it. Only sent
  // after "Yes"; stale answers from a changed mind are dropped.
  if (requestBody.usedFertilizer) {
    formData.append("fertilizerType", requestBody.fertilizerType!);
    if (requestBody.fertilizerType === "other")
      formData.append("fertilizerOther", requestBody.fertilizerOther!.trim());
    formData.append(
      "fertilizerYearlyAmountInKg",
      String(requestBody.fertilizerYearlyAmountInKg),
    );
  }
  formData.append("irrigated", String(requestBody.irrigated));
  formData.append("boundaries", JSON.stringify(requestBody.boundaries));

  appendPhotos(formData, "photoList", requestBody.photoList, "area");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};
