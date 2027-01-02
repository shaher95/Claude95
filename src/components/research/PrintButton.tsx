"use client";

import { ICON, Icon, primaryButton } from "./ui";

/** Opens the browser's print dialog, where "Save as PDF" is one of the destinations. */
export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={primaryButton}>
      <Icon path={ICON.printer} />
      Print / Save as PDF
    </button>
  );
}
