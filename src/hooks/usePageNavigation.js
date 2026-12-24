import { useState, useEffect } from "react";

export default function usePageNavigation(startPage) {
  const [page, setPage] = useState(() => window.history.state?.page || startPage);

  useEffect(() => {
    if (!window.history.state) {
      window.history.replaceState({ page: startPage }, "");
    }

    function handlePopState(e) {
      setPage(e.state?.page || startPage);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [startPage]);

  function goTo(newPage) {
    window.history.pushState({ page: newPage }, "");
    setPage(newPage);
  }

  function goBack() {
    window.history.back();
  }

  return { page, goTo, goBack };
}