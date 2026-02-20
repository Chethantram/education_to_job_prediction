// hooks/useUser.js
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const res = await axios.get("/api/auth/me", { withCredentials: true });
      return res.data?.user;
    },
    staleTime: 24 * 60 * 60 * 1000, // cache for 1 day
  });
}
