"use client";

import { Search, Shield, LayoutDashboard, TrendingUp, PiggyBank, Users, Settings, Mail, Phone } from "lucide-react";
import React from "react";

interface SettingsTab {
  key: string;
  label: string;
  icon: typeof Search | typeof Shield | typeof LayoutDashboard;
}

const tabs: SettingsTab[] = [
  { key: "profile", label: "Profile", icon: LayoutDashboard },
  { key: "security", label: "Security", icon: Shield },
  { key: "notifications", label: "Notifications", icon: Mail },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState("profile");

  return (
    <main className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row h-screen bg-gray-50">
        {/* Sidebar Navigation */}
        <nav className="lg:w-64 bg-[#181f2e] border-y border-white/10 flex-shrink-0 flex flex-col">
          <div className="flex-shrink-0 py-6 px-6">
            <h2 className="text-xl font-bold text-white">PaySplit Settings</h2>
          </div>
          <div className="flex-1 flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`
                  flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? "bg-[#2d3a50] text-white"
                      : "text-zinc-400 hover:bg-[#253045] hover:text-white"
                  }
                `}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50 lg:bg-gray-950 p-6 lg:p-8">
          {/* Tab Content */}
          {activeTab === "profile" && <ProfileSection />}
          {activeTab === "security" && <SecuritySection />}
          {activeTab === "notifications" && <NotificationsSection />}
        </div>
      </div>
    </main>
  );
}

function ProfileSection() {
  return (
    <div className="prose prose-invert max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">Name</label>
        <input
          type="text"
          className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
          placeholder="Full name"
        />
      </div>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">Email</label>
        <input
          type="email"
          className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
          placeholder="you@email.com"
          readOnly
        />
      </div>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">Avatar</label>
        <div className="w-24 h-24 rounded-full bg-[#0d1420] border border-white/10 flex items-center justify-center mx-auto">
          <Search className="h-6 w-6 text-zinc-400" />
        </div>
        <p className="text-zinc-400 text-sm mt-2">Upload placeholder</p>
      </div>

      <button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold py-2 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:scale-[1.02] transition-transform">
        Save Changes
      </button>
    </div>
  );
}

function SecuritySection() {
  return (
    <div className="prose prose-invert max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Security</h1>

      {/* Change Password Form */}
      <div className="mb-6">
        <h2 className="text-zinc-300 mb-4">Change Password</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <input
              type="password"
              className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
              placeholder="Current password"
            />
          </div>
          <div>
            <input
              type="password"
              className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
              placeholder="New password"
            />
          </div>
        </div>
        <button className="mt-4 w-full bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold py-2 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:scale-[1.02] transition-transform">
          Update Password
        </button>
      </div>

      {/* 2FA Setup */}
      <div className="mb-6">
        <h2 className="text-zinc-300 mb-4">Two-Factor Authentication</h2>
        <p className="text-zinc-400 mb-6">
          Add an extra layer of security to your account.
        </p>

        <div className="bg-[#0d1420] rounded-lg p-6">
          <div className="h-16 w-16 rounded-lg bg-[#181f2e] flex items-center justify-center mb-4">
            <Shield className="h-6 w-6 text-emerald-400" />
          </div>
          <p className="text-zinc-300 mb-4">2FA is currently disabled</p>
          <button className="text-emerald-400 text-sm hover:underline">
            Set up 2FA
          </button>
          <div className="mt-4">
            <p className="text-zinc-300 text-sm">
              Scan the QR code below to link your authenticator app:
            </p>
            <div className="w-48 h-48 rounded-lg bg-[#0d1420] flex items-center justify-center">
              <div className="w-20 h-20 rounded-xl bg-emerald-500/20"></div>
              <p className="text-zinc-500 text-sm">QR Code Placeholder</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Sessions */}
      <div>
        <h2 className="text-zinc-300 mb-4">Active Sessions</h2>
        <p className="text-zinc-400 text-sm mb-4">
          You have 2 active sessions on other devices.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-zinc-300">
                <th className="py-3">Device</th>
                <th className="py-3">Location</th>
                <th className="py-3">Last Activity</th>
                <th className="py-3"></th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/10">
                <td className="py-4">iPhone 15</td>
                <td className="py-4">London, UK</td>
                <td className="py-4">2 hours ago</td>
                <td className="py-4">
                  <button className="text-emerald-400 text-sm hover:underline">Terminate</button>
                </td>
              </tr>
              <tr className="border-b border-white/10">
                <td className="py-4">MacBook Pro</td>
                <td className="py-4">New York, US</td>
                <td className="py-4">Today</td>
                <td className="py-4">
                  <button className="text-emerald-400 text-sm hover:underline">Terminate</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NotificationsSection() {
  return (
    <div className="prose prose-invert max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">
          <input
            type="checkbox"
            className="w-5 h-5 rounded bg-[#0d1420] border border-white/10 cursor-pointer accent-emerald-500 checkbox"
          />
          Email notifications
        </label>
      </div>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">
          <input
            type="checkbox"
            className="w-5 h-5 rounded bg-[#0d1420] border border-white/10 cursor-pointer accent-emerald-500 checkbox"
          />
          SMS notifications
        </label>
      </div>

      <p className="text-zinc-400 text-sm mb-8">
        Manage your communication preferences to stay updated on your
        salary splits and account activity.
      </p>
    </div>
  );
}