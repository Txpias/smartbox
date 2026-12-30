import { Suspense } from "react";
import { Smartbox } from "@/components/smartbox";
import { Loading } from "@/components/ui/feedback";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <Smartbox />
    </Suspense>
  );
}
