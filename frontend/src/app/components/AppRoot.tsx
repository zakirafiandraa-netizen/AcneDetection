import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { getCurrentUser } from "../utils/auth";
import Layout from "./Layout";
import AuthOverlay from "./AuthOverlay";

export default function AppRoot() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check initial authentication state
    const user = getCurrentUser();
    setIsAuthenticated(!!user);
    setIsLoading(false);
  }, []);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  if (isLoading) return null; // Or a simple loading spinner if preferred

  return (
    <>
      {/* 
        The Dashboard (Layout) is ALWAYS rendered underneath, but we only 
        want it fully active and fetching when authenticated to avoid 401s.
        By rendering Layout here, when AuthOverlay slides up, Layout is 
        already sitting right behind it.
      */}
      {isAuthenticated && <Layout />}

      {/* 
        AnimatePresence allows the AuthOverlay to perform its slide-up 
        exit animation when isAuthenticated becomes true.
      */}
      <AnimatePresence>
        {!isAuthenticated && <AuthOverlay onSuccess={handleAuthSuccess} />}
      </AnimatePresence>
    </>
  );
}
