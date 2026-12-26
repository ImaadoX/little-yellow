export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4" onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-label={message} className="card p-5 w-full max-w-sm">
        <h2 className="text-xl font-bold mb-2">Confirm deletion</h2>
        <p className="mb-4">{message}</p>
        <div className="flex justify-end gap-2">
          <button type="button" autoFocus onClick={onCancel} className="btn px-4 py-2">Cancel</button>
          <button type="button" onClick={onConfirm} className="btn btn-danger px-4 py-2">Confirm Delete</button>
        </div>
      </div>
    </div>
  );
}