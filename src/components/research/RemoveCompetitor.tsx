"use client";

import { useState } from "react";
import { removeCompetitor } from "@/lib/actions/research";
import FormButton from "./FormButton";
import { smallButton } from "./ui";

/**
 * Removing a competitor also removes its prices and alerts, so it takes two
 * steps: "Remove", then a confirmation that says what will go.
 */
export default function RemoveCompetitor({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={smallButton}>
        Remove<span className="sr-only"> {name}</span>
      </button>
    );
  }

  return (
    <form action={removeCompetitor} className="flex w-full flex-col gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-xs leading-relaxed text-muted">
        Remove <span className="font-semibold text-foreground">{name}</span>? Its prices and alerts go too.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setConfirming(false)} className={`${smallButton} flex-1`}>
          Keep
        </button>
        <FormButton
          className={`${smallButton} flex-1 border-danger/40 bg-danger/10 text-danger hover:border-danger/60 hover:text-danger`}
        >
          Remove
        </FormButton>
      </div>
    </form>
  );
}
