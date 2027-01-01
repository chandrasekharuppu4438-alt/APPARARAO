import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BUSINESS_INFO,
  CITY_HUBS,
  PRIMARY_SOLUTIONS,
  buildWhatsAppUrl,
} from '../data/catalog';
import { PROPERTY_OFFERINGS, type Division } from '../data/realEstate';

interface ContactSectionProps {
  division: Division;
}

interface BookingState {
  name: string;
  phone: string;
  state: 'Andhra Pradesh' | 'Telangana';
  city: string;
  service: string;
  slot: string;
  notes: string;
}

export function ContactSection({ division }: ContactSectionProps) {
  const isRE = division === 'realestate';
  const defaultService = isRE
    ? PROPERTY_OFFERINGS[0].title
    : PRIMARY_SOLUTIONS[0].title;

  const [form, setForm] = useState<BookingState>({
    name: '',
    phone: '',
    state: 'Andhra Pradesh',
    city: 'Vijayawada',
    service: defaultService,
    slot: 'Morning (8 AM – 12 PM)',
    notes: '',
  });

  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      service: isRE ? PROPERTY_OFFERINGS[0].title : PRIMARY_SOLUTIONS[0].title,
    }));
    setSubmittedMessage(null);
  }, [isRE]);

  const cityOptions = CITY_HUBS.filter((c) => c.state === form.state);

  const handleStateChange = (nextState: 'Andhra Pradesh' | 'Telangana') => {
    const first = CITY_HUBS.find((c) => c.state === nextState);
    setForm((prev) => ({
      ...prev,
      state: nextState,
      city: first?.name ?? '',
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit mobile number.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const msg = [
      `Hello ${BUSINESS_INFO.brand}, I want to book a free site visit.`,
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Location: ${form.city}, ${form.state}`,
      `Service: ${form.service}`,
      `Preferred Slot: ${form.slot}`,
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedMessage(msg);
  };

  return (
    <section
      id="contact"
      className="py-16 lg:py-24 bg-[#F6F7F8] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Direct Info Column */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                {isRE ? 'Schedule a guided site visit' : 'Book a free doorstep site survey'}
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {isRE
                  ? 'Tour shortlisted open plots, villas, apartments, or commercial buildings across Andhra Pradesh and Telangana in person or via live video call.'
                  : 'Our team brings physical SS 316 cable samples, net swatches, and laser measuring gear to your apartment or villa anywhere in Andhra Pradesh or Telangana.'}
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 text-sm">
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="text-slate-500">Phone & WhatsApp</span>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="font-mono font-medium text-slate-900 hover:text-[#0F5C6E] tabular-nums"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="text-slate-500">Website</span>
                <span className="font-medium text-slate-900">{BUSINESS_INFO.domain}</span>
              </div>
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="text-slate-500">Head Office GPS</span>
                <span className="font-mono text-xs text-slate-900 tabular-nums">
                  {BUSINESS_INFO.officeCoordsText}
                </span>
              </div>
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="text-slate-500">Service States</span>
                <span className="font-medium text-slate-900">
                  {BUSINESS_INFO.serviceStates}
                </span>
              </div>
              <div className="py-4 flex items-center justify-between gap-4">
                <span className="text-slate-500">Working Hours</span>
                <span className="font-medium text-slate-900">{BUSINESS_INFO.hours}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hello Ajarealventures, I would like to inquire about invisible grills and safety nets.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#166534] bg-white border border-emerald-200 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {submittedMessage ? (
              <div className="py-8 space-y-5">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#166534] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-slate-900">
                    Visit details ready to send
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-md">
                    Send this pre-filled request directly to our Vijayawada desk on
                    WhatsApp ({BUSINESS_INFO.phoneDisplay}) to confirm your preferred
                    survey slot.
                  </p>
                </div>

                <pre className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {submittedMessage}
                </pre>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={buildWhatsAppUrl(submittedMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send on WhatsApp Now
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedMessage(null)}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="e.g., Srinivas Rao"
                      className={`w-full h-11 px-3.5 rounded-lg border text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E] ${
                        errors.name ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      Mobile / WhatsApp number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, phone: e.target.value }));
                        if (errors.phone)
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="10-digit mobile number"
                      className={`w-full h-11 px-3.5 rounded-lg border text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E] tabular-nums ${
                        errors.phone ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-state"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      State
                    </label>
                    <select
                      id="contact-state"
                      value={form.state}
                      onChange={(e) =>
                        handleStateChange(
                          e.target.value as 'Andhra Pradesh' | 'Telangana'
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                    >
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Telangana">Telangana</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-city"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      City
                    </label>
                    <select
                      id="contact-city"
                      value={form.city}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, city: e.target.value }))
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                    >
                      {cityOptions.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      Service required
                    </label>
                    <select
                      id="contact-service"
                      value={form.service}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, service: e.target.value }))
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                    >
                      {isRE ? (
                        <>
                          {PROPERTY_OFFERINGS.map((p) => (
                            <option key={p.id} value={p.title}>
                              {p.title}
                            </option>
                          ))}
                          <option value="Legal / Loan / Joint Development Advisory">
                            Legal / Loan / Joint Development Advisory
                          </option>
                        </>
                      ) : (
                        <>
                          {PRIMARY_SOLUTIONS.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                          <option value="Specialty Safety Nets / Bird Spikes">
                            Specialty Safety Nets / Bird Spikes
                          </option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-slot"
                      className="block text-sm font-semibold text-slate-900 mb-1.5"
                    >
                      Preferred visit slot
                    </label>
                    <select
                      id="contact-slot"
                      value={form.slot}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, slot: e.target.value }))
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]"
                    >
                      <option value="Morning (8 AM – 12 PM)">
                        Morning (8 AM – 12 PM)
                      </option>
                      <option value="Afternoon (12 PM – 4 PM)">
                        Afternoon (12 PM – 4 PM)
                      </option>
                      <option value="Evening (4 PM – 8 PM)">
                        Evening (4 PM – 8 PM)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-notes"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    Apartment / balcony notes (optional)
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder={
                      isRE
                        ? 'Preferred area/corridor, budget range, facing preference, or NRI video tour request.'
                        : 'Number of balconies, floor number, gated community name, etc.'
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F5C6E] hover:bg-[#0B4755] rounded-lg transition-colors"
                >
                  {isRE ? 'Prepare Site Visit Request' : 'Prepare Free Site Visit Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
