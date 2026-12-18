import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { saveLocalBooking, tryJsonFetch } from '../lib/localStorefront.ts';
import type { BrandItem, RepairBooking, RepairServiceItem, StoreInfo } from '../types.ts';

interface RepairBookingModalProps {
  open: boolean;
  initialIssue?: string;
  brands: BrandItem[];
  services: RepairServiceItem[];
  storeInfo: StoreInfo;
  onClose: () => void;
}

export function RepairBookingModal({
  open,
  initialIssue,
  brands,
  services,
  storeInfo,
  onClose,
}: RepairBookingModalProps) {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [watchBrand, setWatchBrand] = useState('TITAN');
  const [watchModel, setWatchModel] = useState('');
  const [repairIssue, setRepairIssue] = useState('Watch Servicing');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<RepairBooking | null>(null);

  useEffect(() => {
    if (initialIssue) {
      setRepairIssue(initialIssue);
    }
  }, [initialIssue]);

  const handleClose = () => {
    setError(null);
    setConfirmed(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const digits = mobileNumber.replace(/[^\d]/g, '');
    if (fullName.trim().length < 2) {
      setError('Please provide your full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setError('Please provide a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        fullName,
        mobileNumber,
        watchBrand,
        watchModel,
        repairIssue,
        preferredDate,
        additionalDetails,
      };
      const remote = await tryJsonFetch<{ booking?: RepairBooking }>('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const booking = remote?.booking ?? saveLocalBooking(payload);
      setConfirmed(booking);
      setFullName('');
      setMobileNumber('');
      setWatchModel('');
      setAdditionalDetails('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsappBookingLink = (booking: RepairBooking) => {
    const lines = [
      `Hello Tulsi Lifestyle Watch Service Center,`,
      `I have booked a repair visit (Ref: ${booking.referenceCode}).`,
      `Name: ${booking.fullName}`,
      `Mobile: ${booking.mobileNumber}`,
      `Watch: ${booking.watchBrand} ${booking.watchModel}`,
      `Service / Issue: ${booking.repairIssue}`,
      `Preferred Visit Date: ${booking.preferredDate}`,
      booking.additionalDetails ? `Notes: ${booking.additionalDetails}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(lines)}`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-black/15 max-w-2xl w-full p-6 sm:p-10 shadow-2xl my-8"
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-black/10">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9A7B4F]">
                  Civil Lines Repair Bench
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#0A0A0A]">
                  {confirmed ? 'Repair Booking Confirmed' : 'Book a Watch or Smartwatch Repair'}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close repair booking modal"
                className="p-2 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmed ? (
              <div className="pt-8 space-y-6">
                <div className="p-6 bg-[#F8F8F6] border border-black/10 flex items-start gap-4">
                  <CheckCircle2 className="w-6 h-6 text-[#0A0A0A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#6E6E6A]">
                      Reference Number: <strong className="text-[#0A0A0A]">{confirmed.referenceCode}</strong>
                    </p>
                    <p className="mt-2 text-sm text-[#0A0A0A] leading-relaxed">
                      Thank you, <strong>{confirmed.fullName}</strong>. Your repair request for{' '}
                      <strong>
                        {confirmed.watchBrand} {confirmed.watchModel}
                      </strong>{' '}
                      ({confirmed.repairIssue}) on{' '}
                      <span className="font-mono">{confirmed.preferredDate}</span> has been recorded in our workshop queue.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildWhatsappBookingLink(confirmed)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-4 px-6 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2 hover:bg-[#242424] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Booking via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="py-4 px-6 border border-black/15 text-xs font-semibold tracking-[0.14em] uppercase text-[#0A0A0A] hover:bg-[#F5F5F3] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="pt-6 space-y-5">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-900">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Watch Brand *
                    </label>
                    <select
                      value={watchBrand}
                      onChange={(e) => setWatchBrand(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                      <option value="APPLE / SAMSUNG / SMARTWATCH">SMARTWATCH (ANY BRAND)</option>
                      <option value="OTHER BRAND">OTHER BRAND</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Watch Model
                    </label>
                    <input
                      type="text"
                      value={watchModel}
                      onChange={(e) => setWatchModel(e.target.value)}
                      placeholder="e.g. Titan Edge / Casio Edifice"
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Repair Issue / Service *
                    </label>
                    <select
                      value={repairIssue}
                      onChange={(e) => setRepairIssue(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Other Watch Repair">Other Watch Repair</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                      Preferred Visit Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">
                    Additional Details
                  </label>
                  <textarea
                    rows={3}
                    value={additionalDetails}
                    onChange={(e) => setAdditionalDetails(e.target.value)}
                    placeholder="Describe strap width, water resistance concern, smartwatch charging symptom, or glass damage..."
                    className="w-full px-4 py-3 text-sm bg-[#F8F8F6] border border-black/12 text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#6E6E6A]">
                    Saved directly to our service queue with instant WhatsApp confirmation option.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-4 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#242424] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Confirm Repair Booking'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
