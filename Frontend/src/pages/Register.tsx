
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        collegePin: "",
        fullName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!/^\d{10}$/.test(formData.collegePin)) {
            setError("College PIN must contain exactly 10 digits.");
            return;
        }

        if (!formData.fullName.trim()) {
            setError("Please enter your full name.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (
            formData.phoneNumber &&
            !/^[6-9]\d{9}$/.test(formData.phoneNumber)
        ) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const { confirmPassword, ...registrationData } = formData;

            const response = await registerUser(registrationData);

            setSuccess(response.message || "Account created successfully!");

            setTimeout(() => navigate("/login"), 1500);

        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Registration failed. Please try again."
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

                {/* LEFT BRANDING PANEL */}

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

                        <div className="mt-24">
                            <span className="rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-xs font-medium tracking-wider text-blue-200">
                                STUDENT PORTAL
                            </span>

                            <h2 className="mt-8 text-5xl font-bold leading-tight">
                                Your campus.
                                <br />
                                Your time.
                                <br />
                                <span className="text-blue-300">
                                    Your convenience.
                                </span>
                            </h2>

                            <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
                                Skip the waiting. Manage your queues,
                                book appointments and access campus
                                services from one simple platform.
                            </p>
                        </div>

                        <div className="mt-14 space-y-6">

                            {[
                                ["01", "Smart Queue Management", "Join and track queues in real time."],
                                ["02", "Easy Appointments", "Schedule campus visits without hassle."],
                                ["03", "Real-time Updates", "Stay informed about your queue status."],
                            ].map(([number, title, description]) => (
                                <div key={number} className="flex items-start gap-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-bold text-blue-300">
                                        {number}
                                    </span>

                                    <div>
                                        <h3 className="font-semibold text-white">
                                            {title}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-400">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            ))}

                        </div>
                    </div>

                    <div className="relative z-10 mt-12 border-t border-white/10 pt-6 text-xs text-slate-400">
                        © 2026 QueueLess. All rights reserved.
                    </div>
                </div>

                {/* RIGHT REGISTRATION PANEL */}

                <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">

                    <div className="w-full max-w-md">

                        {/* Mobile Branding */}

                        <div className="mb-8 flex items-center gap-3 lg:hidden">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
                                Q
                            </div>

                            <h1 className="text-2xl font-bold text-slate-900">
                                QueueLess
                            </h1>
                        </div>

                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                                Get started
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                Create your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Enter your student details to get started
                                with QueueLess.
                            </p>
                        </div>

                        {/* Messages */}

                        {error && (
                            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* College PIN */}

                            <div>
                                <label className={labelClass}>
                                    College PIN
                                </label>

                                <input
                                    type="text"
                                    name="collegePin"
                                    value={formData.collegePin}
                                    onChange={handleChange}
                                    placeholder="Enter your 10-digit PIN"
                                    maxLength={10}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {/* Full Name */}

                            <div>
                                <label className={labelClass}>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {/* Email and Phone */}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div>
                                    <label className={labelClass}>
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="name@email.com"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Phone Number
                                        <span className="ml-1 font-normal text-slate-400">
                                            (Optional)
                                        </span>
                                    </label>

                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="10-digit number"
                                        maxLength={10}
                                        className={inputClass}
                                    />
                                </div>

                            </div>

                            {/* Password */}

                            <div>
                                <label className={labelClass}>
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a strong password"
                                        minLength={8}
                                        required
                                        className={`${inputClass} pr-16`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>

                                <p className="mt-2 text-xs text-slate-400">
                                    Minimum 8 characters required.
                                </p>
                            </div>

                            {/* Confirm Password */}

                            <div>
                                <label className={labelClass}>
                                    Confirm Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter your password"
                                        required
                                        className={`${inputClass} pr-16`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600"
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {/* Submit */}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Creating Account..." : "Create Account"}
                            </button>

                        </form>

                        {/* Login Link */}

                        <div className="mt-8 border-t border-slate-100 pt-6 text-center">

                            <p className="text-sm text-slate-500">
                                Already have an account?{" "}

                                <Link
                                    to="/login"
                                    className="font-semibold text-blue-600 hover:text-blue-700"
                                >
                                    Sign in
                                </Link>
                            </p>

                        </div>

                        <p className="mt-6 text-center text-xs text-slate-400">
                            Secure student registration powered by QueueLess.
                        </p>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Register;
