"use client";
import { createContext, useContext, useEffect, useState } from "react";
const SessionReadyContext = createContext(false);
export function useSessionReady() { return useContext(SessionReadyContext); }
export function SessionGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/session", { signal: controller.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error();
        setState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });
    return () => controller.abort();
  }, []);
  return (
    <>
      {state === "loading" && <div className="gate">Opening your workspace…</div>}
      {state === "error" && (
        <div className="gate">
          <h1>Workspace unavailable</h1>
          <p>We could not connect to the workspace. Please try again in a moment.</p>
          <button className="primary" onClick={() => location.reload()}>
            Try again
          </button>
        </div>
      )}
      <SessionReadyContext.Provider value={state === "ready"}>
        <div hidden={state !== "ready"} inert={state !== "ready"}>{children}</div>
      </SessionReadyContext.Provider>
    </>
  );
}
