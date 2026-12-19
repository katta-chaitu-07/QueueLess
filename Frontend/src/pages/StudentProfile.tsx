
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  ShieldCheck,
  Pencil,
  Save,
  X,
  LockKeyhole,
} from "lucide-react";

const StudentProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [profile, setProfile] = useState({
    fullName: localStorage.getItem("fullName") || "",
    collegePin: localStorage.getItem("collegePin") || "",
    email: "",
    phone: "",
    role: localStorage.getItem("role") || "STUDENT",
  });

  const [editedProfile, setEditedProfile] = useState(profile);

  const handleSave = () => {
    setProfile(editedProfile);
    localStorage.setItem("fullName", editedProfile.fullName);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />

      <main className="flex-1 min-w-0 min-h-screen">
        <Header />

        <div className="p-6 lg:p-8 max-w-5xl">
          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              My Profile
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              View and manage your account information.
            </p>
          </div>

          {/* Profile header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-indigo-100 flex items-center justify-center">
                <UserRound size={38} className="text-indigo-600" />
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold text-slate-900">
                  {profile.fullName || "Student Name"}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {profile.collegePin || "College PIN not available"}
                </p>

                <span className="inline-block mt-3 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold">
                  {profile.role}
                </span>
              </div>

              {!isEditing && (
                <button
                  onClick={() => {
                    setEditedProfile(profile);
                    setIsEditing(true);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Personal information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
            <div className="mb-6">
              <h3 className="font-bold text-slate-900">
                Personal Information
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Your registered account details.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full name */}
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Full Name
                </label>

                <div className="flex items-center gap-3 mt-2 border border-slate-200 rounded-xl px-4 py-3">
                  <UserRound size={18} className="text-slate-400" />

                  <input
                    value={
                      isEditing
                        ? editedProfile.fullName
                        : profile.fullName
                    }
                    disabled={!isEditing}
                    onChange={(e) =>
                      setEditedProfile({
                        ...editedProfile,
                        fullName: e.target.value,
                      })
                    }
                    className="w-full outline-none text-sm text-slate-800 disabled:bg-transparent"
                  />
                </div>
              </div>

              {/* College PIN */}
              <div>
                <label className="text-sm font-medium text-slate-600">
                  College PIN
                </label>

                <div className="flex items-center gap-3 mt-2 border border-slate-200 rounded-xl px-4 py-3">
                  <GraduationCap size={18} className="text-slate-400" />

                  <input
                    value={profile.collegePin}
                    disabled
                    className="w-full outline-none text-sm text-slate-500 bg-transparent"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Email Address
                </label>

                <div className="flex items-center gap-3 mt-2 border border-slate-200 rounded-xl px-4 py-3">
                  <Mail size={18} className="text-slate-400" />

                  <input
                    type="email"
                    value={
                      isEditing ? editedProfile.email : profile.email
                    }
                    disabled={!isEditing}
                    onChange={(e) =>
                      setEditedProfile({
                        ...editedProfile,
                        email: e.target.value,
                      })
                    }
                    placeholder="Email not loaded"
                    className="w-full outline-none text-sm text-slate-800 disabled:bg-transparent"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-sm font-medium text-slate-600">
                  Phone Number
                </label>

                <div className="flex items-center gap-3 mt-2 border border-slate-200 rounded-xl px-4 py-3">
                  <Phone size={18} className="text-slate-400" />

                  <input
                    value={
                      isEditing ? editedProfile.phone : profile.phone
                    }
                    disabled={!isEditing}
                    onChange={(e) =>
                      setEditedProfile({
                        ...editedProfile,
                        phone: e.target.value,
                      })
                    }
                    placeholder="Phone number not loaded"
                    className="w-full outline-none text-sm text-slate-800 disabled:bg-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Save / Cancel */}
            {isEditing && (
              <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-slate-100">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Account security */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <ShieldCheck size={21} className="text-indigo-600" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Account Security
                </h3>
                <p className="text-sm text-slate-500">
                  Manage your account security settings.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <div>
                <p className="font-semibold text-slate-800 text-sm">
                  Password
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Keep your account secure with a strong password.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowPasswordForm(!showPasswordForm)
                }
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                <LockKeyhole size={16} />
                Change Password
              </button>
            </div>

            {showPasswordForm && (
              <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
                <input
                  type="password"
                  placeholder="Current password"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <input
                  type="password"
                  placeholder="New password"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <p className="text-xs text-amber-600">
                  Password updates will be connected to the backend later.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentProfile;
