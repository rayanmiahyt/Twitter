import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useFollow = () => {
  const quiryClint = useQueryClient();

  const { mutate: follow, isPending } = useMutation({
    mutationFn: async (userId) => {
      try {
        const res = await fetch(`/api/user/folow/${userId}`, {
          method: "POST",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "Sumthing went wrong while following the user"
          );
        }

        return data;
      } catch (error) {
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      Promise.all(
        quiryClint.invalidateQueries({ queryKey: ["authUser"] }),
        quiryClint.invalidateQueries({ queryKey: ["sagestedUser"] })
      );
    },
  });

  return { follow, isPending };
};
