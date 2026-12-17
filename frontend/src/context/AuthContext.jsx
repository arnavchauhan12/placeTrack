import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function checkAuth() {

            try {

                const response = await api.get("/auth/me", {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setAdmin(response.data.admin);
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    setAdmin(null);

                    if (
                        error.response?.status !== 401 &&
                        error.response?.status !== 403
                    ) {
                        setAuthError(
                            "Unable to connect to authentication server."
                        );
                    }

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        }

        checkAuth();

        return () => controller.abort();

    }, []);

    const login = async (email, password) => {

        const response = await api.post("/auth/login", {
            email,
            password
        });

        setAdmin(response.data.admin);
        setAuthError("");

        return response.data;

    };

    const logout = async () => {

        await api.post("/auth/logout");

        setAdmin(null);

    };

    return (

        <AuthContext.Provider
            value={{
                admin,
                loading,
                authError,
                login,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>

    );
}

export function useAuth() {

    return useContext(AuthContext);

}