import React from "react";

export function generateStaticParams() {
  return [
    { slug: "big-small" },
    { slug: "aviator" },
    { slug: "chicken-road" },
    { slug: "lucky-jet" },
    { slug: "tower-rush" },
    { slug: "crash" },
    { slug: "andar-bahar" },
    { slug: "mines" },
    { slug: "rummy" },
  ];
}

export default function GameSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
