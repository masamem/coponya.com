import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** Appears after two screens of scrolling and takes the keyboard focus back up with it. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * 2);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (!shown) return null;
  return (
    <button type="button" className="back-to-top" aria-label="العودة إلى أعلى الصفحة" onClick={() => {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }}>
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  );
}
