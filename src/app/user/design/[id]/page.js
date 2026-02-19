"use client";

import dynamic from "next/dynamic";
import React from "react";

// Dynamically import ImageEditor without SSR
const ImageEditor = dynamic(() => import("@/app/new_editor/Editor"), {
  ssr: false,
});

const Page = () => {
  return <ImageEditor />;
};

export default Page;
