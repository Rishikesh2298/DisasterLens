import { RefObject, useEffect } from "react";

const REVEAL_TARGETS =
  ".panel, .metric-card, .run-strip, .dl-scene-card, .dl-player-card, .app-reveal";

export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = new Set<Element>();
    const revealObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                revealObserver?.unobserve(entry.target);
              });
            },
            { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
          );

    const registerTargets = () => {
      root.querySelectorAll(REVEAL_TARGETS).forEach((target) => {
        if (targets.has(target)) return;
        targets.add(target);
        target.classList.add("reveal-on-scroll");
        if (revealObserver) revealObserver.observe(target);
        else target.classList.add("is-visible");
      });
    };

    registerTargets();
    const mutationObserver = new MutationObserver(registerTargets);
    mutationObserver.observe(root, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      revealObserver?.disconnect();
    };
  }, [rootRef]);
}
