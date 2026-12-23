import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "../api/employeeApi";

export function useEmployeeProfile() {
  return useQuery({
    queryKey: ["employee", "profile"],
    queryFn: getMyProfile,
    retry: false,
  });
}
