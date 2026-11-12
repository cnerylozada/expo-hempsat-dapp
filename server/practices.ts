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
