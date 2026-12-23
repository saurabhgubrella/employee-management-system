import { useQuery } from "@tanstack/react-query";
import { getEmployees } from "../api/employeeApi";

export function useEmployees() {
  return useQuery({
    queryKey: ["employees", "list"],
    queryFn: getEmployees,
    retry: false,
  });
}
