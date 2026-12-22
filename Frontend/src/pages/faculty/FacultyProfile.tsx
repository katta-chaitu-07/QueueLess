
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
    UserRound,
    Mail,
    Phone,
    CreditCard,
    ShieldCheck,
    Building2,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import FacultySidebar from "../../components/FacultySidebar";
import FacultyHeader from "../../components/FacultyHeader";
import api from "../../services/api";

interface FacultyProfileData {
    collegePin: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
}

function FacultyProfile() {
    const [profile, setProfile] = useState<FacultyProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get<FacultyProfileData>("/users/me");

            setProfile(response.data);
        } catch (err) {
            console.error("Failed to load faculty profile:", err);
            setError("Unable to load your profile information.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchProfile();
    }, [fetchProfile]);

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word.charAt(0))
            .join("")
            .toUpperCase();
    };

    const getRoleName = (role: string) => {
        if (role === "STAFF" || role === "FACULTY") {
            return "Faculty Member";
        }

        return role || "Not available";
    };

    return (
        <div className="flex min-h-screen bg-slate-50">

            <FacultySidebar />

            <main className="flex-1 min-w-0">

                <FacultyHeader />

                <div className="p-6 lg:p-8 max-w-6xl">

                    {/* Heading */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-slate-800">
                            My Profile
                        </h1>

                        <p className="text-sm text-slate-500 mt-1">
                            View your QueueLess faculty account information.
                        </p>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                            <RefreshCw
                                size={28}
                                className="animate-spin mx-auto text-blue-600 mb-3"
                            />

                            <p className="text-sm text-slate-500">
                                Loading profile information...
                            </p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                            <div className="flex items-center gap-2 text-red-700">
                                <AlertCircle size={20} />
                                <p className="text-sm font-medium">
                                    {error}
                                </p>
                            </div>

                            <button
                                onClick={() => void fetchProfile()}
                                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {/* Profile content */}
                    {!loading && profile && (
                        <>
                            {/* Profile banner */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-6">

                                <div className="h-32 bg-gradient-to-r from-blue-950 via-blue-800 to-blue-500" />

                                <div className="px-6 pb-6">

                                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">

                                        <div className="w-24 h-24 rounded-2xl bg-blue-600 border-4 border-white text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                                            {getInitials(profile.fullName || "Faculty")}
                                        </div>

                                        <div className="flex-1 pt-2">
                                            <h2 className="text-xl font-bold text-slate-800">
                                                {profile.fullName}
                                            </h2>

                                            <p className="text-sm text-slate-500 mt-1">
                                                Faculty ID: {profile.collegePin}
                                            </p>
                                        </div>

                                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
                                            <ShieldCheck size={16} />
                                            Active Faculty Account
                                        </span>

                                    </div>

                                </div>

                            </div>

                            {/* Information cards */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                                {/* Personal information */}
                                <section className="bg-white border border-slate-200 rounded-xl p-6">

                                    <h3 className="font-semibold text-slate-800 mb-6">
                                        Personal Information
                                    </h3>

                                    <div className="space-y-6">

                                        <ProfileItem
                                            icon={<UserRound size={19} />}
                                            label="Full Name"
                                            value={profile.fullName}
                                        />

                                        <ProfileItem
                                            icon={<CreditCard size={19} />}
                                            label="Faculty ID / College PIN"
                                            value={profile.collegePin}
                                        />

                                        <ProfileItem
                                            icon={<Mail size={19} />}
                                            label="Email Address"
                                            value={profile.email}
                                        />

                                        <ProfileItem
                                            icon={<Phone size={19} />}
                                            label="Phone Number"
                                            value={profile.phone}
                                        />

                                    </div>

                                </section>

                                {/* Account information */}
                                <section className="bg-white border border-slate-200 rounded-xl p-6">

                                    <h3 className="font-semibold text-slate-800 mb-6">
                                        Account Information
                                    </h3>

                                    <div className="space-y-6">

                                        <ProfileItem
                                            icon={<ShieldCheck size={19} />}
                                            label="Account Role"
                                            value={getRoleName(profile.role)}
                                        />

                                        <ProfileItem
                                            icon={<Building2 size={19} />}
                                            label="Portal"
                                            value="QueueLess Faculty Portal"
                                        />

                                        <ProfileItem
                                            icon={<ShieldCheck size={19} />}
                                            label="Account Status"
                                            value="Authenticated"
                                        />

                                    </div>

                                </section>

                            </div>
                        </>
                    )}

                </div>

            </main>

        </div>
    );
}

interface ProfileItemProps {
    icon: ReactNode;
    label: string;
    value?: string | null;
}

function ProfileItem({ icon, label, value }: ProfileItemProps) {
    return (
        <div className="flex items-start gap-3">

            <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg shrink-0">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500 mb-1">
                    {label}
                </p>

                <p className="text-sm font-semibold text-slate-800 break-words">
                    {value || "Not available"}
                </p>
            </div>

        </div>
    );
}

export default FacultyProfile;
