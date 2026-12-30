import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

export function RefreshButton() {
  const cache = useQueryClient();
  const fetching = useIsFetching() > 0;

  return (
    <button
      className="icon-btn bordered"
      title="Päivitä tiedot"
      aria-label="Päivitä tiedot"
      disabled={fetching}
      onClick={() => void cache.refetchQueries({ type: "active" })}
    >
      <RefreshCw size={17} className={fetching ? "animate-spin" : ""} />
    </button>
  );
}
