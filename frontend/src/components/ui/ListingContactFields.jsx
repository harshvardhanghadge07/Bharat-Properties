export default function ListingContactFields({ form, setForm, email }) {
  return <fieldset className="rounded-xl border border-[#20293a] bg-[#161d2b]/40 p-4 space-y-3">
    <legend className="text-sm font-bold text-[#f4f7fc] px-1">Lister contact details</legend>
    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8]">WhatsApp number
      <input type="tel" autoComplete="tel" className="input-field mt-1" value={form.whatsappNumber ?? ''} onChange={(event) => setForm((old) => ({ ...old, whatsappNumber: event.target.value }))} placeholder="e.g. +91 98765 43210" maxLength={30} />
    </label>
    <p className="text-xs text-[#94a3b8]">Buyers will message this number directly. Include the country code for numbers outside India. Leave blank to hide WhatsApp contact.</p>
    <p className="text-sm text-[#94a3b8]">Email inquiries go to {email ? <strong className="text-[#f4f7fc]">{email}</strong> : 'the listing owner’s login email'}.</p>
    <p className="text-xs text-[#64748b]">The email recipient is linked automatically to the owner’s account.</p>
  </fieldset>
}
