import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type AuthContextValue = {
  // Ticket 1: register flag
  hasAccountCreated: boolean;
  setHasAccountCreated: (v: boolean) => void;

  // Ticket 2: login token
  token: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  setToken: (token: string | null) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "auth_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Ticket 1
  const [hasAccountCreated, setHasAccountCreatedState] = useState(false);

  // Ticket 2
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load token once on app start
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(TOKEN_KEY);
        setTokenState(stored);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const setHasAccountCreated = useCallback((v: boolean) => {
    setHasAccountCreatedState(v);
  }, []);

  const setToken = useCallback(async (newToken: string | null) => {
    setTokenState(newToken);
    if (newToken) await AsyncStorage.setItem(TOKEN_KEY, newToken);
    else await AsyncStorage.removeItem(TOKEN_KEY);
  }, []);

  const logout = useCallback(async () => {
    await setToken(null);
  }, [setToken]);

  const value = useMemo(
    () => ({
      hasAccountCreated,
      setHasAccountCreated,

      token,
      isLoading,
      isLoggedIn: !!token,
      setToken,
      logout,
    }),
    [
      hasAccountCreated,
      token,
      isLoading,
      setHasAccountCreated,
      setToken,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
