export default function LocationPrompt({ onAllow, onDismiss }) {
  return (
    <div role="region" aria-label="Location permission" className="bg-yellow-100 border-b border-yellow-400 p-4">
      <p className="font-bold">Allow Little Yellow to use your location?</p>
      <p className="text-sm text-gray-700">
        It shows where you are on the map and whether your area has water problems. Your location is not saved.
      </p>
      <button onClick={onAllow} className="bg-yellow-400 hover:bg-yellow-500 font-bold px-4 py-2 rounded mt-2 mr-2">
        Allow location
      </button>
      <button onClick={onDismiss} className="border border-gray-400 px-4 py-2 rounded mt-2">
        Not now
      </button>
    </div>
  );
}