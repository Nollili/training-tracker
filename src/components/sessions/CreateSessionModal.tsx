"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import styles from "@/components/sessions/sessions.module.css";
import { createSessionSchema, type CreateSessionPayload } from "@/lib/validation/session";

type CreateSessionModalProps = {
  isOpen: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateSessionPayload) => Promise<void>;
};

export function CreateSessionModal({ isOpen, isSubmitting, onCancel, onSubmit }: CreateSessionModalProps) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<"STA" | "DNF" | "DYNB" | "RUN" | "GYM">("RUN");
  const [performanceValue, setPerformanceValue] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onCancel]);

  const canSubmit = useMemo(() => {
    return !isSubmitting && date.length > 0 && type.length > 0 && performanceValue.length > 0;
  }, [date, type, performanceValue, isSubmitting]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = createSessionSchema.safeParse({
      date,
      type,
      performanceValue,
      notes
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please fix the form fields.");
      return;
    }

    await onSubmit(parsed.data);
  }

  return (
    <div className={styles.overlay} onClick={isSubmitting ? undefined : onCancel}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-session-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="create-session-title">Create Session</h2>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label} htmlFor="session-date">
            Date
            <input
              id="session-date"
              className={styles.input}
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>

          <label className={styles.label} htmlFor="session-type">
            Type
            <select
              id="session-type"
              className={styles.select}
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
              required
            >
              <option value="STA">STA</option>
              <option value="DNF">DNF</option>
              <option value="DYNB">DYNB</option>
              <option value="RUN">RUN</option>
              <option value="GYM">GYM</option>
            </select>
          </label>

          <label className={styles.label} htmlFor="performance-value">
            Performance Value
            <input
              id="performance-value"
              className={styles.input}
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={performanceValue}
              onChange={(event) => setPerformanceValue(event.target.value)}
              required
            />
          </label>

          <label className={styles.label} htmlFor="session-notes">
            Notes (optional)
            <textarea
              id="session-notes"
              className={styles.textarea}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={500}
            />
          </label>

          {error ? <p className={styles.error}>{error}</p> : null}

          <div className={styles.actions}>
            <button className={styles.secondary} type="button" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
            <button className={styles.button} type="submit" disabled={!canSubmit}>
              {isSubmitting ? "Creating..." : "Create session"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
