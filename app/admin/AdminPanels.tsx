"use client";

import { FormEvent, useEffect, useState } from "react";

type UserAccount = {
  id: number;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
};

type SystemSettings = {
  bookingsEnabled: boolean;
  supportEmail: string;
  supportPhone: string;
};

type Notice = {
  id: number;
  title: string;
  body: string;
  audience: string;
  status: string;
  createdAt: string;
  createdBy: { id: number; name: string };
};

type AuditEntry = {
  id: number;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
  actor: { id: number; name: string; email: string };
};

type Report = {
  users: number;
  vehicles: number;
  availableVehicles: number;
  supportTickets: number;
  bookings: number;
  recentBookings: number;
  recentBookingValue: number;
  bookingsByStatus: { status: string; count: number }[];
  ticketsByStatus: { status: string; count: number }[];
  periodDays: number;
};

const USER_ROLE_ORDER = [
  "ADMIN",
  "CUSTOMER_SUPPORT",
  "OPERATIONS",
  "DRIVER",
  "CUSTOMER",
];

const USER_ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrators",
  CUSTOMER_SUPPORT: "Customer Support",
  OPERATIONS: "Operations",
  DRIVER: "Drivers",
  CUSTOMER: "Customers",
};

function ErrorMessage({ children }: { children: string }) {
  return (
    <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {children}
    </p>
  );
}

function SuccessMessage({ children }: { children: string }) {
  return (
    <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
      {children}
    </p>
  );
}

function PanelHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-black">{title}</h2>
      <p className="mt-1 text-sm text-[#64716c]">{description}</p>
    </div>
  );
}

function statusClass(status: string) {
  if (status === "ACTIVE" || status === "PUBLISHED" || status === "Resolved" || status === "Confirmed") {
    return "bg-green-100 text-green-800";
  }
  if (status === "PENDING" || status === "Pending" || status === "DRAFT" || status === "In Progress") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-gray-100 text-gray-700";
}

export function OverviewPanel() {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReport() {
      try {
        const response = await fetch("/api/admin/reports");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load analytics.");
        setReport(data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load analytics.");
      }
    }
    loadReport();
  }, []);

  return (
    <>
      <PanelHeading
        title="Reports and analytics"
        description="System-wide counts and booking value. Booking value is not a payment or revenue report."
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!report ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">
          {error ? "Analytics are unavailable." : "Loading analytics..."}
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["User accounts", report.users],
              ["Bookings", report.bookings],
              ["Vehicles", `${report.availableVehicles} / ${report.vehicles} available`],
              ["Support tickets", report.supportTickets],
            ].map(([label, value]) => (
              <article key={String(label)} className="rounded-2xl border border-[#e7e1d6] bg-white p-5">
                <p className="text-sm text-[#64716c]">{label}</p>
                <p className="mt-2 text-2xl font-black">{value}</p>
              </article>
            ))}
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#e7e1d6] bg-white p-6">
              <h3 className="font-black">Last {report.periodDays} days</h3>
              <p className="mt-4 text-sm text-[#64716c]">Bookings created</p>
              <p className="mt-1 text-2xl font-black">{report.recentBookings}</p>
              <p className="mt-4 text-sm text-[#64716c]">Booking value</p>
              <p className="mt-1 text-xl font-black">
                LKR {report.recentBookingValue.toLocaleString()}
              </p>
            </article>
            <article className="rounded-2xl border border-[#e7e1d6] bg-white p-6">
              <h3 className="font-black">Bookings by status</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {report.bookingsByStatus.length === 0 ? (
                  <p className="text-sm text-[#64716c]">No bookings recorded.</p>
                ) : report.bookingsByStatus.map((item) => (
                  <span key={item.status} className={`rounded-full px-3 py-1 text-sm font-bold ${statusClass(item.status)}`}>
                    {item.status}: {item.count}
                  </span>
                ))}
              </div>
              <h3 className="mt-6 font-black">Support tickets by status</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {report.ticketsByStatus.length === 0 ? (
                  <p className="text-sm text-[#64716c]">No support tickets recorded.</p>
                ) : report.ticketsByStatus.map((item) => (
                  <span key={item.status} className={`rounded-full px-3 py-1 text-sm font-bold ${statusClass(item.status)}`}>
                    {item.status}: {item.count}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </>
      )}
    </>
  );
}

