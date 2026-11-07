import { throwIfNotOk } from "@/server/http";
import {
  IPracticeSummary,
  IRawPracticeSummary,
} from "@/server/models/practices";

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
  // const rawPracticeList: IRawPracticeSummary[] = [
  //   {
  //     id: "6f1d2c3e-8a4b-4c55-9d0e-1a2b3c4d5e6f",
  //     type: "mulching",
  //     crop: "maize",
  //     started_at: "2026-09-15T16:07:00.000Z",
  //     finished_at: null,
  //     tillage_practice: "conventional",
  //     created_at: "2026-09-15T16:08:12.431Z",
  //   },
  //   {
  //     id: "a3c9e1f4-5b72-4d0a-8e16-7f2b9c4d1a53",
  //     type: "cover_crops",
  //     crop: "beans",
  //     started_at: "2026-03-02T14:20:00.000Z",
  //     finished_at: "2026-08-28T17:45:00.000Z",
  //     tillage_practice: "no_till",
  //     created_at: "2026-03-02T14:22:40.118Z",
  //   },
  //   {
  //     id: "d81b5a67-2e94-4f3c-b0a8-3c6e7d9f2b14",
  //     type: "organic_amendments",
  //     crop: "potato",
  //     started_at: "2025-10-10T13:05:00.000Z",
  //     finished_at: "2026-02-20T16:30:00.000Z",
  //     tillage_practice: "reduced",
  //     created_at: "2025-10-10T13:06:55.902Z",
  //   },
  //   {
  //     id: "09e4c7b2-61a8-4d5f-9c3e-8b1a2f6d7e40",
  //     type: "mulching",
  //     crop: "hemp",
  //     started_at: "2025-04-05T15:10:00.000Z",
  //     finished_at: "2025-09-30T18:00:00.000Z",
  //     tillage_practice: "no_till",
  //     created_at: "2025-04-05T15:11:30.274Z",
  //   },
  // ];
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
