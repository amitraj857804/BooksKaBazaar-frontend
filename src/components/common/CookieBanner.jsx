import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export const COOKIE_CONSENT_KEY = "bkb_cookie_consent";

/**
 * Returns the saved cookie consent status: "accepted", "rejected", or null.
 */
export const getCookieConsent = () => {
  try {
    return localStorage.getItem(COOKIE_CONSENT_KEY);
  } catch {
    return null;
  }
};

/**
 * Returns true if the user has accepted optional/analytics cookies.
 */
export const hasCookieConsent = () => getCookieConsent() === "accepted";

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getCookieConsent()) {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice) => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
      window.dispatchEvent(
        new CustomEvent("bkb:cookie-consent-changed", { detail: { choice } })
      );
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          role="region"
          aria-label="Cookie consent"
          className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
            <p className="text-[13px] text-gray-600 leading-relaxed">
              We use cookies to keep you signed in, remember your cart and improve your experience.{" "}
              <Link
                to="/privacy"
                className="text-[#E31E2E] hover:underline font-medium whitespace-nowrap"
              >
                Learn more
              </Link>
            </p>

            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => handleChoice("rejected")}
                className="px-6 py-2 rounded-lg border border-gray-200 bg-white text-[#E31E2E] hover:bg-red-50/50 text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleChoice("accepted")}
                className="px-6 py-2 rounded-lg bg-[#E31E2E] hover:bg-red-700 text-white text-[13px] font-semibold transition-colors cursor-pointer shadow-xs"
              >
                Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
