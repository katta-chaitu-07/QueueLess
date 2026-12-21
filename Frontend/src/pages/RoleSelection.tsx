
import { useNavigate } from "react-router-dom";
import {
    GraduationCap,
    Users,
    ShieldCheck,
    ArrowRight,
    Clock,
    CalendarCheck,
    Building2,
    CheckCircle2,
} from "lucide-react";

function RoleSelection() {
    const navigate = useNavigate();

    const roles = [
        {
            title: "Student",
            description:
                "Book appointments, join queues and track your turn without waiting in long lines.",
            icon: GraduationCap,
            role: "STUDENT",
            button: "Continue as Student",
            iconStyle: "bg-blue-100 text-blue-700",
            accent: "border-blue-200 hover:border-blue-400",
        },
        {
            title: "Faculty",
            description:
                "Manage department queues, assist students and organize campus services efficiently.",
            icon: Users,
            role: "FACULTY",
            button: "Continue as Faculty",
            iconStyle: "bg-violet-100 text-violet-700",
            accent: "border-violet-200 hover:border-violet-400",
        },
        {
            title: "Administration",
            description:
                "Oversee campus services, manage operations and monitor the queue management system.",
            icon: ShieldCheck,
            role: "ADMIN",
            button: "Continue as Admin",
            iconStyle: "bg-emerald-100 text-emerald-700",
            accent: "border-emerald-200 hover:border-emerald-400",
        },
    ];

    const features = [
        {
            icon: Clock,
            title: "Less Waiting",
            description: "Save time with smart queue tracking.",
        },
        {
            icon: CalendarCheck,
            title: "Easy Appointments",
            description: "Schedule campus visits conveniently.",
        },
        {
            icon: Building2,
            title: "Campus Services",
            description: "Access multiple services in one place.",
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* Navigation Bar */}
            <nav className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
                            <Building2 size={23} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight">
                                QueueLess
                            </h1>
                            <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-500">
                                SMART CAMPUS MANAGEMENT
                            </p>
                        </div>
                    </div>

                    <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
                        <a href="#features" className="transition hover:text-blue-700">
                            Features
                        </a>
                        <a href="#portals" className="transition hover:text-blue-700">
                            Portals
                        </a>
                    </div>

                    <button
                        onClick={() => navigate("/login?role=STUDENT")}
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                    >
                        Sign In
                    </button>

                </div>
            </nav>

            {/* Hero Section */}
            <main>

                <section className="relative overflow-hidden bg-white">

                    <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/70 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-48 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-100/50 blur-3xl" />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">

                        <div>

                            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800">
                                <span className="h-2 w-2 rounded-full bg-blue-600" />
                                SMART QUEUE MANAGEMENT PLATFORM
                            </div>

                            <h2 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                                Your Campus.
                                <br />
                                Your Time.
                                <br />
                                <span className="text-blue-700">
                                    Zero Queues.
                                </span>
                            </h2>

                            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                                Make campus services simpler with QueueLess.
                                Book appointments, track your queue and access
                                university services without unnecessary waiting.
                            </p>

                            <button
                                onClick={() =>
                                    document.getElementById("portals")?.scrollIntoView({
                                        behavior: "smooth",
                                    })
                                }
                                className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-700 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800"
                            >
                                Get Started
                                <ArrowRight size={18} />
                            </button>

                            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={17} className="text-emerald-600" />
                                    Simple to use
                                </span>
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={17} className="text-emerald-600" />
                                    Convenient access
                                </span>
                            </div>

                        </div>

                        {/* Visual Illustration */}
                        <div className="relative mx-auto w-full max-w-lg">

                            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-blue-100 to-indigo-100 opacity-70 blur-xl" />

                            <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-blue-900/10 sm:p-8">

                                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            QueueLess Overview
                                        </p>
                                        <h3 className="mt-1 text-xl font-bold text-slate-900">
                                            Campus Services
                                        </h3>
                                    </div>

                                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                        <Building2 size={24} />
                                    </div>
                                </div>

                                <div className="mt-6 space-y-4">

                                    <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-semibold text-blue-900">
                                                Smart Queue Tracking
                                            </span>
                                            <Clock size={19} className="text-blue-700" />
                                        </div>

                                        <div className="mt-5 flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                                                <Users size={23} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">
                                                    Manage your queue
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Track your position conveniently
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">

                                        <div className="rounded-2xl border border-slate-200 p-4">
                                            <div className="mb-3 inline-flex rounded-lg bg-violet-50 p-2 text-violet-700">
                                                <CalendarCheck size={20} />
                                            </div>
                                            <p className="text-sm font-semibold">
                                                Appointments
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Schedule visits
                                            </p>
                                        </div>

                                        <div className="rounded-2xl border border-slate-200 p-4">
                                            <div className="mb-3 inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-700">
                                                <ShieldCheck size={20} />
                                            </div>
                                            <p className="text-sm font-semibold">
                                                Easy Access
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Campus services
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-white">
                                    <CheckCircle2 size={19} className="text-emerald-400" />
                                    <p className="text-xs font-medium">
                                        A smarter way to manage campus queues.
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>
                </section>

                {/* Login Portals */}
                <section
                    id="portals"
                    className="scroll-mt-10 mx-auto max-w-7xl px-6 py-20 lg:px-10"
                >

                    <div className="mx-auto mb-12 max-w-2xl text-center">

                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-700">
                            Get Started
                        </p>

                        <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                            Choose Your Portal
                        </h2>

                        <p className="mt-4 text-base leading-7 text-slate-500">
                            Select your account type to access the QueueLess
                            platform.
                        </p>

                    </div>

                    <div className="grid gap-6 md:grid-cols-3">

                        {roles.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.role}
                                    className={`group rounded-2xl border bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${item.accent}`}
                                >

                                    <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconStyle}`}>
                                        <Icon size={29} />
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-900">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 min-h-[75px] text-sm leading-7 text-slate-500">
                                        {item.description}
                                    </p>

                                    <button
                                        onClick={() =>
                                            navigate(`/login?role=${item.role}`)
                                        }
                                        className="mt-7 flex w-full items-center justify-between rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition group-hover:bg-blue-700"
                                    >
                                        {item.button}
                                        <ArrowRight
                                            size={18}
                                            className="transition group-hover:translate-x-1"
                                        />
                                    </button>

                                </div>
                            );
                        })}

                    </div>

                </section>

                {/* Features */}
                <section
                    id="features"
                    className="border-y border-slate-200 bg-white py-16"
                >

                    <div className="mx-auto max-w-7xl px-6 lg:px-10">

                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">
                                Everything in One Place
                            </h2>
                            <p className="mt-3 text-sm text-slate-500">
                                Designed to make campus interactions easier.
                            </p>
                        </div>

                        <div className="grid gap-8 md:grid-cols-3">

                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <div
                                        key={feature.title}
                                        className="flex items-start gap-4"
                                    >
                                        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                {feature.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                                {feature.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                    </div>

                </section>

            </main>

            {/* Footer */}
            <footer className="bg-slate-950 text-white">

                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left lg:px-10">

                    <div>
                        <h2 className="text-lg font-bold">
                            QueueLess
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Smart Queue Management System
                        </p>
                    </div>

                    <p className="text-xs text-slate-500">
                        © 2026 QueueLess. All rights reserved.
                    </p>

                </div>

            </footer>

        </div>
    );
}

export default RoleSelection;
