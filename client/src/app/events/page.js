'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  LuArrowRight,
  LuCalendarDays,
  LuCircleAlert,
  LuCircleCheck,
  LuClock,
  LuMapPin,
  LuSearch,
  LuSparkles,
  LuTag,
  LuTicket,
  LuUsers,
  LuX,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { EVENT_CATEGORIES, EVENTS } from '@/data/events';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';

export default function EventsPage() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [bookingTarget, setBookingTarget] = useState(null);
  const [guests, setGuests] = useState(2);
  const [ticketTier, setTicketTier] = useState('Standard');
  const [notes, setNotes] = useState('');
  const [bookingState, setBookingState] = useState({ loading: false, error: '', confirmed: null });

  const filteredEvents = EVENTS.filter((event) => {
    const matchesCategory = activeCategory === 'All' || event.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      event.title.toLowerCase().includes(q) ||
      event.description.toLowerCase().includes(q) ||
      event.location.toLowerCase().includes(q) ||
      event.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const openBookModal = (event) => {
    setBookingTarget(event);
    setGuests(2);
    setTicketTier('Standard');
    setNotes('');
    setBookingState({ loading: false, error: '', confirmed: null });
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingTarget) return;
    setBookingState({ loading: true, error: '', confirmed: null });

    try {
      const data = await apiRequest('/api/bookings', {
        method: 'POST',
        body: {
          eventId: bookingTarget.id,
          eventTitle: bookingTarget.title,
          eventDate: bookingTarget.date,
          eventLocation: bookingTarget.location,
          guests,
          ticketTier,
          notes,
        },
      });
      setBookingState({ loading: false, error: '', confirmed: data.booking });
    } catch (err) {
      setBookingState({
        loading: false,
        error: err.message || 'Could not complete booking.',
        confirmed: null,
      });
    }
  };

  return (
    <main className="pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 py-16 text-white">
        <div className="animate-float-slow pointer-events-none absolute -top-12 right-12 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6">
          <div className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-sm">
            <LuSparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Curated 2026 Lineup</span>
          </div>
          <h1 className="animate-fade-in-up mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Upcoming Events
          </h1>
          <p className="animate-fade-in-up mx-auto mt-3 max-w-2xl text-base text-indigo-100 sm:text-lg">
            Discover tech summits, live concerts, startup pitches, and bespoke celebrations—reserve your spot instantly.
          </p>
        </div>
      </section>

      {/* Search + Category Filters */}
      <section className="mx-auto -mt-7 max-w-5xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <LuSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by event name, venue, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800"
                >
                  <LuX className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    activeCategory === category
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-indigo-500'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event, idx) => (
              <Reveal key={event.id} delay={(idx % 3) * 100}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40">
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-indigo-700 backdrop-blur-sm dark:bg-slate-950/85 dark:text-indigo-300">
                      <LuTag className="h-3 w-3" />
                      {event.category}
                    </span>
                    <span className="absolute right-3.5 bottom-3.5 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      {event.price}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {event.title}
                      </h2>

                      <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <p className="flex items-center gap-2">
                          <LuCalendarDays className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span>{event.date}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <LuClock className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span>{event.time}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <LuMapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span className="truncate">{event.location}</span>
                        </p>
                      </div>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {event.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <Link
                        href={`/events/${event.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500"
                      >
                        <span>Details</span>
                        <LuArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openBookModal(event)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                      >
                        <LuTicket className="h-3.5 w-3.5" />
                        <span>Book Now</span>
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">
              No events match your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Booking Modal */}
      {bookingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="animate-fade-in-up w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Book Event Pass
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{bookingTarget.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                aria-label="Close booking dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <LuX className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {!isAuthenticated ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <LuUsers className="h-6 w-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Log in to save your booking
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Sign in to generate a tracked <code className="font-mono text-indigo-600 dark:text-indigo-400">EVT-</code> booking code and manage passes in your Profile.
                  </p>
                  <div className="flex gap-3 pt-2">
                    <Link
                      href="/login"
                      className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/signup"
                      className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              ) : bookingState.confirmed ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                    <LuCircleCheck className="h-7 w-7" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                    Booking Confirmed!
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Your booking code is{' '}
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {bookingState.confirmed.bookingCode}
                    </span>
                    .
                  </p>
                  <div className="flex gap-3 pt-2">
                    <Link
                      href="/profile?tab=bookings"
                      className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white"
                    >
                      View in Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => setBookingTarget(null)}
                      className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmBooking} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Pass Tier
                      </label>
                      <select
                        value={ticketTier}
                        onChange={(e) => setTicketTier(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        <option value="Standard">Standard</option>
                        <option value="VIP">VIP Lounge</option>
                        <option value="Group">Group Pass</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Guests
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
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Seating or Dietary Notes (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any accessibility, dietary, or seating preferences..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>

                  {bookingState.error && (
                    <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                      <LuCircleAlert className="h-4 w-4 shrink-0" />
                      <span>{bookingState.error}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={bookingState.loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                  >
                    <LuTicket className="h-4 w-4" />
                    <span>{bookingState.loading ? 'Confirming...' : 'Confirm Reservation'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
