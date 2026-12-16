import React from "react";

export function generateStaticParams() {
  return [
    { slug: "big-small" },
    { slug: "crash" },
    { slug: "andar-bahar" },
    { slug: "mines" },
    { slug: "rummy" },
  ];
}

export default function GameSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
