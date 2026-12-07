export default function ListingContactFields({ form, setForm, email }) {
  return <fieldset className="rounded-xl border border-[#222939] bg-[#181e2b]/40 p-4 space-y-3">
    <legend className="text-sm font-bold text-[#f3f5f8] px-1">Lister contact details</legend>
    <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4]">WhatsApp number
      <input type="tel" autoComplete="tel" className="input-field mt-1" value={form.whatsappNumber ?? ''} onChange={(event) => setForm((old) => ({ ...old, whatsappNumber: event.target.value }))} placeholder="e.g. +91 98765 43210" maxLength={30} />
    </label>
    <p className="text-xs text-[#96a1b4]">Buyers will message this number directly. Include the country code for numbers outside India. Leave blank to hide WhatsApp contact.</p>
    <p className="text-sm text-[#96a1b4]">Email inquiries go to {email ? <strong className="text-[#f3f5f8]">{email}</strong> : 'the listing owner’s login email'}.</p>
    <p className="text-xs text-[#657086]">The email recipient is linked automatically to the owner’s account.</p>
  </fieldset>
}
