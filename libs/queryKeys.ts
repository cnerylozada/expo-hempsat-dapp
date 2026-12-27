export const queryKeys = {
  farms: {
    myFarms: ["farms"] as const,
    farmById: (id: string) => ["farms", id] as const,
  },
  areas: {
    byFarmId: (farmId: string) => ["areas", farmId] as const,
    byId: (farmId: string, areaId: string) =>
      ["areas", farmId, areaId] as const,
  },
  practices: {
    byAreaId: (areaId: string) => ["practices", areaId] as const,
    closure: (areaId: string, practiceId: string) =>
      ["practices", areaId, "closure", practiceId] as const,
    mulchingById: (areaId: string, practiceId: string) =>
      ["practices", areaId, "mulching", practiceId] as const,
    mulchingCheckInList: (areaId: string, practiceId: string) =>
      ["practices", areaId, "mulching", practiceId, "check-ins"] as const,
    organicAmendmentsById: (areaId: string, practiceId: string) =>
      ["practices", areaId, "organic_amendments", practiceId] as const,
    organicAmendmentsCheckInList: (areaId: string, practiceId: string) =>
      [
        "practices",
        areaId,
        "organic_amendments",
        practiceId,
        "check-ins",
      ] as const,
  },
  users: {
    myUser: ["users", "me"] as const,
  },
  weather: {
    forecast: (farmId: string) => ["weather", "forecast", farmId] as const,
  },
};
