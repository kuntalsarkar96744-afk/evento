'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import {
  LuBot,
  LuBuilding2,
  LuCalendarClock,
  LuCalendarDays,
  LuCircleAlert,
  LuCircleCheck,
  LuCircleX,
  LuClipboardList,
  LuEye,
  LuEyeOff,
  LuLock,
  LuLogIn,
  LuLogOut,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSave,
  LuShieldCheck,
  LuSparkles,
  LuTicket,
  LuUserCog,
  LuUsers,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';

const EVENT_TYPE_OPTIONS = [
  'Wedding & Gala',
  'Tech Conference',
  'Music Concert',
  'Startup Summit',
  'Birthday Celebration',
  'Corporate Retreat',
  'Cultural Festival',
];

const GUEST_OPTIONS = ['Under 25', '25 – 100', '100 – 300', '300 – 500', '500+'];
const BUDGET_OPTIONS = [
  'Under ₹25,000',
  '₹25,000 – ₹1,00,000',
  '₹1,00,000 – ₹5,00,000',
  '₹5,00,000+',
];
const VENUE_OPTIONS = ['Indoor Ballroom', 'Open-Air Garden', 'Rooftop Lounge', 'Convention Hall', 'Hybrid / Virtual'];

function ProfileContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab');
  const validTabs = ['details', 'requirements', 'bookings'];

  const { user, loading, isAuthenticated, logout, setUserData } = useAuth();
  const [activeTab, setActiveTab] = useState(validTabs.includes(initialTab) ? initialTab : 'details');

  // Personal details form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    location: '',
    organization: '',
    bio: '',
  });
  const [profileStatus, setProfileStatus] = useState({ saving: false, error: '', success: '' });

  // Password form
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [passStatus, setPassStatus] = useState({ saving: false, error: '', success: '' });

  // Requirements form
  const [reqForm, setReqForm] = useState({
    eventTypes: [],
    guestCount: '',
    budgetRange: '',
    preferredCity: '',
    venuePreference: '',
    preferredDate: '',
    cateringNeeds: '',
    specialNotes: '',
    newsletterOptIn: true,
  });
  const [reqStatus, setReqStatus] = useState({ saving: false, error: '', success: '' });

  // Bookings & Tickets
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  useEffect(() => {
    if (validTabs.includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        organization: user.organization || '',
        bio: user.bio || '',
      });
      const reqs = user.requirements || {};
      setReqForm({
        eventTypes: Array.isArray(reqs.eventTypes) ? reqs.eventTypes : [],
        guestCount: reqs.guestCount || '',
        budgetRange: reqs.budgetRange || '',
        preferredCity: reqs.preferredCity || '',
        venuePreference: reqs.venuePreference || '',
        preferredDate: reqs.preferredDate || '',
        cateringNeeds: reqs.cateringNeeds || '',
        specialNotes: reqs.specialNotes || '',
        newsletterOptIn: reqs.newsletterOptIn !== undefined ? Boolean(reqs.newsletterOptIn) : true,
      });
    }
  }, [user]);

  const loadBookingsAndTickets = useCallback(async () => {
    if (!isAuthenticated) return;
    setBookingsLoading(true);
    try {
      const [bRes, tRes] = await Promise.all([
        apiRequest('/api/bookings'),
        apiRequest('/api/support/tickets'),
      ]);
      setBookings(bRes.bookings || []);
      setTickets(tRes.tickets || []);
    } catch {
      // ignore initial fetch error
    } finally {
      setBookingsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadBookingsAndTickets();
  }, [loadBookingsAndTickets]);

  const openChatbotForBooking = (bookingCode) => {
    window.dispatchEvent(
      new CustomEvent('evento:open-chatbot', {
        detail: {
          bookingCode,
          prefillMessage: bookingCode
            ? `Help me check booking ${bookingCode}`
            : 'I have a booking question',
        },
      })
    );
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-44 rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <Reveal variant="zoom-in">
          <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              <LuLock className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
              Sign in to access your Profile
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Edit your personal details, update your event information requirements, manage bookings, and get personalized booking chatbot support.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-md"
              >
                <LuLogIn className="h-4 w-4" />
                <span>Log In</span>
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                <span>Create Account</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </main>
    );
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileStatus({ saving: true, error: '', success: '' });
    try {
      const data = await apiRequest('/api/profile', {
        method: 'PUT',
        body: profileForm,
      });
      setUserData(data.user);
      setProfileStatus({ saving: false, error: '', success: data.message });
    } catch (err) {
      setProfileStatus({ saving: false, error: err.message, success: '' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword.length < 6) {
      setPassStatus({ saving: false, error: 'New password must be at least 6 characters.', success: '' });
      return;
    }
    if (passForm.newPassword !== passForm.confirmNewPassword) {
      setPassStatus({ saving: false, error: 'New passwords do not match.', success: '' });
      return;
    }

    setPassStatus({ saving: true, error: '', success: '' });
    try {
      const data = await apiRequest('/api/profile/password', {
        method: 'PUT',
        body: passForm,
      });
      setPassForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setPassStatus({ saving: false, error: '', success: data.message });
    } catch (err) {
      setPassStatus({ saving: false, error: err.message, success: '' });
    }
  };

  const toggleEventType = (type) => {
    setReqForm((prev) => {
      const exists = prev.eventTypes.includes(type);
      return {
        ...prev,
        eventTypes: exists ? prev.eventTypes.filter((t) => t !== type) : [...prev.eventTypes, type],
      };
    });
  };

  const handleSaveRequirements = async (e) => {
    e.preventDefault();
    setReqStatus({ saving: true, error: '', success: '' });
    try {
      const data = await apiRequest('/api/profile/requirements', {
        method: 'PUT',
        body: reqForm,
      });
      setUserData(data.user);
      setReqStatus({ saving: false, error: '', success: data.message });
    } catch (err) {
      setReqStatus({ saving: false, error: err.message, success: '' });
    }
  };

  const handleBookingUpdate = async (id, payload) => {
    try {
      const data = await apiRequest(`/api/bookings/${id}`, {
        method: 'PATCH',
        body: payload,
      });
      setBookings((prev) => prev.map((b) => (b._id === id ? data.booking : b)));
      setRescheduleTarget(null);
      setRescheduleDate('');
      setRescheduleNotes('');
    } catch (err) {
      alert(err.message);
    }
  };

  const initials = (user?.fullName || user?.username || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const reqChecks = [
    reqForm.eventTypes.length > 0,
    Boolean(reqForm.guestCount),
    Boolean(reqForm.budgetRange),
    Boolean(reqForm.preferredCity),
    Boolean(reqForm.venuePreference),
    Boolean(reqForm.cateringNeeds),
  ];
  const reqCompletion = Math.round((reqChecks.filter(Boolean).length / reqChecks.length) * 100);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Profile Hero Header */}
      <Reveal>
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600" />
          <div className="px-6 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-2xl font-extrabold text-white shadow-lg dark:border-slate-900">
                  {initials}
                </div>
                <div className="pb-1">
                  <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    {user.fullName || user.username}
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    @{user.username} • {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => openChatbotForBooking('')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300 dark:hover:bg-indigo-900"
                >
                  <LuBot className="h-4 w-4" />
                  <span>Booking Help Bot</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <LuLogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            {/* Quick Summary Metrics */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-950">
                <LuTicket className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tracked Bookings</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {bookings.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-950">
                <LuClipboardList className="h-5 w-5 text-fuchsia-600 dark:text-fuchsia-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Requirements Profile</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {reqCompletion}% Complete
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-950">
                <LuShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Support Tickets</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {tickets.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {[
          { id: 'details', label: 'Edit Personal Details', icon: LuUserCog },
          { id: 'requirements', label: 'Update Event Requirements', icon: LuClipboardList },
          { id: 'bookings', label: 'My Bookings & Tickets', icon: LuTicket },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all sm:flex-initial ${
                active
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Personal Details + Password */}
      {activeTab === 'details' && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Personal Information
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Update your name, contact info, city, and bio. Changes sync immediately.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.username}
                    onChange={(e) => setProfileForm((p) => ({ ...p, username: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <LuMail className="h-3.5 w-3.5 text-indigo-500" />
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <LuPhone className="h-3.5 w-3.5 text-indigo-500" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 96744 27575"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <LuMapPin className="h-3.5 w-3.5 text-indigo-500" />
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Kolkata, India"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <LuBuilding2 className="h-3.5 w-3.5 text-indigo-500" />
                    Organization / Company
                  </label>
                  <input
                    type="text"
                    value={profileForm.organization}
                    onChange={(e) => setProfileForm((p) => ({ ...p, organization: e.target.value }))}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell organizers or our event team a bit about your interests..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {profileStatus.error && (
                <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                  <LuCircleAlert className="h-4 w-4 shrink-0" />
                  <span>{profileStatus.error}</span>
                </p>
              )}
              {profileStatus.success && (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <LuCircleCheck className="h-4 w-4 shrink-0" />
                  <span>{profileStatus.success}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={profileStatus.saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                <LuSave className="h-4 w-4" />
                <span>{profileStatus.saving ? 'Saving...' : 'Save Personal Details'}</span>
              </button>
            </form>
          </Reveal>

          {/* Security Card */}
          <Reveal delay={100}>
            <form
              onSubmit={handleChangePassword}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Security</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Update account password</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {showPass ? <LuEyeOff className="h-4 w-4" /> : <LuEye className="h-4 w-4" />}
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Current Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={passForm.currentPassword}
                  onChange={(e) => setPassForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  New Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm((p) => ({ ...p, newPassword: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm New Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={passForm.confirmNewPassword}
                  onChange={(e) =>
                    setPassForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {passStatus.error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                  {passStatus.error}
                </p>
              )}
              {passStatus.success && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {passStatus.success}
                </p>
              )}

              <button
                type="submit"
                disabled={passStatus.saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <LuLock className="h-4 w-4" />
                <span>{passStatus.saving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          </Reveal>
        </div>
      )}

      {/* Tab 2: Update User Information & Event Requirements Form */}
      {activeTab === 'requirements' && (
        <Reveal className="mt-6">
          <form
            onSubmit={handleSaveRequirements}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg sm:p-9 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center dark:border-slate-800">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  <LuSparkles className="h-3.5 w-3.5" />
                  Event Planning Blueprint
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  Update Your Information & Event Requirements
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Help Evento tailor event recommendations, venue proposals, and catering plans to your exact needs.
                </p>
              </div>
              <div className="w-full sm:w-48">
                <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>Completion</span>
                  <span>{reqCompletion}%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-fuchsia-500 transition-all duration-500"
                    style={{ width: `${reqCompletion}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Event Types Multi-select Chips */}
            <div>
              <label className="mb-2.5 block text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                Preferred Event Types
              </label>
              <div className="flex flex-wrap gap-2.5">
                {EVENT_TYPE_OPTIONS.map((type) => {
                  const selected = reqForm.eventTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleEventType(type)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <LuUsers className="h-3.5 w-3.5 text-indigo-500" />
                  Expected Guest Count
                </label>
                <select
                  value={reqForm.guestCount}
                  onChange={(e) => setReqForm((p) => ({ ...p, guestCount: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Select guest range</option>
                  {GUEST_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Estimated Budget Range
                </label>
                <select
                  value={reqForm.budgetRange}
                  onChange={(e) => setReqForm((p) => ({ ...p, budgetRange: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Select budget</option>
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <LuMapPin className="h-3.5 w-3.5 text-indigo-500" />
                  Preferred City
                </label>
                <input
                  type="text"
                  value={reqForm.preferredCity}
                  onChange={(e) => setReqForm((p) => ({ ...p, preferredCity: e.target.value }))}
                  placeholder="e.g., Kolkata, Mumbai, Delhi"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Venue Style Preference
                </label>
                <select
                  value={reqForm.venuePreference}
                  onChange={(e) => setReqForm((p) => ({ ...p, venuePreference: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Select venue style</option>
                  {VENUE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <LuCalendarDays className="h-3.5 w-3.5 text-indigo-500" />
                  Target Date / Month
                </label>
                <input
                  type="text"
                  value={reqForm.preferredDate}
                  onChange={(e) => setReqForm((p) => ({ ...p, preferredDate: e.target.value }))}
                  placeholder="e.g., November 2026 or Flexible"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Catering & Dining Needs
                </label>
                <input
                  type="text"
                  value={reqForm.cateringNeeds}
                  onChange={(e) => setReqForm((p) => ({ ...p, cateringNeeds: e.target.value }))}
                  placeholder="e.g., Veg + Non-Veg Buffet, Vegan options"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Additional Requirements (Stage AV, Theme Decor, Accessibility, Seating)
              </label>
              <textarea
                rows={4}
                value={reqForm.specialNotes}
                onChange={(e) => setReqForm((p) => ({ ...p, specialNotes: e.target.value }))}
                placeholder="Describe any custom stage setup, wheelchair access, photography, or hospitality needs..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <input
                type="checkbox"
                checked={reqForm.newsletterOptIn}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, newsletterOptIn: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">
                Send me tailored event alerts and early-bird passes matching my requirements.
              </span>
            </label>

            {reqStatus.error && (
              <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
                <LuCircleAlert className="h-4 w-4 shrink-0" />
                <span>{reqStatus.error}</span>
              </p>
            )}
            {reqStatus.success && (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <LuCircleCheck className="h-4 w-4 shrink-0" />
                <span>{reqStatus.success}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user.requirements?.updatedAt
                  ? `Last saved: ${new Date(user.requirements.updatedAt).toLocaleString()}`
                  : 'Not saved yet'}
              </p>
              <button
                type="submit"
                disabled={reqStatus.saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-7 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
              >
                <LuSave className="h-4 w-4" />
                <span>{reqStatus.saving ? 'Saving Requirements...' : 'Save Requirements'}</span>
              </button>
            </div>
          </form>
        </Reveal>
      )}

      {/* Tab 3: Bookings & Support Tickets */}
      {activeTab === 'bookings' && (
        <div className="mt-6 space-y-8">
          <Reveal>
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    My Event Bookings
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Manage passes, request reschedules, or ask the Booking Bot about an issue.
                  </p>
                </div>
                <Link
                  href="/events"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  + Book Another Event
                </Link>
              </div>

              {bookingsLoading ? (
                <p className="py-8 text-center text-sm text-slate-500">Loading bookings...</p>
              ) : bookings.length === 0 ? (
                <div className="py-10 text-center">
                  <LuTicket className="mx-auto h-10 w-10 text-slate-400" />
                  <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No bookings found yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Explore upcoming events and reserve seats to see your booking codes here.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {bookings.map((booking) => (
                    <div
                      key={booking._id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg bg-indigo-100 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {booking.bookingCode}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              booking.status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : booking.status === 'reschedule_requested'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {booking.status.replace('_', ' ')}
                          </span>
                        </div>

                        <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                          {booking.eventTitle}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {booking.eventDate} • {booking.eventLocation}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {booking.ticketTier} Pass • {booking.guests} Guest
                          {booking.guests > 1 ? 's' : ''}
                        </p>
                        {booking.rescheduleDate && (
                          <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                            Requested new date: {booking.rescheduleDate}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                        {booking.status !== 'cancelled' && (
                          <>
                            <button
                              type="button"
                              onClick={() => setRescheduleTarget(booking)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <LuCalendarClock className="h-3.5 w-3.5" />
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleBookingUpdate(booking._id, { status: 'cancelled' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400"
                            >
                              <LuCircleX className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openChatbotForBooking(booking.bookingCode)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
                        >
                          <LuBot className="h-3.5 w-3.5" />
                          Chat Help
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* Submitted Support Tickets */}
          <Reveal delay={100}>
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  My Booking Issue & Support Tickets
                </h2>
                <Link
                  href="/chatbot"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open Booking Chatbot →
                </Link>
              </div>
              {tickets.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No support tickets submitted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t._id}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {t.ticketCode}
                          </span>
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {t.subject}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t.message}</p>
                      </div>
                      <span className="w-fit rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-bold uppercase text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {t.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Request Reschedule ({rescheduleTarget.bookingCode})
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {rescheduleTarget.eventTitle}
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Preferred New Date
                </label>
                <input
                  type="text"
                  required
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  placeholder="e.g., December 10, 2026"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Reason / Note
                </label>
                <textarea
                  rows={3}
                  value={rescheduleNotes}
                  onChange={(e) => setRescheduleNotes(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleBookingUpdate(rescheduleTarget._id, {
                      status: 'reschedule_requested',
                      rescheduleDate,
                      notes: rescheduleNotes || rescheduleTarget.notes,
                    })
                  }
                  className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Submit Request
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="flex-1 rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-slate-500">
          Loading profile...
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
