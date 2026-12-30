'use client';

import { useEffect, useState } from 'react';
import {
  LuCircleAlert,
  LuCircleCheck,
  LuClock,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSend,
  LuUsers,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ContactPage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.fullName || user.username || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    try {
      const data = await apiRequest('/api/contact', {
        method: 'POST',
        body: formData,
      });
      setStatus({
        loading: false,
        error: '',
        success: `${data.message} (Reference: ${data.ticketCode})`,
      });
      setFormData((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || 'Could not send your message. Please try again.',
        success: '',
      });
    }
  };

  const contacts = [
    { name: 'Kuntal Sarkar', email: 'kuntalsarkar96744@gmail.com', phone: '+91 9674427575' },
    { name: 'Anurag Dutta', email: 'anuragduttao53@gmail.com', phone: '+91 8900661151' },
    { name: 'Mahima Bardhan', email: 'bardhanmahima@gmail.com', phone: '+91 6291621403' },
  ];

  return (
    <main className="pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 py-16 text-center text-white">
        <div className="animate-float-slow pointer-events-none absolute -top-12 left-10 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <span className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-sm">
            <LuMail className="h-3.5 w-3.5 text-amber-300" />
            We&apos;d Love to Hear From You
          </span>
          <h1 className="animate-fade-in-up mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Contact Us
          </h1>
          <p className="animate-fade-in-up mt-3 text-base text-indigo-100 sm:text-lg">
            Reach out for custom event quotes, booking assistance, or venue partnerships.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Contact Form */}
          <Reveal variant="fade-right">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Send a Message
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Every message receives a tracked reference ID from our backend.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Event inquiry, venue partnership, or feedback"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Message
                </label>
                <textarea
                  name="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your event goals, preferred dates, or questions..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {status.error && (
                <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                  <LuCircleAlert className="h-4 w-4 shrink-0" />
                  <span>{status.error}</span>
                </p>
              )}

              {status.success && (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <LuCircleCheck className="h-4 w-4 shrink-0" />
                  <span>{status.success}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={status.loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
              >
                <LuSend className="h-4 w-4" />
                <span>{status.loading ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </Reveal>

          {/* Info + Map */}
          <Reveal variant="fade-left">
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <LuUsers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Our Organizing Team</span>
                </h2>
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {contacts.map((person) => (
                    <div key={person.email} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {person.name}
                      </span>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
                        <a href={`mailto:${person.email}`} className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400">
                          <LuMail className="h-3.5 w-3.5 text-indigo-500" />
                          {person.email}
                        </a>
                        <a href={`tel:${person.phone.replace(/\s+/g, '')}`} className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400">
                          <LuPhone className="h-3.5 w-3.5 text-indigo-500" />
                          {person.phone}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <LuMapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    Evento HQ
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    123 Event Street, Kolkata, West Bengal, India 700001
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <LuClock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    Support Hours
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Mon – Sun: 9:00 AM – 9:00 PM IST (24/7 Chatbot Active)
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-lg dark:border-slate-800">
                <iframe
                  title="Evento HQ Location"
                  className="h-64 w-full"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.160905733886!2d88.36389521495863!3d22.572646885180225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a0277b4b3d7f99d%3A0x3d303e37d09d0a94!2sKolkata%2C%20West%20Bengal!5e0!3m2!1sen!2sin!4v1710000000000"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
