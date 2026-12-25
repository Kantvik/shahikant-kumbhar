"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { AdminValidationReport, MockTestSummaryDTO, PaperCode } from "@/lib/types";

type AdminTestRow = MockTestSummaryDTO & { validation: AdminValidationReport };

interface AdminDashboardClientProps {
  initialAdmin: { email: string; name: string; role: string } | null;
}

export function AdminDashboardClient({ initialAdmin }: AdminDashboardClientProps) {
  const [admin, setAdmin] = useState(initialAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tests, setTests] = useState<AdminTestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [newPaper, setNewPaper] = useState<PaperCode>("DA");
  const [newTitle, setNewTitle] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newYear, setNewYear] = useState(2026);
  const [newDesc, setNewDesc] = useState("");
  const [cloneFrom, setCloneFrom] = useState("");

  async function fetchTests() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/tests");
      if (res.status === 401) {
        setAdmin(null);
        return;
      }
      const data = await res.json();
      setTests(data.tests ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (admin) void fetchTests();
  }, [admin]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      setAdmin(data.admin);
      setPassword("");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAdmin(null);
    setTests([]);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperCode: newPaper,
          title: newTitle,
          code: newCode,
          examYear: Number(newYear),
          description: newDesc,
          durationMinutes: 180,
          cloneFromTestId: cloneFrom || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create paper.");
      setFeedback({ type: "ok", text: `Created draft "${data.test.title}".` });
      setShowCreate(false);
      setNewTitle("");
      setNewCode("");
      setNewDesc("");
      setCloneFrom("");
      void fetchTests();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Create failed.",
      });
    }
  }

  async function togglePublish(t: AdminTestRow) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/tests/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !t.isPublished }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      setFeedback({
        type: "ok",
        text: `${t.code} is now ${!t.isPublished ? "published" : "unpublished"}.`,
      });
      void fetchTests();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Publish action failed.",
      });
    }
  }

  async function handleDelete(t: AdminTestRow) {
    if (!window.confirm(`Delete mock paper "${t.title}" (${t.code})?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/tests/${t.id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback({ type: "ok", text: `Deleted ${t.code}.` });
      void fetchTests();
    } else {
      const d = await res.json();
      setFeedback({ type: "err", text: d.error || "Delete failed." });
    }
  }

  if (!admin) {
    return (
      <div className="mx-auto max-w-md py-10">
        <div className="overflow-hidden rounded-[3px] border border-[#17365D] bg-white shadow-sm">
          <div className="bg-[#17365D] px-5 py-4 text-white">
            <div className="flex items-center gap-2 text-base font-bold">
              <Lock className="h-5 w-5" />
              Administrator Login
            </div>
            <p className="mt-1 text-xs text-[#CFE2F3]">
              Protected panel for managing full-length GATE DA &amp; GATE EC papers. Students do not need an account.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4 p-6">
            {loginError && (
              <div className="rounded-[2px] border border-[#E74C3C] bg-[#FDEDEC] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {loginError}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17365D]">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gatecbt.local"
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#1F4E79] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17365D]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#1F4E79] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-[2px] bg-[#1F4E79] py-2.5 text-sm font-bold uppercase text-white hover:bg-[#17365D] disabled:opacity-60"
            >
              {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D1D5DB] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">
            Admin Panel — Full-Length Paper Management
          </h1>
          <p className="text-sm text-[#666666]">
            Signed in as <strong>{admin.email}</strong> • Exclusively GATE DA &amp; GATE EC (65 Qs / 100 Marks / 180 Min).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#28A745] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#218838]"
          >
            <Plus className="h-4 w-4" />
            New Mock Paper
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-bold text-[#17365D] hover:bg-[#F3F4F6]"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border-[#28A745] bg-[#EAF9EE] text-[#1e7e34]"
              : "border-[#E74C3C] bg-[#FDEDEC] text-[#991B1B]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-[3px] border border-[#1F4E79] bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-sm font-bold uppercase text-[#17365D]">
            Create New Full-Length Mock Examination Draft
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold">Paper</label>
              <select
                value={newPaper}
                onChange={(e) => setNewPaper(e.target.value as PaperCode)}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              >
                <option value="DA">GATE DA</option>
                <option value="EC">GATE EC</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Paper Code (unique)</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="e.g. DA-2026-FL-03"
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Exam Year</label>
              <input
                type="number"
                required
                min={2020}
                max={2035}
                value={newYear}
                onChange={(e) => setNewYear(Number(e.target.value))}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Clone Questions From</label>
              <select
                value={cloneFrom}
                onChange={(e) => setCloneFrom(e.target.value)}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              >
                <option value="">Start blank</option>
                {tests
                  .filter((t) => t.paperCode === newPaper)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.code} ({t.totalQuestions} Qs)
                    </option>
                  ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="GATE DA 2026 — Full-Length Mock Examination 03"
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">Description</label>
              <input
                type="text"
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Complete 3-hour official-pattern mock paper..."
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-[2px] border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white"
            >
              Create Draft
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-[#17365D] text-white">
              <tr>
                <th className="px-4 py-3">Paper / Code</th>
                <th className="px-3 py-3 text-center">Structure</th>
                <th className="px-3 py-3 text-center">Validation</th>
                <th className="px-3 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#666666]">
                    Loading papers...
                  </td>
                </tr>
              ) : (
                tests.map((t) => (
                  <tr key={t.id} className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#17365D]">{t.title}</div>
                      <div className="text-[11px] text-[#666666]">
                        GATE {t.paperCode} • {t.code} • Year {t.examYear} • {t.durationMinutes} min
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center text-xs">
                      <div>
                        <strong>{t.validation.totalQuestions}</strong> Qs /{" "}
                        <strong>{t.validation.totalMarks}</strong> M
                      </div>
                      <div className="text-[11px] text-[#666666]">
                        GA: {t.validation.gaQuestions} ({t.validation.gaMarks}M) • Tech:{" "}
                        {t.validation.techQuestions} ({t.validation.techMarks}M)
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      {t.validation.valid ? (
                        <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#EAF9EE] px-2 py-1 text-[11px] font-bold text-[#28A745]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Valid Full-Length
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 rounded-[2px] bg-[#FDEDEC] px-2 py-1 text-[11px] font-bold text-[#E74C3C]"
                          title={t.validation.errors.join(" ")}
                        >
                          <ShieldAlert className="h-3.5 w-3.5" /> {t.validation.errors.length} Issue(s)
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`rounded-[2px] px-2 py-1 text-[11px] font-bold uppercase ${
                          t.isPublished
                            ? "bg-[#28A745] text-white"
                            : "bg-[#95A5A6] text-white"
                        }`}
                      >
                        {t.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Link
                          href={`/admin/tests/${t.id}`}
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#17365D] hover:bg-[#EAF2F8]"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => void togglePublish(t)}
                          className="rounded-[2px] bg-[#1F4E79] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#17365D]"
                        >
                          {t.isPublished ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(t)}
                          className="rounded-[2px] bg-[#D93025] px-2 py-1.5 text-[11px] font-bold text-white hover:bg-[#b7261d]"
                          title="Delete paper"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
