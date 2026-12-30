'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  LuArrowRight,
  LuBot,
  LuCalendarDays,
  LuCircleCheck,
  LuCirclePlay,
  LuClipboardList,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';

const WALKTHROUGH_TABS = [
  {
    id: 'discovery',
    label: 'Event Discovery',
    icon: LuCalendarDays,
    title: 'Filter & Reserve Events in Seconds',
    description:
      'Browse curated conferences, concerts, and cultural showcases with real-time seat availability and pass tiers.',
    bullets: [
      'Instant category filters & live keyword search',
      'Standard, VIP Lounge, and Group pass selection',
      'Tracked EVT-XXXXXX booking references',
    ],
    ctaLabel: 'Browse Events',
    ctaHref: '/events',
  },
  {
    id: 'requirements',
    label: 'Requirements Form',
    icon: LuClipboardList,
    title: 'Tailor Your Personal Event Blueprint',
    description:
      'Log in to your Profile to save event types, guest capacity, budget range, venue style, and catering needs.',
    bullets: [
      'Edit profile & contact details anytime',
      'Save custom event planning requirements to MongoDB',
      'Update password & security settings safely',
    ],
    ctaLabel: 'Open Profile',
    ctaHref: '/profile',
  },
  {
    id: 'chatbot',
    label: 'Booking Assistant',
    icon: LuBot,
    title: '24/7 Chatbot for Booking Issues & Queries',
    description:
      'Check booking statuses, request reschedules, understand refund policies, or log support tickets straight from chat.',
    bullets: [
      'Context-aware lookup for logged-in user bookings',
      'Built-in support ticket escalation workflow',
      'Available from any page via the floating assistant',
    ],
    ctaLabel: 'Launch Support Bot',
    ctaHref: '/chatbot',
  },
];

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState('discovery');
  const current = WALKTHROUGH_TABS.find((t) => t.id === activeTab) || WALKTHROUGH_TABS[0];

  return (
    <main className="pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 py-16 text-center text-white">
        <div className="animate-float-slow pointer-events-none absolute -top-12 right-12 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <span className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-sm">
            <LuCirclePlay className="h-3.5 w-3.5 text-amber-300" />
            Product Showcase
          </span>
          <h1 className="animate-fade-in-up mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Evento Interactive Demo
          </h1>
          <p className="animate-fade-in-up mt-3 text-base text-indigo-100 sm:text-lg">
            See how Evento brings together cinematic event production and seamless digital management.
          </p>
        </div>
      </section>

      {/* Video Showcase */}
      <section className="mx-auto -mt-8 max-w-5xl px-4 sm:px-6">
        <Reveal variant="zoom-in">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 p-2 shadow-2xl dark:border-slate-800">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
              <iframe
                src="https://www.youtube.com/embed/zfZuzJb8g7Y?rel=0"
                title="Evento Wedding Video"
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Interactive Feature Walkthrough Tabs */}
      <section className="mx-auto mt-16 max-w-5xl px-4 sm:px-6">
        <Reveal>
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Explore Key Platform Capabilities
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Switch tabs below to preview what you can do inside Evento.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {WALKTHROUGH_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                    selected
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
              <div className="space-y-4 md:col-span-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {current.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {current.description}
                </p>
                <ul className="space-y-2.5">
                  {current.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                    >
                      <LuCircleCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-fuchsia-50 p-6 text-center dark:from-indigo-950/60 dark:to-fuchsia-950/40">
                <current.icon className="h-12 w-12 text-indigo-600 dark:text-indigo-400" />
                <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Try this feature live
                </p>
                <Link
                  href={current.ctaHref}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow transition hover:bg-indigo-700"
                >
                  <span>{current.ctaLabel}</span>
                  <LuArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
