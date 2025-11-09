"use client";

import { useState } from "react";

export function CookieBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-full max-w-xl -translate-x-1/2 rounded-md border bg-white p-4 shadow-lg">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-neutral-700">
          Nous utilisons des cookies pour améliorer votre expérience. Ce bandeau est un placeholder
          en attendant la mise en conformité complète.
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setVisible(false)}
            className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            Accepter
          </button>
          <button
            onClick={() => setVisible(false)}
            className="rounded-md border px-4 py-2 text-xs"
          >
            Refuser
          </button>
        </div>
      </div>
    </div>
  );
}
