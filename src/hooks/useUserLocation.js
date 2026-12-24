import { useState, useEffect, useCallback } from "react";

const ERRORS = {
  1: "Location is blocked. You can allow it in your browser's site settings.",
  2: "Your location could not be determined.",
  3: "Getting your location took too long."
};

export default function useUserLocation() {
  // status: "checking" | "idle" | "loading" | "ready" | "error"
  const [status, setStatus] = useState(() => (navigator.permissions ? "checking" : "idle"));
  const [position, setPosition] = useState(null);
  const [error, setError] = useState("");

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {

      setError("This browser does not support location.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          lat: result.coords.latitude,
          lng: result.coords.longitude,
          accuracy: result.coords.accuracy
        });
        setError("");
        setStatus("ready");
      },

      (problem) => {
        setError(ERRORS[problem.code] || "Your location could not be determined.");
        setStatus("error");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // If permission was already given earlier, load the location without asking again.
  useEffect(() => {
    if (!navigator.permissions) return;

    navigator.permissions
      .query({ name: "geolocation" })
      .then((permission) => {
        if (permission.state === "granted") {

          requestLocation();
        } else if (permission.state === "denied") {
          setError(ERRORS[1]);
          setStatus("error");
        } else {
          setStatus("idle");
        }
      })
      .catch(() => setStatus("idle"));
  }, [requestLocation]);

  return { status, position, error, requestLocation };
}