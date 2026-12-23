import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEmployee } from "../api/employeeApi";

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: async (deletedEmployee) => {
      queryClient.removeQueries({
        queryKey: ["employee", "details", deletedEmployee.id],
      });
      await queryClient.invalidateQueries({ queryKey: ["employees", "list"] });
    },
  });
}
