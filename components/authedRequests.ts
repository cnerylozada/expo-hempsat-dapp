import { useAuth } from "@/providers/AuthProvider";
import { TokenExpiredError } from "@/server/http";
import {
  useMutation,
  useQuery,
  type MutationFunction,
  type QueryKey,
  type UseMutationOptions,
} from "@tanstack/react-query";

// Use instead of `useQuery` for any request that sends the JWT. A TokenExpiredError
// signs the user out; otherwise they stay in a signed-in UI where every call fails.
export const useAuthedQuery = <TData>(
  queryKey: QueryKey,
  queryFn: () => Promise<TData>,
) => {
  const { onSignOut } = useAuth();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        return await queryFn();
      } catch (error) {
        if (error instanceof TokenExpiredError) await onSignOut();
        throw error;
      }
    },
  });
};

// Use instead of `useMutation` for any request that sends the JWT. A TokenExpiredError
// signs the user out; otherwise they stay in a signed-in UI where every call fails.
export const useAuthedMutation = <
  TData = unknown,
  TVariables = void,
  TContext = unknown,
>(
  options: UseMutationOptions<TData, Error, TVariables, TContext> & {
    mutationFn: MutationFunction<TData, TVariables>;
  },
) => {
  const { onSignOut } = useAuth();
  const { mutationFn } = options;

  return useMutation({
    ...options,
    mutationFn: async (variables, context) => {
      try {
        return await mutationFn(variables, context);
      } catch (error) {
        if (error instanceof TokenExpiredError) await onSignOut();
        throw error;
      }
    },
  });
};
