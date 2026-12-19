import { throwIfNotOk } from "@/server/http";
import { IRawUser, IUser } from "@/server/models/farms";

export const getMyUser = async (token: string | null) => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/users/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });

  await throwIfNotOk(response);

  const rawUser: IRawUser = await response.json();
  const user: IUser = {
    id: rawUser.id,
    inquiryId: rawUser.inquiry_id,
    firstName: rawUser.first_name,
    lastName: rawUser.last_name,
    nationalId: rawUser.national_id,
    avatarUrl: rawUser.avatar_url,
  };
  return user;
};

export const registerUserIdentification = async (
  token: string | null,
  inquiryId: string,
) => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/users`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inquiryId }),
  });

  await throwIfNotOk(response, "Failed to save identification");
};
