
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

function Login() {
    const navigate = useNavigate();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (loading) return;

        setError("");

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

            // Store authentication details
            localStorage.setItem("token", response.token);
            localStorage.setItem("collegePin", response.collegePin);
            localStorage.setItem("fullName", response.fullName);
            localStorage.setItem("role", response.role);

            // Navigate to dashboard
            navigate("/student/dashboard", { replace: true });

        } catch (err: unknown) {
            const error = err as {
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
                "Invalid login credentials. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-slate-700";

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8">

            <div className="w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-300/50 grid grid-cols-1 lg:grid-cols-2">

                {/* Left section */}
                <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-12 text-white">

                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />

                    <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />

                    <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="relative z-10">

                        {/* Logo */}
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

                        {/* Welcome content */}
                        <div className="mt-32">

                            <span className="rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-xs font-medium tracking-wider text-blue-200">
                                STUDENT PORTAL
                            </span>

                            <h2 className="mt-8 text-5xl font-bold leading-tight">
                                Welcome<br />
                                back to<br />
                                <span className="text-blue-300">
                                    QueueLess.
                                </span>
                            </h2>

                            <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
                                Your campus services, appointments and queues
                                are just a few clicks away. Sign in and save your time.
                            </p>

                        </div>

                    </div>

                    {/* Footer */}
                    <div className="relative z-10 border-t border-white/10 pt-6 text-xs text-slate-400">
                        © 2026 QueueLess. All rights reserved.
                    </div>

                </div>

                {/* Right section */}
                <div className="flex items-center justify-center p-6 sm:p-10 lg:p-16">

                    <div className="w-full max-w-md">

                        {/* Mobile logo */}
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
                                Welcome back
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                Sign in to your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Enter your credentials to access your student dashboard.
                            </p>

                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                role="alert"
                                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {/* Login form */}
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Identifier */}
                            <div>

                                <label className={labelClass}>
                                    College PIN / Email / Phone
                                </label>

                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="Enter your PIN, email or phone"
                                    autoComplete="username"
                                    required
                                    disabled={loading}
                                    className={inputClass}
                                />

                            </div>

                            {/* Password */}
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

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Signing in..." : "Sign In"}
                            </button>

                        </form>

                        {/* Register link */}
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

                        {/* Footer */}
                        <p className="mt-6 text-center text-xs text-slate-400">
                            Secure student login powered by QueueLess.
                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;
