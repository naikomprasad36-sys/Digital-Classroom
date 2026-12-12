import { useState } from "react";
import { Copy, RefreshCw, KeyRound } from "lucide-react";

const API = "http://localhost:5000/api";

export default function TeacherAttendance() {
  const [subject, setSubject] = useState("");
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createdPin, setCreatedPin] = useState("");
  const [loading, setLoading] = useState(false);

  function generatePin() {
    const newPin = String(Math.floor(100000 + Math.random() * 900000));
    setPin(newPin);
    setCreatedPin("");
    setMessage("");
    setError("");
  }

  async function createPin(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setCreatedPin("");

    if (!subject.trim()) {
      setError("Please enter the subject name.");
      return;
    }

    if (!/^\d{4,6}$/.test(pin.trim())) {
      setError("PIN must contain 4 to 6 digits.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API}/teacher/attendance/create-pin`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject: subject.trim(),
            pin: pin.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create PIN.");
        return;
      }

      setCreatedPin(data.pin);
      setMessage(data.message || "PIN created successfully!");
    } catch (err) {
      setError("Backend connection failed. Please start your backend.");
    } finally {
      setLoading(false);
    }
  }

  async function copyPin() {
    try {
      await navigator.clipboard.writeText(createdPin);
      setMessage("PIN copied successfully!");
    } catch {
      setError("Please copy the PIN manually.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <KeyRound size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Teacher Attendance
              </h1>
              <p className="text-sm text-slate-500">
                Create a PIN for student attendance
              </p>
            </div>
          </div>

          <form onSubmit={createPin} className="space-y-5">
            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Subject Name
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Mathematics"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-slate-700">
                Attendance PIN
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) =>
                    setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 4–6 digit PIN"
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                  required
                />

                <button
                  type="button"
                  onClick={generatePin}
                  className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 font-medium text-slate-700 hover:bg-slate-200"
                >
                  <RefreshCw size={18} />
                  Generate
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating PIN..." : "Create PIN"}
            </button>
          </form>

          {message && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
            >
              {error}
            </div>
          )}

          {createdPin && (
            <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-5">
              <p className="text-sm font-medium text-indigo-700">
                Share this PIN with your students
              </p>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-3xl font-bold tracking-[0.25em] text-indigo-900">
                  {createdPin}
                </span>

                <button
                  type="button"
                  onClick={copyPin}
                  className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-indigo-700 shadow-sm"
                >
                  <Copy size={16} />
                  Copy PIN
                </button>
              </div>

              <p className="mt-3 text-sm text-slate-600">
                Subject: {subject}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
