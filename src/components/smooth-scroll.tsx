"use client";

import { useEffect } from "react";

export const SmoothScroll = () => {
  useEffect(() => {
    const html = document.documentElement;
    const cls = "scroll-smooth";
    html.classList.add(cls);
    return () => {
      html.classList.remove(cls);
    };
  }, []);

  return null;
};