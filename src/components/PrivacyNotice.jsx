import { useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

export default function CookieConsent() {
  const [choice, setChoice] = useLocalStorage("cookieChoice", null);
  const [open, setOpen] = useState(false);

  function choose(value) {
    setChoice(value);
    setOpen(false);
  }

  if (choice && !open) {
    return <button onClick={() => setOpen(true)} className="btn card fixed bottom-6 left-4 px-3 py-1 text-sm">Privacy</button>;

  }

  return (
    <div role="dialog" aria-label="Cookie preferences" className="card fixed bottom-0 inset-x-0 z-50 p-4 max-h-[70vh] overflow-y-auto">
      <p className="font-bold">Cookies and storage</p>
      <p className="text-sm">AquaAlert keeps your login and this choice in your browser. These are essential. We currently use no analytics or tracking.</p>
      <details className="text-sm my-2">
        <summary className="underline cursor-pointer">Privacy Policy</summary>
        <p>We store your name, email and a hashed password, plus your reports, votes and attachments, to run the service. Everyone can see reports and attachments, so do not upload personal documents. Your location is used only if you allow it, and is not sent to our server. The map loads images from OpenStreetMap, which receives your IP address. Ask an administrator to correct or delete your data.</p>
      </details>
      <button onClick={() => choose("accepted")} className="btn btn-primary px-4 py-2 mr-2">Accept non-essential</button>
      <button onClick={() => choose("rejected")} className="btn px-4 py-2">Reject non-essential</button>
      {choice && <span className="text-sm ml-3">Current: {choice}</span>}
    </div>
  );
}

