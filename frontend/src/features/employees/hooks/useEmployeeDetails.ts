import { useQuery } from "@tanstack/react-query";
import { getEmployeeById } from "../api/employeeApi";

export function useEmployeeDetails(id: number | undefined) {
  return useQuery({
    queryKey: ["employee", "details", id],
    queryFn: () => {
      if (id === undefined) {
        throw new Error("An employee ID is required.");
      }

      return getEmployeeById(id);
    },
    enabled: id !== undefined,
    retry: false,
  });
}
