import { useCallback, useEffect, useRef, useState } from "react";

const depth = () => (history.state?.depth as number) || 0;

/** The screens of one page, each with its own address (#c2, #more), so the phone's Back button works.
    `check` may send someone elsewhere, for example back to the start when nothing is filled in yet. */
export function useSteps<S extends string>(home: S, all: readonly S[], check: (s: S) => S = s => s) {
  const [at, set] = useState<{ step: S; way: 1 | -1 }>({ step: home, way: 1 });
  const rule = useRef(check); rule.current = check;
  const here = useCallback((): S => { const h = location.hash.slice(1) as S; return rule.current(all.includes(h) ? h : home); }, [all, home]);
  useEffect(() => {
    set({ step: here(), way: 1 });
    const back = () => set(was => { const step = here(); return { step, way: all.indexOf(step) < all.indexOf(was.step) ? -1 : 1 }; });
    addEventListener("popstate", back); return () => removeEventListener("popstate", back);
  }, [all, here]);
  const go = useCallback((step: S) => { history.pushState({ depth: depth() + 1 }, "", "#" + step); set({ step, way: 1 }); }, []);
  /** Back to where they came from, or to `up` when this screen was opened by its own address. */
  const back = useCallback((up: S) => { if (depth()) history.back(); else { history.replaceState({ depth: 0 }, "", "#" + up); set({ step: up, way: -1 }); } }, []);
  return { step: at.step, way: at.way, go, back };
}
