import { throwIfNotOk } from "@/server/http";
import {
  CreateAreaInput,
  IAreaDetail,
  IAreaSummary,
  IRawAreaDetail,
  IRawAreaSummary,
} from "@/server/models/farms";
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
    attestationSignature: rawAreaDetail.attestation_signature,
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
  formData.append("tillagePractice", requestBody.tillagePractice);
  formData.append("crop", requestBody.crop);
  formData.append(
    "monthsUnderPractice",
    String(
      requestBody.yearsUnderPractice * 12 + requestBody.monthsUnderPractice,
    ),
  );
  formData.append("boundaries", JSON.stringify(requestBody.boundaries));
  formData.append("attestationSignature", requestBody.attestationSignature!);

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
