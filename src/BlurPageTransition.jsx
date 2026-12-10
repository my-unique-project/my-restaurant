import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation, useMatch, useNavigate } from "react-router-dom";

const BLUR_OUT_MS = 220;
const BLUR_IN_MS = 320;

const BlurTransitionContext = createContext({
  navigateWithBlur: () => {},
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

  const [transitionKey, setTransitionKey] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isEntering, setIsEntering] = useState(false);

  const exitTimerRef = useRef(null);
  const enterTimerRef = useRef(null);
  const isProgrammaticNavRef = useRef(false);
  const prevPathRef = useRef(location.pathname);

  const clearTimers = useCallback(() => {
    clearTimeout(exitTimerRef.current);
    clearTimeout(enterTimerRef.current);
  }, []);

  const navigateWithBlur = useCallback(
    (to) => {
      if (to === location.pathname) {
        clearTimers();
        setIsExiting(false);
        setIsEntering(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        navigate(to);
        return;
      }

      clearTimers();
      setIsEntering(false);
      setIsExiting(true);

      exitTimerRef.current = setTimeout(() => {
        isProgrammaticNavRef.current = true;
        setIsExiting(false);
        setIsEntering(true);
        setTransitionKey((prev) => prev + 1);
        navigate(to);

        enterTimerRef.current = setTimeout(() => {
          setIsEntering(false);
        }, BLUR_IN_MS);
      }, BLUR_OUT_MS);
    },
    [clearTimers, location.pathname, navigate]
  );

  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (isProgrammaticNavRef.current) {
      isProgrammaticNavRef.current = false;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    clearTimers();
    setIsExiting(false);
    setIsEntering(true);
    setTransitionKey((prev) => prev + 1);

    enterTimerRef.current = setTimeout(() => {
      setIsEntering(false);
    }, BLUR_IN_MS);
  }, [clearTimers, location.pathname]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <BlurTransitionContext.Provider
      value={{ navigateWithBlur, transitionKey, isExiting, isEntering }}
    >
      {children}
    </BlurTransitionContext.Provider>
  );
}

export function BlurLink({ to, onClick, children, ...rest }) {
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
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function BlurNavLink({
  to,
  end = false,
  className,
  onClick,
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
      className={resolvedClass}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
      {...rest}
    >
      {children}
    </BlurLink>
  );
}