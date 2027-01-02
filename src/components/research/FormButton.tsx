"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/**
 * Submit button that locks while its form is being sent, so a double tap can't
 * send the same action twice. `name` + `value` tell the action which button
 * was pressed when a form has several.
 */
export default function FormButton({
  children,
  className,
  name,
  value,
  title,
}: {
  children: ReactNode;
  className?: string;
  name?: string;
  value?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} title={title} disabled={pending} className={className}>
      {children}
    </button>
  );
}
