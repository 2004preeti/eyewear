import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#17140f] text-[#bdb4a5]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <h2 className="font-serif text-3xl text-white">SUNRISE</h2>
          <p className="mt-3 max-w-xs text-sm leading-6">
            Premium eyewear for modern faces, handcrafted comfort and timeless
            style.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d1b05a]">
            Shop
          </h3>
          <div className="mt-4 grid gap-3 text-sm">
            <Link href="/shop/men">Men</Link>
            <Link href="/shop/women">Women</Link>
            <Link href="/shop/kids">Kids</Link>
            <Link href="/shop/sunglasses">Sunglasses</Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d1b05a]">
            Contact
          </h3>
          <div className="mt-4 space-y-3 text-sm">
            <a href="tel:+9815532497" className="flex items-center gap-2">
              <Phone className="h-4 w-4" /> +91 98765 43210
            </a>
            <a
              href="mailto:hello@eyeaura.in"
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" /> hello@eyeaura.in
            </a>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> Patiala, Punjab
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d1b05a]">
            Follow
          </h3>
          <div className="mt-4 flex gap-3">
            <a
              aria-label="Instagram"
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10"
            >
              IG
            </a>
            <a
              aria-label="Facebook"
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10"
            >
              FB
            </a>
          </div>
          <a
            href="https://wa.me/9815532497"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#25D366] px-5 text-sm font-bold text-white"
          >
            WhatsApp Chat
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-[#938b7e]">
        © {new Date().getFullYear()} Sunrise Luxury Eyewear. All rights
        reserved.
      </div>
    </footer>
  );
}
