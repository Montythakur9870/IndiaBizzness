import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Jaise hi route (pathname) change hoga, ye window ko top par bhej dega
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;