
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { loginUser } from "../services/authService";

type LoginRole = "STUDENT" | "FACULTY" | "ADMIN";

function Login() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const requestedRole = searchParams.get("role")?.toUpperCase();

    const selectedRole: LoginRole | null =
        requestedRole === "STUDENT" ||
        requestedRole === "FACULTY" ||
        requestedRole === "ADMIN"
            ? requestedRole
            : null;

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const roleDetails = {
        STUDENT: {
            title: "Student Login",
            subtitle: "Access your queues, tickets and appointments.",
            label: "STUDENT PORTAL",
            identifierLabel: "College PIN",
            identifierPlaceholder: "Enter your College PIN",
        },
        FACULTY: {
            title: "Faculty Login",
            subtitle: "Manage your queues and student appointments.",
            label: "FACULTY PORTAL",
            identifierLabel: "Faculty ID",
            identifierPlaceholder: "Enter your Faculty ID",
        },
        ADMIN: {
            title: "Administration Login",
            subtitle: "Manage and monitor the QueueLess system.",
            label: "ADMINISTRATION PORTAL",
            identifierLabel: "Admin ID",
            identifierPlaceholder: "Enter your Admin ID",
        },
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (loading) return;

        setError("");

        if (!selectedRole) {
            setError("Please select your login type first.");
            return;
        }

        if (!identifier.trim() || !password) {
            setError("Please enter your login details.");
            return;
        }

        try {
            setLoading(true);

            const response = await loginUser({
                identifier: identifier.trim(),
                password,
            });

            // Validate backend response.
            if (!response.token || !response.role) {
                throw new Error("Invalid login response from server.");
            }

            const actualRole = response.role.trim().toUpperCase();

            // Normalize backend role.
            const normalizedRole: LoginRole | null =
                actualRole === "STAFF" || actualRole === "FACULTY"
                    ? "FACULTY"
                    : actualRole === "STUDENT"
                        ? "STUDENT"
                        : actualRole === "ADMIN"
                            ? "ADMIN"
                            : null;

            if (!normalizedRole) {
                setError("Invalid account role received from server.");
                return;
            }

            // Verify selected portal and actual account role.
            if (normalizedRole !== selectedRole) {
                setError(
                    `This account does not belong to the ${selectedRole.toLowerCase()} portal.`
                );
                return;
            }

            // Save authentication information.
            localStorage.setItem("token", response.token);
            localStorage.setItem("collegePin", response.collegePin ?? "");
            localStorage.setItem("fullName", response.fullName ?? "");
            localStorage.setItem("role", normalizedRole);

            // Navigate based on authenticated role.
            const dashboardRoutes: Record<LoginRole, string> = {
                STUDENT: "/student/dashboard",
                FACULTY: "/faculty/dashboard",
                ADMIN: "/admin/dashboard",
            };

            navigate(dashboardRoutes[normalizedRole], {
                replace: true,
            });

        } catch (err: unknown) {
            const error = err as {
                message?: string;
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            };

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Invalid login credentials. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    if (!selectedRole) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
                <div className="rounded-2xl bg-white p-8 text-center shadow-lg">
                    <h2 className="text-xl font-bold text-slate-800">
                        Select your login type
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Please select Student, Faculty or Administration first.
                    </p>

                    <Link
                        to="/"
                        className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Back to Welcome Page
                    </Link>
                </div>
            </div>
        );
    }

    const details = roleDetails[selectedRole];

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-slate-700";

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8">

            <div className="w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-300/50 grid grid-cols-1 lg:grid-cols-2">

                {/* Left Section */}
                <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-12 text-white">

                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />

                    <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />

                    <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="relative z-10">

                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500 text-xl font-bold shadow-lg shadow-blue-500/30">
                                Q
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">
                                    QueueLess
                                </h1>

                                <p className="text-xs tracking-widest text-blue-200">
                                    SMART QUEUE MANAGEMENT
                                </p>
                            </div>
                        </div>

                        <div className="mt-32">
                            <span className="rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-xs font-medium tracking-wider text-blue-200">
                                {details.label}
                            </span>

                            <h2 className="mt-8 text-5xl font-bold leading-tight">
                                Welcome<br />
                                back to<br />
                                <span className="text-blue-300">
                                    QueueLess.
                                </span>
                            </h2>

                            <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
                                {details.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 border-t border-white/10 pt-6 text-xs text-slate-400">
                        © 2026 QueueLess. All rights reserved.
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center justify-center p-6 sm:p-10 lg:p-16">

                    <div className="w-full max-w-md">

                        {/* Mobile Logo */}
                        <div className="mb-8 flex items-center gap-3 lg:hidden">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
                                Q
                            </div>

                            <h1 className="text-2xl font-bold text-slate-900">
                                QueueLess
                            </h1>
                        </div>

                        {/* Heading */}
                        <div className="mb-9">
                            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                                {details.label}
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                {details.title}
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                {details.subtitle}
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div
                                role="alert"
                                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {/* Login Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">

                            <div>
                                <label className={labelClass}>
                                    {details.identifierLabel}
                                </label>

                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder={details.identifierPlaceholder}
                                    autoComplete="username"
                                    required
                                    disabled={loading}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        disabled={loading}
                                        className={`${inputClass} pr-16`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        disabled={loading}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Signing in..." : "Sign In"}
                            </button>

                        </form>

                        {/* Registration - Students Only */}
                        {selectedRole === "STUDENT" && (
                            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
                                <p className="text-sm text-slate-500">
                                    Don't have an account?{" "}
                                    <Link
                                        to="/register"
                                        className="font-semibold text-blue-600 hover:text-blue-700"
                                    >
                                        Create account
                                    </Link>
                                </p>
                            </div>
                        )}

                        {/* Back to Role Selection */}
                        <div className="mt-6 text-center">
                            <Link
                                to="/"
                                className="text-sm font-medium text-blue-600 hover:text-blue-700"
                            >
                                ← Back to account selection
                            </Link>
                        </div>

                        <p className="mt-6 text-center text-xs text-slate-400">
                            Secure QueueLess login.
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
