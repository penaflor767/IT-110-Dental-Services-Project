<dl class="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Reference</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->booking_reference }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Patient</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->patient_name }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Email</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->email }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Phone</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->phone }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Services</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->services->pluck('name')->join(', ') }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Date</dt><dd class="text-right font-medium text-slate-800">{{ $appointment->appointment_date->format('D, M j, Y') }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Time</dt><dd class="text-right font-medium text-slate-800">{{ \Carbon\Carbon::parse($appointment->start_time)->format('g:i A') }} – {{ \Carbon\Carbon::parse($appointment->end_time)->format('g:i A') }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Price</dt><dd class="text-right font-medium text-slate-800">₱{{ number_format((float) $appointment->services->sum('pivot.service_price_at_booking'), 2) }}</dd></div>
    <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Status</dt><dd><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700">{{ str_replace('_', ' ', $appointment->status) }}</span></dd></div>
</dl>
