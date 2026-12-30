'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  LuArrowDown,
  LuArrowRight,
  LuBot,
  LuCalendarCheck,
  LuCalendarDays,
  LuCirclePlay,
  LuClipboardList,
  LuHeadphones,
  LuMapPin,
  LuShieldCheck,
  LuSparkles,
  LuTicket,
  LuUserCheck,
  LuWandSparkles,
} from 'react-icons/lu';
import Reveal from '@/components/Reveal';
import { EVENTS } from '@/data/events';
import { useAuth } from '@/context/AuthContext';

const HERO_SLIDES = ['/images/event1.jpg', '/images/event2.avif', '/images/event3.jpg'];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [typedText, setTypedText] = useState('');
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const fullText = 'Welcome to Evento';
    let index = 0;
    let isDeleting = false;
    let timeoutId;

    const tick = () => {
      setTypedText(fullText.slice(0, index));
      if (!isDeleting) {
        if (index < fullText.length) {
          index += 1;
          timeoutId = setTimeout(tick, 90);
        } else {
          isDeleting = true;
          timeoutId = setTimeout(tick, 1800);
        }
      } else if (index > 0) {
        index -= 1;
        timeoutId = setTimeout(tick, 55);
      } else {
        isDeleting = false;
        timeoutId = setTimeout(tick, 400);
      }
    };

    timeoutId = setTimeout(tick, 120);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const featuredEvents = EVENTS.slice(0, 3);

  const featureCards = [
    {
      icon: LuWandSparkles,
      title: 'For Organizers',
      description: 'Plan schedules, customize event requirements, and launch showcase pages effortlessly.',
      accent: 'from-indigo-500 to-blue-500',
    },
    {
      icon: LuTicket,
      title: 'For Attendees',
      description: 'Explore curated experiences, compare tiers, and reserve passes in just a few clicks.',
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      icon: LuShieldCheck,
      title: 'Secure Accounts',
      description: 'Salted scrypt password protection, token auth, and personal booking records.',
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      icon: LuHeadphones,
      title: 'Booking Support Bot',
      description: 'Instant guidance for rescheduling, refunds, status lookups, and support tickets.',
      accent: 'from-amber-500 to-orange-500',
    },
  ];

  const journeySteps = [
    {
      step: '01',
      icon: LuClipboardList,
      title: 'Share Your Requirements',
      text: 'Create an account and customize your preferred event types, budget, city, and catering needs.',
    },
    {
      step: '02',
      icon: LuCalendarCheck,
      title: 'Discover & Reserve',
      text: 'Filter upcoming events by category, inspect highlights, and book Standard, VIP, or Group passes.',
    },
    {
      step: '03',
      icon: LuBot,
      title: 'Manage & Get Help Anytime',
      text: 'Track booking codes in your Profile or chat with the Booking Assistant for instant support.',
    },
  ];

  return (
    <main className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative flex min-h-[590px] items-center overflow-hidden bg-slate-950 text-white">
        {HERO_SLIDES.map((img, index) => (
          <img
            key={img}
            src={img}
            alt={`Evento showcase slide ${index + 1}`}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-in-out ${
              index === currentImage ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
          />
        ))}

        {/* Rich Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/75 to-slate-950/55" />
        <div className="animate-float-slow pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="animate-float-slow pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl space-y-6">
            <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-200 backdrop-blur-md">
              <LuSparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Next-Generation Event Management</span>
            </div>

            <h1 className="animate-fade-in-up min-h-[3.75rem] text-4xl font-extrabold tracking-tight sm:min-h-[4.5rem] sm:text-6xl">
              {typedText.includes('Evento') ? (
                <>
                  {typedText.replace('Evento', '')}
                  <span className="animate-gradient-x bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
                    Evento
                  </span>
                </>
              ) : (
                typedText
              )}
              <span className="ml-0.5 inline-block animate-pulse text-indigo-300">|</span>
            </h1>

            <p className="animate-fade-in-up text-base leading-relaxed text-slate-200 sm:text-xl">
              Discover, plan, and reserve unforgettable experiences effortlessly — backed by personalized requirements, instant bookings, and 24/7 support.
            </p>

            <div className="animate-fade-in-up flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
              >
                <span>Browse Events</span>
                <LuArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href={isAuthenticated ? '/profile' : '/demo'}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
              >
                {isAuthenticated ? (
                  <>
                    <LuUserCheck className="h-4 w-4" />
                    <span>Open My Profile</span>
                  </>
                ) : (
                  <>
                    <LuCirclePlay className="h-4 w-4" />
                    <span>Watch Demo</span>
                  </>
                )}
              </Link>
            </div>

            {/* Slide Indicators + Metrics */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-xl font-extrabold text-white">500+</p>
                  <p className="text-xs text-slate-300">Events Hosted</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-white">98%</p>
                  <p className="text-xs text-slate-300">Guest Satisfaction</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-white">24/7</p>
                  <p className="text-xs text-slate-300">Booking Support</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setCurrentImage(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentImage ? 'w-8 bg-indigo-400' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <a
          href="#featured"
          aria-label="Scroll to featured events"
          className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 animate-bounce rounded-full border border-white/25 bg-white/10 p-2.5 text-white backdrop-blur-md transition hover:bg-white/20"
        >
          <LuArrowDown className="h-4 w-4" />
        </a>
      </section>

      {/* Featured Events Flip Cards */}
      <section id="featured" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="mb-12 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold tracking-wide text-indigo-700 uppercase dark:bg-indigo-950 dark:text-indigo-300">
                <LuSparkles className="h-3.5 w-3.5" />
                Curated Highlights
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Featured Events
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:gap-2.5 dark:text-indigo-400"
            >
              <span>View all upcoming events</span>
              <LuArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featuredEvents.map((event, idx) => (
            <Reveal key={event.id} delay={idx * 120} variant="fade-up">
              <div className="group perspective-1000 h-80 w-full">
                <div className="preserve-3d group-hover-rotate-y-180 relative h-full w-full transition-transform duration-700">
                  {/* Front */}
                  <div className="backface-hidden absolute inset-0 overflow-hidden rounded-2xl border border-slate-200 shadow-lg dark:border-slate-800">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="inline-block rounded-full bg-indigo-500/85 px-3 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                        {event.category}
                      </span>
                      <h3 className="mt-2 text-xl font-bold">{event.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-200">
                        <LuCalendarDays className="h-3.5 w-3.5 text-indigo-300" />
                        <span>{event.date}</span>
                      </p>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="rotate-y-180 backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-indigo-200 bg-white p-6 shadow-xl dark:border-indigo-500/30 dark:bg-slate-900">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {event.category}
                        </span>
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {event.price}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                        {event.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {event.description}
                      </p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <LuMapPin className="h-3.5 w-3.5 text-indigo-500" />
                        <span className="truncate">{event.location}</span>
                      </p>
                    </div>

                    <Link
                      href={`/events/${event.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:brightness-110"
                    >
                      <span>Explore & Book</span>
                      <LuArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why Choose Evento */}
      <section
        id="why-evento"
        className="border-y border-slate-200 bg-white py-20 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/60"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Why Choose Evento?
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Built with refined design, secure account management, and personalized workflows for both organizers and attendees.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featureCards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 100}>
                  <div className="group h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:bg-white hover:shadow-xl dark:border-slate-800 dark:bg-slate-950/80 dark:hover:border-indigo-500/40 dark:hover:bg-slate-900">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              Simple Workflow
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Plan & Book in Three Steps
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {journeySteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.step} delay={idx * 120}>
                <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black text-slate-200 dark:text-slate-800">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <Reveal variant="zoom-in">
          <div className="animate-gradient-x relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-14 text-center text-white shadow-2xl sm:px-12">
            <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-indigo-950/30 blur-2xl" />
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to Experience Seamless Events?
              </h2>
              <p className="text-base text-indigo-100">
                Save your custom event requirements, book seats in seconds, and get instant help whenever you need it.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
                >
                  <span>Explore Events</span>
                  <LuArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={isAuthenticated ? '/profile' : '/signup'}
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20"
                >
                  <span>{isAuthenticated ? 'Update My Requirements' : 'Create Free Account'}</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
