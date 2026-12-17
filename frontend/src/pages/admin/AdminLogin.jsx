import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";

import {
    ShieldCheck,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function AdminLogin() {

    const { admin, login, loading } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async e => {

        e.preventDefault();

        setError("");
        setSubmitting(true);

        try {

            await login(email.trim(), password);

            navigate("/admin/dashboard", {
                replace: true
            });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to log in. Please try again."
            );

        } finally {

            setSubmitting(false);

        }

    };

    if (loading) {
        return <div className="empty-state">Loading...</div>;
    }

    if (admin?.role === "admin") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return (

        <main className="admin-login-page">

            <div className="admin-login-card">

                <div className="admin-login-icon">
                    <ShieldCheck size={38} />
                </div>

                <h1>Admin Login</h1>

                <p className="login-subtitle">
                    Sign in to manage PlaceTrack.
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="filter-field">

                        <label htmlFor="adminEmail">
                            Email Address
                        </label>

                        <div className="login-input">

                            <Mail size={19} />

                            <input
                                id="adminEmail"
                                type="email"
                                value={email}
                                onChange={e =>
                                    setEmail(e.target.value)
                                }
                                placeholder="Enter admin email"
                                autoComplete="username"
                                required
                            />

                        </div>

                    </div>

                    <div className="filter-field">

                        <label htmlFor="adminPassword">
                            Password
                        </label>

                        <div className="login-input">

                            <LockKeyhole size={19} />

                            <input
                                id="adminPassword"
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                value={password}
                                onChange={e =>
                                    setPassword(e.target.value)
                                }
                                placeholder="Enter password"
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >

                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}

                            </button>

                        </div>

                    </div>

                    {error && (
                        <p className="error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="primary-btn login-submit"
                        disabled={submitting}
                    >

                        {submitting
                            ? "Signing in..."
                            : "Sign In"}

                    </button>

                </form>

                <Link to="/" className="back-link">

                    <ArrowLeft size={17} />

                    Back to PlaceTrack

                </Link>

            </div>

        </main>

    );
}

export default AdminLogin;