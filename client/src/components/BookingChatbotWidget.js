'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  LuBadgeHelp,
  LuBot,
  LuCircleCheck,
  LuMaximize2,
  LuMessageSquare,
  LuSend,
  LuSparkles,
  LuTicket,
  LuUser,
  LuX,
} from 'react-icons/lu';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function getOfflineReply(message, user) {
  const msg = message.toLowerCase();
  if (msg.includes('status') || msg.includes('booking')) {
    return user
      ? `Hi ${user.fullName || user.username}! Open Profile → My Bookings to inspect live booking codes and statuses, or raise a support ticket below with your EVT- code.`
      : 'Please log in to view your live booking statuses, or enter your EVT- code in a Support Ticket below.';
  }
  if (msg.includes('reschedule') || msg.includes('date')) {
    return 'You can request a date change from Profile → My Bookings using "Request Reschedule". Requests made 48h+ before the event have zero fee.';
  }
  if (msg.includes('cancel') || msg.includes('refund') || msg.includes('payment')) {
    return 'Full refunds are available up to 72 hours prior to the event. For billing or duplicate charge issues, click "Report Issue" below to create a priority ticket.';
  }
  if (msg.includes('requirement') || msg.includes('profile')) {
    return 'You can update event preferences, budget, guest count, and catering requirements in Profile → Event Requirements.';
  }
  return 'I can help with booking statuses, reschedules, refunds, or updating your event requirements. Pick a quick topic or submit a booking ticket!';
}

export default function BookingChatbotWidget() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();

  const [open, setOpen] = useState(false);
  const [ticketMode, setTicketMode] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am your Evento Booking Assistant. Need help with a booking status, reschedule, refund, or requirements update?',
      suggestions: ['Check my booking status', 'Reschedule a booking', 'Payment / refund issue'],
    },
  ]);

  // Ticket form state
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
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, ticketMode]);

  useEffect(() => {
    const handleExternalOpen = (event) => {
      const detail = event.detail || {};
      setOpen(true);
      if (detail.openTicket) {
        setTicketMode(true);
      } else {
        setTicketMode(false);
      }
      if (detail.bookingCode) {
        setTicketForm((prev) => ({ ...prev, bookingCode: detail.bookingCode }));
      }
      if (detail.prefillMessage) {
        sendQuery(detail.prefillMessage);
      }
    };

    window.addEventListener('evento:open-chatbot', handleExternalOpen);
    return () => window.removeEventListener('evento:open-chatbot', handleExternalOpen);
  });

  if (pathname === '/chatbot') {
    return null;
  }

  async function sendQuery(rawText) {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    if (text.toLowerCase().includes('raise support ticket') || text.toLowerCase().includes('report issue')) {
      setTicketMode(true);
      return;
    }

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    if (rawText === undefined) setInput('');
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
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: getOfflineReply(text, user),
          suggestions: ['Reschedule a booking', 'Payment / refund issue', 'Raise Support Ticket'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleTicketSubmit(e) {
    e.preventDefault();
    setTicketStatus({ loading: true, error: '', success: '' });
    try {
      const data = await apiRequest('/api/support/tickets', {
        method: 'POST',
        body: ticketForm,
      });
      setTicketStatus({
        loading: false,
        error: '',
        success: data.message || `Ticket ${data.ticket?.ticketCode || ''} created!`,
      });
      setTicketForm((prev) => ({ ...prev, bookingCode: '', subject: '', message: '' }));
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `Support ticket ${data.ticket?.ticketCode || ''} has been logged! Our booking desk will follow up via email.`,
          suggestions: ['Check my booking status'],
        },
      ]);
    } catch (err) {
      setTicketStatus({
        loading: false,
        error: err.message || 'Could not submit ticket right now.',
        success: '',
      });
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="animate-fade-in-up flex h-[510px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <LuBot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Booking Support Bot</h3>
                <p className="text-[11px] text-indigo-100">
                  {isAuthenticated ? `Helping ${user?.fullName || user?.username}` : '24/7 Booking & Query Help'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/chatbot"
                title="Open full assistant"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/20"
              >
                <LuMaximize2 className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close booking assistant"
                className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/20"
              >
                <LuX className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setTicketMode(false)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                !ticketMode
                  ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LuMessageSquare className="h-3.5 w-3.5" />
              <span>Chat Assistant</span>
            </button>
            <button
              type="button"
              onClick={() => setTicketMode(true)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                ticketMode
                  ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LuTicket className="h-3.5 w-3.5" />
              <span>Report Issue</span>
            </button>
          </div>

          {ticketMode ? (
            <form onSubmit={handleTicketSubmit} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Have a booking glitch, refund question, or custom request? Log a ticket and we&apos;ll track it.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm((p) => ({ ...p, email: e.target.value }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm((p) => ({ ...p, category: e.target.value }))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="booking_issue">Booking Issue</option>
                  <option value="reschedule">Reschedule</option>
                  <option value="refund">Payment / Refund</option>
                  <option value="requirements">Requirements</option>
                </select>
                <input
                  type="text"
                  placeholder="Booking Code (EVT-...)"
                  value={ticketForm.bookingCode}
                  onChange={(e) => setTicketForm((p) => ({ ...p, bookingCode: e.target.value }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <input
                type="text"
                placeholder="Subject (e.g., Need to change guest count)"
                value={ticketForm.subject}
                onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />

              <textarea
                rows={3}
                required
                placeholder="Describe your booking issue or query..."
                value={ticketForm.message}
                onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-60"
              >
                <LuSend className="h-3.5 w-3.5" />
                <span>{ticketStatus.loading ? 'Submitting...' : 'Submit Booking Ticket'}</span>
              </button>
            </form>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
                {messages.map((msg, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`flex max-w-[85%] items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                          msg.sender === 'user'
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {msg.sender === 'bot' ? (
                          <LuSparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-400" />
                        ) : (
                          <LuUser className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-100" />
                        )}
                        <span className="whitespace-pre-line">{msg.text.replace(/\*\*/g, '')}</span>
                      </div>
                    </div>

                    {msg.sender === 'bot' && msg.suggestions?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-1">
                        {msg.suggestions.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => sendQuery(chip)}
                            className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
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
                    <span>Checking booking details...</span>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuery();
                }}
                className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about bookings, refunds..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Send message"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  <LuSend className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle Evento Booking Support Chatbot"
        className="group relative flex items-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all duration-300 hover:scale-105"
      >
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-indigo-500/50" />
        <span className="relative flex items-center gap-2">
          {open ? <LuX className="h-5 w-5" /> : <LuBadgeHelp className="h-5 w-5" />}
          <span className="hidden sm:inline">{open ? 'Close Help' : 'Booking Help'}</span>
        </span>
      </button>
    </div>
  );
}
