import React, { Suspense } from "react";
import { AllGamesView } from "@/components/daman/AllGamesView";

export default function AllGamesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8ff]" />}>
      <AllGamesView />
    </Suspense>
  );
}
