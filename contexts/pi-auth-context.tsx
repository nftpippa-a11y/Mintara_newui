"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";
import { api, setApiAuthToken } from "@/lib/api";
import type {
  Product,
  SDKLiteInstance,
  UserPurchaseBalance,
} from "@/lib/sdklite-types";

interface PiAuthContextType {
  isAuthenticated: boolean;
  authMessage: string;
  hasError: boolean;
  sdk: SDKLiteInstance | null;
  products: Product[] | null;
  restoredPurchases: UserPurchaseBalance[] | null;
  /** Pi wallet / account address when provided by Pi auth */
  walletAddress: string | null;
  piUsername: string | null;
  reinitialize: () => Promise<void>;
}

const PiAuthContext = createContext<PiAuthContextType | undefined>(undefined);

const loadPiSDK = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window.Pi !== "undefined") {
      resolve();
      return;
    }

    const script = document.createElement("script");
    if (!PI_NETWORK_CONFIG.SDK_URL) {
      reject(new Error("SDK URL is not set"));
      return;
    }
    script.src = PI_NETWORK_CONFIG.SDK_URL;
    script.async = true;

    script.onload = () => {
      console.log("Pi SDK script loaded successfully");
      resolve();
    };

    script.onerror = () => {
      console.error("Failed to load Pi SDK script");
      reject(new Error("Failed to load Pi SDK script"));
    };

    document.head.appendChild(script);
  });
};

const loadSDKLite = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window.SDKLite !== "undefined") {
      resolve();
      return;
    }

    const script = document.createElement("script");
    if (!PI_NETWORK_CONFIG.SDK_LITE_URL) {
      reject(new Error("SDKLite URL is not set"));
      return;
    }
    script.src = PI_NETWORK_CONFIG.SDK_LITE_URL;
    script.async = true;

    script.onload = () => {
      console.log("SDKLite script loaded successfully");
      resolve();
    };

    script.onerror = () => {
      console.error("Failed to load SDKLite script");
      reject(new Error("Failed to load SDKLite script"));
    };

    document.head.appendChild(script);
  });
};

export function PiAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMessage, setAuthMessage] = useState("Initializing Pi Network...");
  const [hasError, setHasError] = useState(false);
  const [sdk, setSdk] = useState<SDKLiteInstance | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [restoredPurchases, setRestoredPurchases] = useState<
    UserPurchaseBalance[] | null
  >(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [piUsername, setPiUsername] = useState<string | null>(null);

  const fetchProducts = async (sdkInstance: SDKLiteInstance): Promise<void> => {
    try {
      const { products } = await sdkInstance.state.products();
      setProducts(products);
    } catch (e) {
      console.error("Failed to load products:", e);
      setProducts([]);
    }
  };

  const initialize = async () => {
    setHasError(false);
    setRestoredPurchases(null);
    try {
      setAuthMessage("Loading Pi SDK...");
      await loadPiSDK();
      
      console.log("[PiAuth] Initializing Pi Network with sandbox:", PI_NETWORK_CONFIG.SANDBOX);
      setAuthMessage("Initializing Pi Network...");
      await window.Pi.init({
        version: "2.0",
        sandbox: PI_NETWORK_CONFIG.SANDBOX,
      });

      setAuthMessage("Authenticating with Pi...");
      let authResult;
      try {
        console.log("[PiAuth] Calling Pi.authenticate...");
        authResult = await window.Pi.authenticate(["username", "payments"], (payment) => {
          console.log("[PiAuth] Incomplete payment found:", payment);
        });
        console.log("[PiAuth] Pi authentication successful, user:", authResult.user.username);
        setPiUsername(authResult.user.username ?? null);
        const w =
          (authResult.user as { wallet_address?: string }).wallet_address ??
          (authResult.user as { main_wallet?: string }).main_wallet ??
          null;
        setWalletAddress(w ?? null);
      } catch (authErr) {
        console.warn("[PiAuth] Pi.authenticate failed:", authErr);
        if (PI_NETWORK_CONFIG.SANDBOX) {
          throw new Error(`Pi authentication failed: ${authErr instanceof Error ? authErr.message : String(authErr)}`);
        }
      }

      // Backend Sign-in
      if (authResult) {
        setAuthMessage("Signing in to backend...");
        try {
          const signinResponse = await api.post("/api/users/signin", { authResult });
          const { token } = signinResponse.data;
          setApiAuthToken(`Bearer ${token}`);
          console.log("[PiAuth] Backend sign-in successful");
        } catch (signinErr) {
          console.error("[PiAuth] Backend sign-in failed:", signinErr);
          // Don't throw here, SDKLite might still work for basic features
        }
      }

      setAuthMessage("Loading SDKLite...");
      await loadSDKLite();

      console.log("[PiAuth] Initializing SDKLite...");
      setAuthMessage("Initializing SDKLite...");
      const sdkInstance = await window.SDKLite.init();
      
      console.log("[PiAuth] SDKLite instance created, calling login...");
      setAuthMessage("Logging in...");
      
      let success = false;
      try {
        success = await sdkInstance.login();
        console.log("[PiAuth] SDKLite login returned:", success);
      } catch (loginErr) {
        console.error("[PiAuth] SDKLite login threw error:", loginErr);
        throw new Error(
          loginErr instanceof Error 
            ? `Login failed: ${loginErr.message}` 
            : "Login failed with an unknown error."
        );
      }

      if (!success) {
        console.warn("[PiAuth] SDKLite login returned false, attempting login again after a short delay...");
        await new Promise(resolve => setTimeout(resolve, 1000));
        try {
          success = await sdkInstance.login();
          console.log("[PiAuth] Retry login returned:", success);
        } catch (retryErr) {
          console.warn("[PiAuth] Retry login failed:", retryErr);
        }
      }

      if (!success) {
        console.warn("[PiAuth] SDKLite login still returned false, checking if we can proceed anyway...");
        try {
          await fetchProducts(sdkInstance);
          console.log("[PiAuth] Products fetched successfully despite login() returning false. Proceeding.");
          success = true; 
        } catch (fetchErr) {
          console.error("[PiAuth] Failed to fetch products after login() returned false:", fetchErr);
          throw new Error("Login failed. Please ensure you are using a supported environment.");
        }
      }

      if (success) {
        setSdk(sdkInstance);
        setIsAuthenticated(true);
        if (products === null) {
          await fetchProducts(sdkInstance);
        }

        try {
          const { purchases } = await sdkInstance.state.restore();
          setRestoredPurchases(purchases);
          console.log("[PiAuth] Purchases restored", purchases);
        } catch (e) {
          console.error("[PiAuth] Failed to restore purchases:", e);
          setRestoredPurchases([]);
        }
      }
    } catch (err) {
      console.error("SDKLite initialization failed:", err);
      setHasError(true);
      setAuthMessage(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again.",
      );
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  const value: PiAuthContextType = {
    isAuthenticated,
    authMessage,
    hasError,
    sdk,
    products,
    restoredPurchases,
    walletAddress,
    piUsername,
    reinitialize: initialize,
  };

  return (
    <PiAuthContext.Provider value={value}>{children}</PiAuthContext.Provider>
  );
}

export function usePiAuth() {
  const context = useContext(PiAuthContext);
  if (context === undefined) {
    throw new Error("usePiAuth must be used within a PiAuthProvider");
  }
  return context;
}
