import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Listen for authentication changes
        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session);
                setUser(session?.user ?? null);
                setLoading(false);
            }
        );

        // Get existing session
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) {
                console.error("Session error:", error);
            }

            setSession(data.session ?? null);
            setUser(data.session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);


    const signUp = async (email, password) => {
        return await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: window.location.origin
            }
        });
    };

    const signIn = async (email, password) => {
        return await supabase.auth.signInWithPassword({
            email,
            password
        });
    };

    const signOut = async () => {
        return await supabase.auth.signOut();
    };


    const value = {
        user,
        session,
        loading,
        isAuthenticated: !!user,
        signUp,
        signIn,
        signOut
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
