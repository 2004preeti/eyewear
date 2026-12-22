'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';

const links = [
  ['Home', '/'],
  ['Men', '/shop/men'],
  ['Women', '/shop/women'],
  ['Kids', '/shop/kids'],
  ['Sunglasses', '/shop/sunglasses'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, searchOpen]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    window.location.href = value
      ? `/?search=${encodeURIComponent(value)}#collection`
      : '/';
  };

  return (
    <header className="fixed left-0 top-0 z-50 w-full bg-[#fffaf1]/95 backdrop-blur-xl">
      <div className="bg-[#17140f] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-[#dfbd67] sm:text-xs">
        Complimentary Eye Testing & Luxury Frame Fitting
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src="/sunrise.png"
            alt="Sunrise"
            width={42}
            height={42}
            className="h-10 w-10 object-contain"
          />
          <div>
            <div className="font-serif text-xl leading-none text-[#17140f] sm:text-2xl">
              SUNRISE
            </div>
          </div>
        </Link>

        <nav className="ml-auto hidden items-center gap-5 lg:flex">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-xs font-bold uppercase tracking-wide text-[#575044] hover:text-[#a57c1a]"
            >
              {label}
            </Link>
          ))}
        </nav>

        <form
          onSubmit={submitSearch}
          className="ml-auto hidden h-10 w-44 items-center rounded-full border border-[#ddd3c1] bg-white px-3 md:flex lg:ml-3 lg:w-52"
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search frames..."
            className="min-w-0 flex-1 bg-transparent text-xs outline-none"
          />
          <button type="submit" aria-label="Search">
            <Search className="h-4 w-4 text-[#777064]" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Open search"
          className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ddd3c1] bg-white md:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        <a
          href="https://wa.me/9815532497?text=Hi%2C%20I%20want%20to%20know%20about%20your%20eyewear."
          target="_blank"
          rel="noreferrer"
          className="hidden min-h-10 shrink-0 items-center rounded-full bg-[#25D366] px-4 text-xs font-bold text-white sm:flex"
        >
          WhatsApp Chat
        </a>

        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#ddd3c1] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[70] bg-[#17140f]/45 backdrop-blur-sm">
          <div className="ml-auto h-full w-[82%] max-w-sm bg-[#fffaf1] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl">SUNRISE</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ddd3c1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={submitSearch}
              className="mt-6 flex h-12 items-center rounded-full border border-[#ddd3c1] bg-white px-4"
            >
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search frame or code"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
              <button type="submit">
                <Search className="h-4 w-4" />
              </button>
            </form>
            <nav className="mt-6 flex flex-col">
              {links.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="border-b border-[#e5dccb] py-4 text-sm font-bold uppercase tracking-wide"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <a
              href="https://wa.me/9815532497"
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-[#25D366] text-sm font-bold text-white"
            >
              WhatsApp Chat
            </a>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="fixed inset-0 z-[80] bg-[#17140f]/45 p-3 backdrop-blur-sm md:hidden">
          <form
            onSubmit={(event) => {
              submitSearch(event);
              setSearchOpen(false);
            }}
            className="flex h-14 items-center gap-2 rounded-2xl bg-[#fffaf1] px-4 shadow-2xl"
          >
            <Search className="h-5 w-5 shrink-0 text-[#777064]" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search frame name or code"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ddd3c1]"
            >
              <X className="h-5 w-5" />
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
