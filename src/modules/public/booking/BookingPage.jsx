// Patient appointment booking form.
// It loads services and available time slots, validates required fields, then creates the reservation.
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createAppointment, getServices, getSlots } from "../../../services/api";
import { peso, prettyTime, todayStr } from "../../../utils/format";
import { ui } from "../../../components/ui";

export default function BookingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState("");
  const [slotsError, setSlotsError] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    service_ids: params.get("service") ? [Number(params.get("service"))] : [],
    appointment_date: "",
    patient_name: "",
    email: "",
    phone: "",
  });

  const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }));
  const selectedServices = services.filter((service) => form.service_ids.includes(service.id));
  const earliestSlot = slots.find((slot) => slot.available);
  const totalDuration = selectedServices.reduce((total, service) => total + Number(service.duration_minutes), 0);
  const totalPrice = selectedServices.reduce((total, service) => total + Number(service.price), 0);

  useEffect(() => {
    getServices({ activeOnly: true })
      .then(setServices)
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    let active = true;
    if (!form.service_ids.length || !form.appointment_date) {
      setSlots([]);
      setSlotsError("");
      setLoadingSlots(false);
      return () => { active = false; };
    }

    setSlots([]);
    setSlotsError("");
    setLoadingSlots(true);
    getSlots(form.appointment_date, form.service_ids)
      .then((availableSlots) => { if (active) setSlots(availableSlots); })
      .catch((err) => { if (active) setSlotsError(err.message); })
      .finally(() => { if (active) setLoadingSlots(false); });
    return () => { active = false; };
  }, [form.service_ids, form.appointment_date]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.service_ids.length) return setError("Please select at least one service.");
    if (!earliestSlot) return setError("No unoccupied time fits all selected services on this date.");
    setSaving(true);
    try {
      const appt = await createAppointment(form);
      navigate(`/booking/success/${appt.booking_reference}`, { state: { email: appt.email } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6">
      <h1 className={ui.h1}>Book an Appointment</h1>

      <div className={`${ui.card} space-y-4`}>
        <h2 className="font-semibold text-slate-800">1. Services & schedule</h2>
        <div>
          <p className={ui.label}>Choose one or more services</p>
          <div className="space-y-2">
            {services.map((s) => (
              <label key={s.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:border-teal-600">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-teal-600"
                  checked={form.service_ids.includes(s.id)}
                  onChange={(e) => setForm((current) => ({
                    ...current,
                    service_ids: e.target.checked
                      ? [...current.service_ids, s.id]
                      : current.service_ids.filter((id) => id !== s.id),
                  }))}
                />
                <span className="flex-1">
                  <span className="block font-medium text-slate-800">{s.name}</span>
                  <span className="text-sm text-slate-500">{peso(s.price)} · {s.duration_minutes} min</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className={ui.label}>Date</label>
          <input required type="date" min={todayStr()} className={ui.input} value={form.appointment_date} onChange={set("appointment_date")} />
        </div>

        {form.service_ids.length > 0 && (
          <p className="text-sm text-slate-600">
            Combined visit: <b>{totalDuration} minutes</b> · Estimated total: <b>{peso(totalPrice)}</b>
          </p>
        )}

        {form.service_ids.length > 0 && form.appointment_date && (
          <div>
            <p className={ui.label}>Appointment time</p>
            {loadingSlots ? (
              <p className="text-sm text-slate-500">Finding the earliest available time…</p>
            ) : slotsError ? (
              <p className={ui.error}>{slotsError}</p>
            ) : earliestSlot ? (
              <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800">
                Earliest available: <b>{prettyTime(earliestSlot.start)} – {prettyTime(earliestSlot.end)}</b>. This time will be assigned automatically.
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                {slots.length
                  ? "No unoccupied time fits all selected services on this date. Try another date or fewer services."
                  : "The clinic is closed, or the selected services do not fit within its hours on this date."}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={`${ui.card} space-y-4`}>
        <h2 className="font-semibold text-slate-800">2. Your details</h2>
        <div>
          <label className={ui.label}>Full name</label>
          <input required className={ui.input} value={form.patient_name} onChange={set("patient_name")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={ui.label}>Email</label>
            <input required type="email" className={ui.input} value={form.email} onChange={set("email")} />
          </div>
          <div>
            <label className={ui.label}>Phone</label>
            <input required type="tel" className={ui.input} value={form.phone} onChange={set("phone")} />
          </div>
        </div>
      </div>

      {error && <p className={ui.error}>{error}</p>}
      <button disabled={saving || loadingSlots || form.service_ids.length === 0 || !earliestSlot} className={ui.btn}>
        {saving ? "Booking…" : "Confirm Booking"}
      </button>
    </form>
  );
}
