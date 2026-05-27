import { useState } from 'react';

function ConsentBanner(props) {
  const [ticked, setTicked] = useState(false);

  return (
    <div className="bg-blue-50 dark:bg-blue-900/30 border-b border-blue-100 dark:border-blue-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-3">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Notice:</strong> No names, emails,
          or personal identifiers are stored. Sessions use a randomly generated ID only.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-blue-800 dark:text-blue-200 flex-1">
            <input
              type="checkbox"
              checked={ticked}
              onChange={e => setTicked(e.target.checked)}
              className="w-4 h-4 rounded border-blue-300 text-blue-600 accent-blue-600 cursor-pointer"
            />
            I have read and understood the above.
          </label>
          <button
            onClick={props.onConfirm}
            disabled={!ticked}
            className="shrink-0 bg-blue-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            I understand, continue
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConsentBanner;
