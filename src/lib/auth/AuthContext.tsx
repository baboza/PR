"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth, googleProvider, signInWithPopup, signOut as firebaseSignOut } from "@/lib/firebase/client";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  tenantId: string | null;
  role: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  tenantId: null,
  role: null,
  signInWithGoogle: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser);
        if (currentUser) {
          // Hardcode admin mapping for the specific user
          if (currentUser.email === "jirawat.s@msu.ac.th") {
            setTenantId("t-msu-music");
            setRole("System_Admin");
          } else {
            // If other users log in, we could try to read custom claims or assign a default
            const tokenResult = await currentUser.getIdTokenResult();
            setTenantId((tokenResult.claims.tenantId as string) || null);
            setRole((tokenResult.claims.role as string) || "Guest");
          }
        } else {
          setTenantId(null);
          setRole(null);
        }
      } catch (error) {
        console.error("Auth context error:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Google Sign-In Error", error);
      throw error;
    }
  };

  const logout = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, tenantId, role, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