export function UsersPanel() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch("/api/admin/users");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load user accounts.");
        setUsers(data.users);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load user accounts.");
      } finally {
        setIsLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function updateUser(userId: number, patch: { role?: string; accountStatus?: string }) {
    setUpdating(userId);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...patch }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update user.");
      setUsers((current) => current.map((user) => user.id === userId ? data.user : user));
      setMessage(`Updated ${data.user.name}'s account.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update user.");
    } finally {
      setUpdating(null);
    }
  }

  const groupedUsers = Array.from(new Set(users.map((user) => user.role)))
    .sort((a, b) => {
      const aOrder = USER_ROLE_ORDER.indexOf(a);
      const bOrder = USER_ROLE_ORDER.indexOf(b);
      if (aOrder === -1 && bOrder === -1) return a.localeCompare(b);
      if (aOrder === -1) return 1;
      if (bOrder === -1) return -1;
      return aOrder - bOrder;
    })
    .map((role) => ({
      role,
      users: users.filter((user) => user.role === role),
    }));

  return (
    <>
      <PanelHeading
        title="User accounts"
        description="Manage account roles and access. Approve or reject pending driver registrations here; administrator accounts are protected."
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {message && <SuccessMessage>{message}</SuccessMessage>}
      {isLoading ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">Loading accounts...</p>
      ) : users.length === 0 ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">No accounts found.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e7e1d6] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#f8f6f0] text-xs uppercase tracking-wider text-[#64716c]">
              <tr>
                <th className="px-5 py-4">Account</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Manage</th>
              </tr>
            </thead>
            {groupedUsers.map((group) => (
              <tbody key={group.role} className="divide-y divide-[#eeeae2]">
                <tr className="bg-[#f8f6f0]">
                  <th
                    scope="rowgroup"
                    colSpan={4}
                    className="px-5 py-3 text-left text-xs font-black uppercase tracking-wider text-[#71370e]"
                  >
                    {USER_ROLE_LABELS[group.role] ?? group.role}
                    <span className="ml-2 font-semibold normal-case tracking-normal text-[#64716c]">
                      ({group.users.length})
                    </span>
                  </th>
                </tr>
                {group.users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4">
                      <p className="font-bold">{user.name}</p>
                      <p className="mt-1 text-[#64716c]">{user.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(user.role)}`}>{user.role}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(user.accountStatus)}`}>
                        {user.accountStatus === "PENDING" ? "PENDING APPROVAL" : user.accountStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {user.role === "ADMIN" ? (
                        <span className="text-xs text-[#87918b]">Protected</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <select
                            aria-label={`Role for ${user.name}`}
                            value={user.role}
                            disabled={updating === user.id}
                            onChange={(event) => updateUser(user.id, { role: event.target.value })}
                            className="rounded-lg border border-[#d8ddd5] bg-white px-2 py-2 text-xs"
                          >
                            <option value="CUSTOMER">Customer</option>
                            <option value="CUSTOMER_SUPPORT">Customer support</option>
                            <option value="OPERATIONS">Operations</option>
                            <option value="DRIVER">Driver</option>
                          </select>
                          <select
                            aria-label={`Account status for ${user.name}`}
                            value={user.accountStatus === "PENDING" ? "PENDING" : user.accountStatus}
                            disabled={updating === user.id}
                            onChange={(event) => updateUser(user.id, { accountStatus: event.target.value })}
                            className="rounded-lg border border-[#d8ddd5] bg-white px-2 py-2 text-xs"
                          >
                            {user.accountStatus === "PENDING" && <option value="PENDING" disabled>Pending approval</option>}
                            {user.accountStatus === "REJECTED" && <option value="REJECTED" disabled>Rejected</option>}
                            <option value="ACTIVE">{user.accountStatus === "PENDING" ? "Approve" : "Active"}</option>
                            {user.accountStatus === "PENDING" ? (
                              <option value="REJECTED">Reject registration</option>
                            ) : (
                              <option value="INACTIVE">Inactive</option>
                            )}
                          </select>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </>
  );
}

type PendingOperationsManager = {
  id: number;
  name: string;
  email: string;
  accountStatus: string;
};

export function OperationsApprovalsPanel() {
  const [accounts, setAccounts] = useState<PendingOperationsManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPendingAccounts() {
      try {
        const response = await fetch("/api/admin/operations-managers");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load registrations.");
        }
        setAccounts(data.accounts);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load registrations."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadPendingAccounts();
  }, []);

  async function reviewAccount(userId: number, decision: "approve" | "reject") {
    setUpdating(userId);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/operations-managers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, decision }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to review this registration.");
      }

      setAccounts((current) => current.filter((account) => account.id !== userId));
      setMessage(data.message);
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "Unable to review this registration."
      );
    } finally {
      setUpdating(null);
    }
  }

  return (
    <>
      <PanelHeading
        title="Operations Manager approvals"
        description="Review registrations. Approved accounts can sign in; rejected accounts remain unable to access the Operations portal."
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {message && <SuccessMessage>{message}</SuccessMessage>}
      {isLoading ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">
          Loading registrations...
        </p>
      ) : accounts.length === 0 ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">
          {error
            ? "Pending registrations are unavailable."
            : "There are no pending Operations Manager registrations."}
        </p>
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => (
            <article
              key={account.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e7e1d6] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-bold">{account.name}</p>
                <p className="mt-1 text-sm text-[#64716c]">{account.email}</p>
                <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  Pending approval
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={updating === account.id}
                  onClick={() => reviewAccount(account.id, "approve")}
                  className="rounded-lg bg-[#172522] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {updating === account.id ? "Updating..." : "Approve"}
                </button>
                <button
                  type="button"
                  disabled={updating === account.id}
                  onClick={() => reviewAccount(account.id, "reject")}
                  className="rounded-lg border border-[#d8ddd5] px-4 py-2 text-sm font-bold text-[#71370e] disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export function SettingsPanel() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load system settings.");
        setSettings(data.settings);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load system settings.");
      }
    }
    loadSettings();
  }, []);

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save settings.");
      setSettings(data.settings);
      setMessage("System settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save settings.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PanelHeading title="System settings" description="Control booking availability and customer support contact details." />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {message && <SuccessMessage>{message}</SuccessMessage>}
      {!settings ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">
          {error ? "Settings are unavailable." : "Loading settings..."}
        </p>
      ) : (
        <form onSubmit={saveSettings} className="max-w-2xl space-y-5 rounded-2xl border border-[#e7e1d6] bg-white p-6">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.bookingsEnabled}
              onChange={(event) => setSettings({ ...settings, bookingsEnabled: event.target.checked })}
              className="mt-1 size-4 accent-[#172522]"
            />
            <span>
              <span className="block font-bold">Accept new bookings</span>
              <span className="mt-1 block text-sm text-[#64716c]">When disabled, customers cannot submit new bookings.</span>
            </span>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Support email</span>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(event) => setSettings({ ...settings, supportEmail: event.target.value })}
              className="mt-2 h-11 w-full rounded-lg border border-[#d8ddd5] px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Support phone</span>
            <input
              type="tel"
              value={settings.supportPhone}
              onChange={(event) => setSettings({ ...settings, supportPhone: event.target.value })}
              className="mt-2 h-11 w-full rounded-lg border border-[#d8ddd5] px-3 text-sm"
            />
          </label>
          <button type="submit" disabled={isSaving} className="rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
            {isSaving ? "Saving..." : "Save settings"}
          </button>
        </form>
      )}
    </>
  );
}

export function NotificationsPanel() {
  const [notifications, setNotifications] = useState<Notice[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("ALL");
  const [status, setStatus] = useState("PUBLISHED");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadNotifications() {
      try {
        const response = await fetch("/api/admin/notifications");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load notifications.");
        setNotifications(data.notifications);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load notifications.");
      } finally {
        setIsLoading(false);
      }
    }

    loadNotifications();
  }, []);

  async function createNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, audience, status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to create notification.");
      setNotifications((current) => [data.notification, ...current]);
      setTitle("");
      setBody("");
      setMessage(status === "PUBLISHED" ? "Announcement published." : "Draft saved.");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create notification.");
    } finally {
      setIsSaving(false);
    }
  }

  async function changeNotificationStatus(notification: Notice, nextStatus: string) {
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: notification.id, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update notification.");
      setNotifications((current) => current.map((item) => item.id === notification.id ? data.notification : item));
      setMessage("Announcement status updated.");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update notification.");
    }
  }

  return (
    <>
      <PanelHeading title="Notifications" description="Publish in-app announcements to all users or a selected role. Email delivery is not configured." />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {message && <SuccessMessage>{message}</SuccessMessage>}
      <form onSubmit={createNotification} className="mb-7 grid gap-4 rounded-2xl border border-[#e7e1d6] bg-white p-6">
        <h3 className="font-black">Create announcement</h3>
        <label className="block">
          <span className="text-sm font-semibold">Title</span>
          <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#d8ddd5] px-3 text-sm" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Message</span>
          <textarea required maxLength={4000} rows={4} value={body} onChange={(event) => setBody(event.target.value)} className="mt-2 w-full rounded-lg border border-[#d8ddd5] p-3 text-sm" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold">Audience</span>
            <select value={audience} onChange={(event) => setAudience(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#d8ddd5] bg-white px-3 text-sm">
              <option value="ALL">All users</option>
              <option value="CUSTOMER">Customers</option>
              <option value="CUSTOMER_SUPPORT">Support officers</option>
              <option value="OPERATIONS">Operations</option>
              <option value="DRIVER">Drivers</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Publish state</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#d8ddd5] bg-white px-3 text-sm">
              <option value="PUBLISHED">Publish now</option>
              <option value="DRAFT">Save as draft</option>
            </select>
          </label>
        </div>
        <button type="submit" disabled={isSaving} className="w-fit rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
          {isSaving ? "Saving..." : status === "PUBLISHED" ? "Publish announcement" : "Save draft"}
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="font-black">Recent announcements</h3>
        {isLoading ? (
          <p className="rounded-2xl border border-[#e7e1d6] bg-white p-6 text-sm text-[#64716c]">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="rounded-2xl border border-[#e7e1d6] bg-white p-6 text-sm text-[#64716c]">No announcements yet.</p>
        ) : notifications.map((notification) => (
          <article key={notification.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-bold">{notification.title}</h4>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass(notification.status)}`}>{notification.status}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[#64716c]">{notification.body}</p>
                <p className="mt-2 text-xs text-[#87918b]">
                  Audience: {notification.audience} · {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>
              <select
                aria-label={`Status for ${notification.title}`}
                value={notification.status}
                onChange={(event) => changeNotificationStatus(notification, event.target.value)}
                className="h-10 shrink-0 rounded-lg border border-[#d8ddd5] bg-white px-2 text-xs"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function AuditPanel() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLogs() {
      try {
        const response = await fetch("/api/admin/audit-logs");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load audit logs.");
        setLogs(data.logs);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load audit logs.");
      } finally {
        setIsLoading(false);
      }
    }
    loadLogs();
  }, []);

  return (
    <>
      <PanelHeading title="Audit logs" description="Recent user, booking, driver, and administrator actions for review." />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {isLoading ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">Loading audit history...</p>
      ) : logs.length === 0 ? (
        <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-sm text-[#64716c]">No administrator actions recorded yet.</p>
      ) : (
        <ol className="space-y-3">
          {logs.map((log) => (
            <li key={log.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row">
                <div>
                  <p className="font-bold">{log.action.replaceAll("_", " ")}</p>
                  <p className="mt-1 text-sm text-[#64716c]">
                    {log.actor.name} ({log.actor.email}) · {log.entityType}
                    {log.entityId ? ` #${log.entityId}` : ""}
                  </p>
                </div>
                <time className="text-xs text-[#87918b]">{new Date(log.createdAt).toLocaleString()}</time>
              </div>
              {log.details && (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-[#f8f6f0] p-3 text-xs text-[#64716c]">
                  {log.details}
                </pre>
              )}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
