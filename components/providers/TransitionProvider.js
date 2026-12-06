"use client";

import React, { createContext, useContext, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import GlobalTransition from "@/components/ui/GlobalTransition";

const TransitionContext = createContext();

export const TransitionProvider = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionText, setTransitionText] = useState("");
  const [direction, setDirection] = useState("down");
  const [transitionType, setTransitionType] = useState("default");

  React.useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const navigate = (href, text, dir, type = "default") => {
    const isSection = !href.startsWith('/');
    if (isSection && pathname === "/") {
      window.dispatchEvent(new CustomEvent("nav-scroll", { detail: { target: href.replace("#", "") } }));
      return;
    }
    if (pathname === href) return;

    const destination = isSection ? `/#${href}` : href;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(destination);
      return;
    }

    setIsTransitioning(true);
    setTransitionText(text);
    setDirection(dir);
    setTransitionType(type);

    setTimeout(() => router.push(destination), 800);
  };

  return (
    <TransitionContext.Provider value={{
      navigate,
      isTransitioning,
      transitionText,
      direction,
      transitionType
    }}>
      {children}
      <GlobalTransition />
    </TransitionContext.Provider>
  );
};

export const useTransitionContext = () => useContext(TransitionContext);
