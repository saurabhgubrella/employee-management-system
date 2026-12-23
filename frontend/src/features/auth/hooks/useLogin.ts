import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppDispatch } from "../../../app/store/hooks";
import { credentialsReceived } from "../../../app/store/authSlice";
import { login } from "../api/authApi";

export function useLogin() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, role }) => {
      queryClient.removeQueries({ queryKey: ["employee"] });
      queryClient.removeQueries({ queryKey: ["employees"] });
      dispatch(credentialsReceived({ token, role }));
    },
  });
}
