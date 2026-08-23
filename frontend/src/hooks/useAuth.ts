import { useEffect, useState, useCallback, useRef } from "react";
import { useAccount, useSignMessage, useConnectorClient } from "wagmi";
import { api } from "../lib/api";

interface Household {
  id: string;
  name: string;
  walletAddress: string;
}

// Module-level map so that concurrent calls for the same address (e.g. from
// React 19 StrictMode double-invocation) share one in-flight login promise
// instead of racing two separate getNonce → sign → verify sequences, which
// would cause the second verify to fail because the first already rotated
// the nonce.
const loginInFlight = new Map<string, Promise<void>>();

export function useAuth() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  // useConnectorClient resolves only when the connector is fully initialised
  // (i.e. getChainId and other methods are ready). We use its status as a
  // readiness gate before attempting to sign.
  const { status: connectorStatus } = useConnectorClient();
  const [household, setHousehold] = useState<Household | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attemptedRef = useRef(false);

  const login = useCallback(async () => {
    if (!address) return;

    // If there's already a login in flight for this address, wait for it
    // instead of starting a duplicate — this is what keeps StrictMode safe.
    const existing = loginInFlight.get(address);
    if (existing) return existing;

    setLoading(true);
    setError(null);

    const promise = (async () => {
      try {
        const { message } = await api.getNonce(address);
        const signature = await signMessageAsync({ message });
        const result = await api.verifySignature(address, signature);
        api.saveToken(result.token);
        setHousehold(result.household);
      } catch (err) {
        console.error("Login failed:", err);
        setError(err instanceof Error ? err.message : "Login failed");
        api.clearToken();
        attemptedRef.current = false; // allow retry on next connect
      } finally {
        loginInFlight.delete(address);
        setLoading(false);
      }
    })();

    loginInFlight.set(address, promise);
    return promise;
  }, [address, signMessageAsync]);

  useEffect(() => {
    // Wait until the connector client is fully ready ("success") before
    // attempting to sign — avoids "getChainId is not a function" from wagmi
    // when the connector has connected but its internal client isn't hydrated yet.
    if (
      isConnected &&
      address &&
      connectorStatus === "success" &&
      !household &&
      !attemptedRef.current
    ) {
      attemptedRef.current = true;
      login();
    }
    if (!isConnected) {
      attemptedRef.current = false;
      setHousehold(null);
      api.clearToken();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, connectorStatus]);

  return { household, loading, error, login, isAuthenticated: !!household };
}