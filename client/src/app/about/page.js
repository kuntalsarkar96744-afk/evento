'use client';

import Link from 'next/link';
import {
  LuArrowRight,
  LuAward,
  LuCalendarCheck,
  LuClock,
  LuCompass,
  LuHeart,
  LuSparkles,
  LuUsers,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';

export default function AboutPage() {
  const stats = [
    { icon: LuCalendarCheck, value: '500+', label: 'Successful Events' },
    { icon: LuUsers, value: '25K+', label: 'Happy Attendees' },
    { icon: LuAward, value: '18', label: 'Industry Awards' },
    { icon: LuClock, value: '24/7', label: 'Dedicated Support' },
  ];

  const pillars = [
    {
      icon: LuSparkles,
      title: 'Tailored Blueprints',
      text: 'Every occasion starts from your exact requirements—budget, venue aesthetic, guest count, and catering preferences.',
    },
    {
      icon: LuHeart,
      title: 'Human-First Hospitality',
      text: 'From weddings to startup summits, we obsess over guest comfort, clear communication, and seamless flow.',
    },
    {
      icon: LuCompass,
      title: 'End-to-End Execution',
      text: 'Curated venues, audio-visual production, on-site check-in, and real-time booking assistance under one roof.',
    },
  ];

  return (
    <main className="pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 py-16 text-center text-white">
        <div className="animate-float-slow pointer-events-none absolute -top-16 left-12 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <span className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-sm">
            <LuCompass className="h-3.5 w-3.5 text-amber-300" />
            Our Story & Mission
          </span>
          <h1 className="animate-fade-in-up mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            About Evento
          </h1>
          <p className="animate-fade-in-up mt-3 text-base text-indigo-100 sm:text-lg">
            Crafting transformational experiences across India—built on bold creativity, meticulous planning, and heartfelt hospitality.
          </p>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Reveal key={stat.label} delay={idx * 80}>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-lg transition hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-900">
                  <Icon className="mx-auto h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto mt-20 max-w-6xl space-y-20 px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <Reveal variant="fade-right">
            <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-xl dark:border-slate-800">
              <img
                src="/images/startup.jpg"
                alt="Driven by vision"
                className="h-80 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
          </Reveal>

          <Reveal variant="fade-left">
            <div className="space-y-4">
              <span className="text-xs font-bold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                Our Vision
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                Driven By A Good Vision
              </h2>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                Our vision is to establish Evento as India&apos;s most trusted event studio—dedicated to crafting experiences that etch cherished memories into the tapestry of your life. We pair original concepts with dependable execution so every gathering becomes a milestone worth remembering.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <Reveal variant="fade-right" className="order-2 md:order-1">
            <div className="space-y-4">
              <span className="text-xs font-bold tracking-wider text-fuchsia-600 uppercase dark:text-fuchsia-400">
                What We Do
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                From Blueprint to Applause
              </h2>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                From corporate summits and product launches to intimate cultural galas and milestone birthdays, we start from your personal requirements blueprint—offering transparent pricing, curated venues, and 24/7 booking support from first click to final encore.
              </p>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow transition hover:brightness-110"
              >
                <span>Explore Upcoming Events</span>
                <LuArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal variant="fade-left" className="order-1 md:order-2">
            <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-xl dark:border-slate-800">
              <img
                src="/images/smritilogo.jpg"
                alt="Evento execution"
                className="h-80 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={idx * 100}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {pillar.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </main>
  );
}
