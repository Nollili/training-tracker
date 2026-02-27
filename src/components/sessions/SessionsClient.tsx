"use client";

import { useState } from "react";
import { CreateSessionModal } from "@/components/sessions/CreateSessionModal";
import styles from "@/components/sessions/sessions.module.css";
import type { CreateSessionPayload } from "@/lib/validation/session";

export type SessionListItem = {
  id: string;
  type: "STA" | "DNF" | "DYNB" | "RUN" | "GYM";
  performanceValue: number;
  date: string;
  notes: string | null;
};

type SessionListState = SessionListItem & {
  isPending?: boolean;
};

type SessionsClientProps = {
  initialSessions: SessionListItem[];
};

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString();
}

export function SessionsClient({ initialSessions }: SessionsClientProps) {
  const [sessions, setSessions] = useState<SessionListState[]>(initialSessions);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  async function handleCreate(payload: CreateSessionPayload) {
    setRequestError(null);
    setIsSubmitting(true);

    const optimisticId = `temp-${Date.now()}`;
    const optimisticEntry: SessionListState = {
      id: optimisticId,
      date: payload.date,
      type: payload.type,
      performanceValue: payload.performanceValue,
      notes: payload.notes ?? null,
      isPending: true
    };

    setSessions((prev) => [optimisticEntry, ...prev]);

    try {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = (await response.json().catch(() => null)) as
        | { session?: SessionListItem; error?: string }
        | null;

      if (!response.ok || !data?.session) {
        throw new Error(data?.error ?? "Failed to create session.");
      }

      setSessions((prev) => prev.map((item) => (item.id === optimisticId ? data.session! : item)));
      setIsModalOpen(false);
    } catch (error) {
      setSessions((prev) => prev.filter((item) => item.id !== optimisticId));
      setRequestError(error instanceof Error ? error.message : "Failed to create session.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.wrapper}>
      <div className={styles.toolbar}>
        <h1>Sessions</h1>
        <button className={styles.button} type="button" onClick={() => setIsModalOpen(true)}>
          Create Session
        </button>
      </div>

      {requestError ? <p className={styles.error}>{requestError}</p> : null}

      {sessions.length === 0 ? (
        <p className={styles.empty}>No sessions yet. Add your first training session.</p>
      ) : (
        <ul className={styles.list}>
          {sessions.map((session) => (
            <li
              key={session.id}
              className={`${styles.item} ${session.isPending ? styles.itemPending : ""}`.trim()}
            >
              <div className={styles.row}>
                <strong>{session.type}</strong>
                <span>{session.performanceValue}</span>
              </div>
              <p className={styles.meta}>{formatDate(session.date)}</p>
              {session.notes ? <p className={styles.meta}>{session.notes}</p> : null}
            </li>
          ))}
        </ul>
      )}

      <CreateSessionModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        onCancel={() => {
          if (!isSubmitting) {
            setIsModalOpen(false);
          }
        }}
        onSubmit={handleCreate}
      />
    </section>
  );
}
