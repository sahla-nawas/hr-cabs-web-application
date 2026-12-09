"use client";

import { useState } from "react";
import LogoutButton from "@/app/components/LogoutButton";
import {
  AuditPanel,
  NotificationsPanel,
  OperationsApprovalsPanel,
  OverviewPanel,
  SettingsPanel,
  UsersPanel,
} from "./AdminPanels";

const TABS = [
  "Overview",
  "Operations approvals",
  "User accounts",
  "System settings",
  "Notifications",
  "Audit logs",
] as const;

type Tab = (typeof TABS)[number];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  return (
    <main className="min-h-screen bg-[#fffdf6] px-4 py-8 text-[#172522] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-4 border-b border-[#e7e1d6] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Administration
            </p>
            <h1 className="mt-2 text-3xl font-black">Admin Dashboard</h1>
          </div>
          <LogoutButton destination="/admin/login" />
        </header>

        <nav aria-label="Admin sections" className="mt-6 flex gap-2 overflow-x-auto border-b border-[#e7e1d6]">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-current={activeTab === tab ? "page" : undefined}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-bold ${
                activeTab === tab
                  ? "border-[#a35a1a] text-[#71370e]"
                  : "border-transparent text-[#64716c] hover:text-[#172522]"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <section className="pt-7">
          {activeTab === "Overview" && <OverviewPanel />}
          {activeTab === "Operations approvals" && <OperationsApprovalsPanel />}
          {activeTab === "User accounts" && <UsersPanel />}
          {activeTab === "System settings" && <SettingsPanel />}
          {activeTab === "Notifications" && <NotificationsPanel />}
          {activeTab === "Audit logs" && <AuditPanel />}
        </section>
      </div>
    </main>
  );
}
