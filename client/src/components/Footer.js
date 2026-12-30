'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  LuArrowRight,
  LuArrowUp,
  LuCalendarHeart,
  LuCircleCheck,
  LuMail,
  LuMapPin,
  LuPhone,
  LuShieldCheck,
} from 'react-icons/lu';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';

export default function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-100 text-slate-800 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Newsletter */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow-md">
                <LuCalendarHeart className="h-5 w-5" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Evento
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Subscribe for upcoming event drops, planning blueprints, and early-bird passes.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="flex items-center gap-1 bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <span>Join</span>
                  <LuArrowRight className="h-4 w-4" />
                </button>
              </div>
              {subscribed && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <LuCircleCheck className="h-4 w-4" />
                  Thanks for subscribing to Evento updates!
                </p>
              )}
            </form>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Upcoming Events', href: '/events' },
                { label: 'Interactive Demo', href: '/demo' },
                { label: 'About Evento', href: '/about' },
                { label: 'Booking Assistant', href: '/chatbot' },
                { label: 'My Profile & Requirements', href: '/profile' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-700 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Contact */}
          <div>
            <h3 className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Contact & Desk
            </h3>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <LuMapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>123 Event Street, Kolkata, West Bengal 700001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <LuMail className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <a href="mailto:kuntalsarkar96744@gmail.com" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  kuntalsarkar96744@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <LuPhone className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>+91 96744 27575</span>
              </li>
              <li className="flex items-center gap-2.5">
                <LuShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>24/7 Booking Issue Support</span>
              </li>
            </ul>
          </div>

          {/* Connect & Back to Top */}
          <div className="flex flex-col justify-between gap-6">
            <div>
              <h3 className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Follow Us
              </h3>
              <div className="flex items-center gap-3">
                {[
                  {
                    label: 'WhatsApp',
                    href: 'https://wa.me/919674427575',
                    icon: FaWhatsapp,
                    hover: 'hover:bg-emerald-500 hover:text-white hover:border-emerald-500',
                  },
                  {
                    label: 'Instagram',
                    href: 'https://www.instagram.com',
                    icon: FaInstagram,
                    hover: 'hover:bg-pink-600 hover:text-white hover:border-pink-600',
                  },
                  {
                    label: 'Facebook',
                    href: 'https://www.facebook.com',
                    icon: FaFacebookF,
                    hover: 'hover:bg-blue-600 hover:text-white hover:border-blue-600',
                  },
                  {
                    label: 'LinkedIn',
                    href: 'https://www.linkedin.com',
                    icon: FaLinkedinIn,
                    hover: 'hover:bg-sky-600 hover:text-white hover:border-sky-600',
                  },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 ${social.hover}`}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
            >
              <LuArrowUp className="h-4 w-4" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} Evento. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              About
            </Link>
            <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Support
            </Link>
            <Link href="/events" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Events
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
