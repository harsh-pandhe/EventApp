import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import React, { createContext, ReactNode, useContext, useState } from "react";

export type UserRole = "admin" | "head" | "volunteer";

export interface AppUser {
    username: string;
    role: UserRole;
    dept: string;
}

interface AuthContextType {
    user: AppUser | null;
    loading: boolean;
    error: string | null;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: false,
    error: null,
    login: async () => false,
    logout: () => { },
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AppUser | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = async (username: string, password: string): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const userDoc = await getDoc(doc(db, "users", username.trim().toLowerCase()));
            if (!userDoc.exists()) {
                setError("User not found");
                return false;
            }
            const data = userDoc.data();
            if (data.password !== password) {
                setError("Incorrect password");
                return false;
            }
            setUser({
                username: username.trim().toLowerCase(),
                role: data.role as UserRole,
                dept: data.dept,
            });
            return true;
        } catch (e: any) {
            setError(e.message || "Login failed");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        setError(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
