import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation, useMatch, useNavigate } from "react-router-dom";

const EXIT_MS = 160;

const BlurTransitionContext = createContext({
  navigateWithBlur: () => {},
  stagePhase: "visible",
  pendingPath: null,
  transitionKey: 0,
  isExiting: false,
  isEntering: false,
});

export function useBlurTransition() {
  return useContext(BlurTransitionContext);
}

export function BlurTransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [stagePhase, setStagePhase] = useState("visible"); // "visible" | "exiting" | "entering"
  const [pendingPath, setPendingPath] = useState(null);

  const exitTimerRef = useRef(null);
  const raf1Ref = useRef(null);
  const raf2Ref = useRef(null);
  const isProgrammaticNavRef = useRef(false);
  const prevPathRef = useRef(location.pathname);

  const clearTimers = useCallback(() => {
    clearTimeout(exitTimerRef.current);
    cancelAnimationFrame(raf1Ref.current);
    cancelAnimationFrame(raf2Ref.current);
  }, []);

  const revealSmoothly = useCallback(() => {
    raf1Ref.current = requestAnimationFrame(() => {
      raf2Ref.current = requestAnimationFrame(() => {
        setStagePhase("visible");
        setPendingPath(null);
      });
    });
  }, []);

  const navigateWithBlur = useCallback(
    (to) => {
      if (to === location.pathname) {
        clearTimers();
        setPendingPath(null);
        setStagePhase("visible");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (to === pendingPath) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        clearTimers();
        setPendingPath(null);
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        navigate(to);
        return;
      }

      clearTimers();
      setPendingPath(to);
      setStagePhase("exiting");

      exitTimerRef.current = setTimeout(() => {
        isProgrammaticNavRef.current = true;
        setStagePhase("entering");
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        navigate(to);
        revealSmoothly();
      }, EXIT_MS);
    },
    [clearTimers, location.pathname, navigate, pendingPath, revealSmoothly]
  );

  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (isProgrammaticNavRef.current) {
      isProgrammaticNavRef.current = false;
      return;
    }

    clearTimers();
    setPendingPath(null);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStagePhase("visible");
      return;
    }

    setStagePhase("entering");
    revealSmoothly();
  }, [clearTimers, location.pathname, revealSmoothly]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <BlurTransitionContext.Provider
      value={{
        navigateWithBlur,
        stagePhase,
        pendingPath,
        transitionKey: 0,
        isExiting: stagePhase === "exiting",
        isEntering: stagePhase === "entering",
      }}
    >
      {children}
    </BlurTransitionContext.Provider>
  );
}

export function BlurLink({ to, onClick, linkRef, children, ...rest }) {
  const { navigateWithBlur } = useBlurTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateWithBlur(to);
  };

  return (
    <a ref={linkRef} href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function BlurNavLink({
  to,
  end = false,
  className,
  onClick,
  linkRef,
  children,
  ...rest
}) {
  const match = useMatch({ path: to, end });
  const isActive = Boolean(match);
  const resolvedClass =
    typeof className === "function" ? className({ isActive }) : className;

  return (
    <BlurLink
      to={to}
      linkRef={linkRef}
      className={resolvedClass}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
      {...rest}
    >
      {children}
    </BlurLink>
  );
}