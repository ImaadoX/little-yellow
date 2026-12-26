export default function LocationPrompt({ onAllow, onDismiss }) {
  return (
    <div role="region" aria-label="Location permission" className="card m-3 p-4">
      <p className="font-bold">Allow Aqua Alert to use your location?</p>
      <p className="text-sm text-gray-700">
        It shows where you are on the map and whether your area has water problems. Your location is not saved.
      </p>
      <button onClick={onAllow} className="btn btn-primary px-4 py-2 mt-2 mr-2">
        Allow location
      </button>
      <button onClick={onDismiss} className="btn px-4 py-2 mt-2">
        Not now
      </button>
    </div>
  );
}