import { throwIfNotOk } from "@/server/http";
import { IPracticeSummary, IRawPracticeSummary } from "@/server/models";

export const getPracticesByAreaId = async (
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
  const MOCK_PRACTICES: IRawPracticeSummary[] = [
    {
      id: "5d7b1c0e-1a43-4c52-9f0a-6a1f2b9c0001",
      type: "mulching",
      crop: "hemp",
      started_at: "2026-09-15T14:20:00.000Z",
      finished_at: null,
      tillage_practice: "no_till",
      created_at: "2026-09-15T14:20:00.000Z",
    },
    {
      id: "5d7b1c0e-1a43-4c52-9f0a-6a1f2b9c0002",
      type: "cover_crops",
      crop: "fallow",
      started_at: "2026-03-10T09:05:00.000Z",
      finished_at: "2026-08-30T17:00:00.000Z",
      tillage_practice: "reduced",
      created_at: "2026-03-10T09:05:00.000Z",
    },
    {
      id: "5d7b1c0e-1a43-4c52-9f0a-6a1f2b9c0003",
      type: "organic_amendments",
      crop: "maize",
      started_at: "2025-09-01T16:40:00.000Z",
      finished_at: "2026-02-20T12:00:00.000Z",
      tillage_practice: "conventional",
      created_at: "2025-09-01T16:40:00.000Z",
    },
    {
      id: "5d7b1c0e-1a43-4c52-9f0a-6a1f2b9c0004",
      type: "mulching",
      crop: "quinoa",
      started_at: "2025-02-12T11:15:00.000Z",
      finished_at: "2025-07-28T15:30:00.000Z",
      tillage_practice: "conventional", // native_fallow is only valid on areas
      created_at: "2025-02-12T11:15:00.000Z",
    },
  ];
  const practiceList: IPracticeSummary[] = MOCK_PRACTICES.map(
    (rawFarmArea) => ({
      ...rawFarmArea,
      createdAt: new Date(rawFarmArea.created_at),
    }),
  );

  return practiceList.sort(
    (current, nextItem) =>
      nextItem.createdAt.getTime() - current.createdAt.getTime(),
  );
};
