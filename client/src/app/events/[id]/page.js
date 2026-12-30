'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import {
  LuArrowLeft,
  LuCalendarDays,
  LuCircleAlert,
  LuCircleCheck,
  LuClock,
  LuMapPin,
  LuTag,
  LuTicket,
  LuUsers,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { EVENTS } from '@/data/events';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';

export default function EventDetailPage() {
  const params = useParams();
  const eventId = Number(params?.id);
  const event = EVENTS.find((item) => item.id === eventId);

  const { isAuthenticated } = useAuth();
  const [guests, setGuests] = useState(2);
  const [ticketTier, setTicketTier] = useState('Standard');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState({ loading: false, error: '', booking: null });

  if (!event) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Event Not Found
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          The event you are looking for might have moved or been updated.
        </p>
        <Link
          href="/events"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <LuArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
      </main>
    );
  }

  const handleBook = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', booking: null });
    try {
      const data = await apiRequest('/api/bookings', {
        method: 'POST',
        body: {
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location,
          guests,
          ticketTier,
          notes,
        },
      });
      setStatus({ loading: false, error: '', booking: data.booking });
    } catch (err) {
      setStatus({ loading: false, error: err.message || 'Booking failed.', booking: null });
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:gap-3 dark:text-indigo-400"
      >
        <LuArrowLeft className="h-4 w-4" />
        <span>Back to all events</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Left Details */}
        <div className="space-y-8 lg:col-span-2">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="relative h-72 sm:h-96">
                <img src={event.image} alt={event.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold">
                    <LuTag className="h-3 w-3" />
                    {event.category}
                  </span>
                  <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{event.title}</h1>
                </div>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-3 dark:bg-slate-950">
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                    <LuCalendarDays className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                    <LuClock className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                    <LuUsers className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span>{event.seatsLeft} seats left</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <LuMapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <span>{event.location}</span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">About this event</h2>
                  <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                    {event.description}
                  </p>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Highlights</h2>
                  <ul className="mt-3 space-y-2.5">
                    {event.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <LuCircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Booking Box */}
        <div>
          <Reveal delay={120}>
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Starting from
                </span>
                <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {event.price}
                </span>
              </div>

              {!isAuthenticated ? (
                <div className="mt-5 space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Log in to book your pass, save preferences, and receive a tracked{' '}
                    <code className="font-mono text-indigo-600 dark:text-indigo-400">EVT-</code> booking code.
                  </p>
                  <Link
                    href="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow"
                  >
                    <span>Log In to Book</span>
                  </Link>
                </div>
              ) : status.booking ? (
                <div className="mt-5 space-y-4 text-center">
                  <LuCircleCheck className="mx-auto h-10 w-10 text-emerald-500" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Booking Confirmed!
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Reference:{' '}
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {status.booking.bookingCode}
                    </span>
                  </p>
                  <Link
                    href="/profile?tab=bookings"
                    className="block w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Manage in Profile
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleBook} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Pass Tier
                    </label>
                    <select
                      value={ticketTier}
                      onChange={(e) => setTicketTier(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      <option value="Standard">Standard Pass</option>
                      <option value="VIP">VIP Lounge</option>
                      <option value="Group">Group Package</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Number of Guests
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value) || 1)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Special Notes
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Dietary, seating, or accessibility notes..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>

                  {status.error && (
                    <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                      <LuCircleAlert className="h-4 w-4 shrink-0" />
                      <span>{status.error}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status.loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                  >
                    <LuTicket className="h-4 w-4" />
                    <span>{status.loading ? 'Reserving...' : 'Reserve Seats Now'}</span>
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
