export type View = "overview" | "devices" | "events";

export function address(view: View, id?: string) {
  const params = new URLSearchParams();
  if (view !== "overview") params.set("view", view);
  if (id) params.set("device", id);
  return params.size ? "/?" + params.toString() : "/";
}
