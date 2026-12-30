'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  LuBot,
  LuCalendarClock,
  LuCircleCheck,
  LuCreditCard,
  LuMessageSquare,
  LuSend,
  LuSparkles,
  LuTicket,
  LuUser,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ChatbotPage() {
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am the Evento Booking Support Bot. Ask me about booking status, rescheduling, refunds, or updating your event requirements.',
      suggestions: [
        'Check my booking status',
        'Reschedule a booking',
        'Payment / refund issue',
        'Update my requirements',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [ticketForm, setTicketForm] = useState({
    name: '',
    email: '',
    category: 'booking_issue',
    bookingCode: '',
    subject: '',
    message: '',
  });
  const [ticketStatus, setTicketStatus] = useState({ loading: false, error: '', success: '' });
  const endRef = useRef(null);

  useEffect(() => {
    if (user) {
      setTicketForm((prev) => ({
        ...prev,
        name: prev.name || user.fullName || user.username || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiRequest('/api/bookings')
      .then((res) => setBookings(res.bookings || []))
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (preset) => {
    const text = (preset ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    if (preset === undefined) setInput('');
    setLoading(true);

    try {
      const data = await apiRequest('/api/chatbot/query', {
        method: 'POST',
        body: { message: text },
      });
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: data.reply,
          suggestions: data.suggestions || [],
        },
      ]);
      if (Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Could not reach the backend server right now, but you can manage bookings in Profile or submit your issue using the ticket form beside this chat.',
          suggestions: ['Reschedule a booking', 'Payment / refund issue'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    setTicketStatus({ loading: true, error: '', success: '' });
    try {
      const data = await apiRequest('/api/support/tickets', {
        method: 'POST',
        body: ticketForm,
      });
      setTicketStatus({ loading: false, error: '', success: data.message });
      setTicketForm((prev) => ({ ...prev, bookingCode: '', subject: '', message: '' }));
    } catch (err) {
      setTicketStatus({ loading: false, error: err.message, success: '' });
    }
  };

  const quickTopics = [
    { icon: LuTicket, label: 'Check my booking status' },
    { icon: LuCalendarClock, label: 'Reschedule a booking' },
    { icon: LuCreditCard, label: 'Payment / refund issue' },
    { icon: LuSparkles, label: 'Update my requirements' },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <LuBot className="h-4 w-4" />
            24/7 Booking Assistance
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Evento Booking Support Chatbot
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Instant answers for booking statuses, schedule changes, refund queries, and tracked support tickets.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sidebar: Quick Topics + Ticket Escalation */}
        <div className="space-y-6 lg:col-span-5">
          <Reveal variant="fade-right">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Common Booking Queries
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {quickTopics.map((topic) => {
                  const Icon = topic.icon;
                  return (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => sendMessage(topic.label)}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-500"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-indigo-500" />
                      <span>{topic.label}</span>
                    </button>
                  );
                })}
              </div>

              {bookings.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Your Active Booking Codes
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {bookings.map((b) => (
                      <button
                        key={b._id}
                        type="button"
                        onClick={() => sendMessage(`Status for ${b.bookingCode}`)}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 font-mono text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
                      >
                        {b.bookingCode}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal variant="fade-right" delay={100}>
            <form
              onSubmit={handleTicketSubmit}
              className="space-y-3.5 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Log a Booking Support Ticket
                </h2>
                {isAuthenticated && (
                  <Link
                    href="/profile?tab=bookings"
                    className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    View Tickets →
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm((p) => ({ ...p, email: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm((p) => ({ ...p, category: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="booking_issue">Booking Issue</option>
                  <option value="reschedule">Reschedule</option>
                  <option value="refund">Refund / Payment</option>
                  <option value="requirements">Requirements Change</option>
                </select>
                <input
                  type="text"
                  placeholder="Booking Code (EVT-...)"
                  value={ticketForm.bookingCode}
                  onChange={(e) => setTicketForm((p) => ({ ...p, bookingCode: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <input
                type="text"
                placeholder="Subject"
                value={ticketForm.subject}
                onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <textarea
                rows={3}
                required
                placeholder="Describe your booking issue..."
                value={ticketForm.message}
                onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              {ticketStatus.error && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                  {ticketStatus.error}
                </p>
              )}
              {ticketStatus.success && (
                <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <LuCircleCheck className="h-4 w-4 shrink-0" />
                  <span>{ticketStatus.success}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={ticketStatus.loading}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-xs font-bold text-white shadow transition hover:brightness-110 disabled:opacity-60"
              >
                {ticketStatus.loading ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>
          </Reveal>
        </div>

        {/* Right Panel: Interactive Chat */}
        <div className="lg:col-span-7">
          <Reveal variant="fade-left">
            <div className="flex h-[620px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                    <LuMessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold">Live Booking Assistant</h2>
                    <p className="text-xs text-indigo-100">
                      {isAuthenticated
                        ? `Signed in as ${user?.fullName || user?.username}`
                        : 'Guest mode — log in for live booking lookups'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                {messages.map((msg, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`flex max-w-[82%] items-start gap-2.5 rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                          msg.sender === 'user'
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100'
                        }`}
                      >
                        {msg.sender === 'bot' ? (
                          <LuBot className="mt-1 h-4 w-4 shrink-0 text-indigo-500" />
                        ) : (
                          <LuUser className="mt-1 h-4 w-4 shrink-0 text-indigo-100" />
                        )}
                        <span className="whitespace-pre-line">{msg.text.replace(/\*\*/g, '')}</span>
                      </div>
                    </div>

                    {msg.sender === 'bot' && msg.suggestions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pl-2">
                        {msg.suggestions.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => sendMessage(chip)}
                            className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <LuBot className="h-4 w-4 animate-bounce text-indigo-500" />
                    <span>Thinking...</span>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-3 border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about a booking code, reschedule, refund, or requirements..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Send chat message"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow transition hover:brightness-110 disabled:opacity-50"
                >
                  <LuSend className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
