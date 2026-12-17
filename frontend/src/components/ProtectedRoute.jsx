import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {

    const { admin, loading, authError } = useAuth();

    if (loading) {

        return (
            <div className="empty-state">
                Checking authentication...
            </div>
        );

    }

    if (authError && !admin) {

        return (
            <div className="empty-state">
                <p className="error">{authError}</p>

                <button
                    className="primary-btn"
                    onClick={() => window.location.reload()}
                >
                    Retry
                </button>
            </div>
        );

    }

    if (!admin || admin.role !== "admin") {

        return (
            <Navigate
                to="/admin/login"
                replace
            />
        );

    }

    return <Outlet />;

}

export default ProtectedRoute;