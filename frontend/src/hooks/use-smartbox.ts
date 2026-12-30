import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  queryOptions,
} from "@tanstack/react-query";
import { client } from "@/data/client";
import type { Light, Period } from "@/data/contracts";

export const listKey = ["devices"] as const;
export const deviceKey = (id: string) => ["device", id] as const;
export const statusOptions = (id: string) =>
  queryOptions({
    queryKey: [...deviceKey(id), "status"],
    queryFn: ({ signal }) => client.status(id, signal),
  });

export function useDevices(interval: number | false) {
  return useQuery({
    queryKey: listKey,
    queryFn: ({ signal }) => client.devices(signal),
    refetchInterval: interval && Math.max(interval, 30000),
  });
}
export function useStatus(id: string, interval: number | false) {
  return useQuery({ ...statusOptions(id), refetchInterval: interval });
}
export function useReadings(id: string, period: Period, interval: number | false) {
  return useQuery({
    queryKey: [...deviceKey(id), "history", period],
    queryFn: ({ signal }) => client.history(id, period, signal),
    refetchInterval: interval && (period === "1 h" ? interval : Math.max(interval, 60000)),
  });
}
export function useEvents(id: string, interval: number | false) {
  return useQuery({
    queryKey: [...deviceKey(id), "events"],
    queryFn: ({ signal }) => client.events(id, signal),
    refetchInterval: interval,
  });
}
export function useLight(id: string) {
  const cache = useQueryClient();
  const statusKey = statusOptions(id).queryKey;
  const mutationKey = [...deviceKey(id), "led"] as const;
  const pending = useIsMutating({ mutationKey }) > 0;
  const mutation = useMutation({
    mutationKey,
    retry: false,
    // Do not queue actions for a future reconnect.
    networkMode: "always",
    mutationFn: (led: Light) => client.setLight(id, led),
    onSuccess: async (led) => {
      // A slow status poll started before the write must not overwrite the confirmed LED.
      await cache.cancelQueries({ queryKey: statusKey });
      cache.setQueryData(statusKey, (previous) => (previous ? { ...previous, led } : previous));
      void cache.invalidateQueries({ queryKey: [...deviceKey(id), "events"] });
    },
  });
  return { mutation, pending };
}
