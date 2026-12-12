import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, Clock3 } from "lucide-react";

const API = "http://localhost:5000/api";

export default function StudentAttendance() {
  const [pin, setPin] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  async function loadAttendance() {
    try {
      const response = await fetch(`${API}/student/attendance`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load attendance.");
      }

      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadAttendance();
  }, []);

  async function markAttendance(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!/^\d{4,6}$/.test(pin.trim())) {
      setError("Please enter a valid 4 to 6 digit PIN.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API}/student/attendance/mark-by-pin`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: pin.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to mark attendance.");
        return;
      }

      setMessage(data.message || "Attendance marked successfully!");
      setPin("");
      await loadAttendance();
    } catch (err) {
      setError("Backend connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <ClipboardCheck size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Student Attendance
              </h1>
              <p className="text-sm text-slate-500">
                Enter the PIN provided by your teacher
              </p>
            </div>
          </div>

          <form onSubmit={markAttendance} className="space-y-4">
            <label className="block font-medium text-slate-700">
              Attendance PIN
            </label>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) =>
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter your teacher's PIN"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Marking Attendance..." : "Mark Attendance"}
            </button>
          </form>

          {message && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800"
            >
              <CheckCircle2 className="mt-0.5 shrink-0" size={22} />
              <div>
                <p className="font-semibold">{message}</p>
                <p className="mt-1 text-sm">
                  Your attendance request was completed successfully.
                </p>
              </div>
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
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <Clock3 className="text-indigo-600" size={25} />
            <h2 className="text-xl font-bold text-slate-900">
              Attendance History
            </h2>
          </div>

          {fetching ? (
            <p className="text-slate-500">Loading attendance...</p>
          ) : attendance.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-5 text-slate-500">
              No attendance records found. Enter your teacher's PIN to mark
              attendance.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-sm text-slate-500">
                    <th className="px-3 py-3">Subject</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {attendance.map((item, index) => (
                    <tr
                      key={`${item.subject}-${item.date}-${index}`}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.subject}
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {formatDate(item.date)}
                      </td>

                      <td className="px-3 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                          <CheckCircle2 size={15} />
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}    