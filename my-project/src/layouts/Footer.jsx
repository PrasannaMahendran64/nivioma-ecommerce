
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowUpRight,
  FiArrowRight,
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiPhone,
  FiMail,
  FiClock,
  
} from "react-icons/fi";

const Footer = () => {
  const categories = [
    { name: "Hair Care", path: "/shop?category=hair-care" },
    { name: "Skin Care", path: "/shop?category=skin-care" },
    { name: "Baby Care", path: "/shop?category=baby-care" },
    { name: "Body Care", path: "/shop?category=body-care" },
    { name: "Combos & Offers", path: "/shop?category=gift-sets" },
  ];

  const usefulLinks = [
    { name: "My Account", path: "/my-account" },
    { name: "Blog", path: "/blog" },
    { name: "Track My Order", path: "/track-order" },
    { name: "Contact Us", path: "/contact" },
    { name: "Help & Support", path: "/help-support" },
     { name: "Become a Distributor", path: "/become-a-distributor" },
  ];

  const legalLinks = [
    { name: "Terms & Conditions", path: "/terms" },
    { name: "Privacy Policy", path: "/privacy-policy" },
    { name: "Returns & Refunds", path: "/returns" },
  ];

  const socials = [
    { icon: FiInstagram, href: "#", label: "Instagram" },
    { icon: FiFacebook, href: "#", label: "Facebook" },
    { icon: FiYoutube, href: "#", label: "YouTube" },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#102819] text-[#F8F7EF]">

      {/* Background elements */}
      <div className="pointer-events-none absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-[#718B50]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[400px] w-[400px] rounded-full bg-[#D4C8A8]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-[1500px] px-5 md:px-10 lg:px-16">

        {/* Newsletter */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="border-b border-white/10 py-16 md:py-20"
        >
          <div className="grid items-center gap-10 lg:grid-cols-2">

            <div>
              <span className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[4px] text-[#C7D5B1]">
               
                A little nature in your inbox
              </span>

              <h2 className="max-w-xl font-serif text-4xl leading-tight md:text-5xl">
                Your ritual of beauty,
                <span className="block italic text-[#C7D5B1]">
                  delivered naturally.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
                Discover thoughtful skincare rituals, botanical inspiration
                and little moments of self-care.
              </p>
            </div>

            <div className="lg:justify-self-end lg:w-full lg:max-w-[500px]">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-full border border-white/15 bg-white/[0.04] px-6 py-4 text-sm outline-none transition focus:border-[#C7D5B1] placeholder:text-white/40"
                />

                <button
                  type="button"
                  className="group flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#D8DFCA] px-7 py-4 text-sm font-medium text-[#102819] transition hover:bg-white"
                >
                  Subscribe
                  <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              <p className="mt-3 text-xs text-white/40">
                A fresh perspective on beauty. No unnecessary emails.
              </p>
            </div>

          </div>
        </motion.div>

        {/* Main footer */}
        <div className="grid gap-14 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.9fr_1fr] lg:gap-16 lg:py-20">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link to="/" className="inline-block">
              <img
                src="/Nivioma-logo1.png"
                alt="Nivioma"
                className="h-20 w-auto object-contain"
              />
            </Link>

            <h3 className="mt-4 font-serif text-xl italic text-[#C7D5B1]">
              Naturally Inspired. Beautifully Enhanced.
            </h3>

            <p className="mt-5 max-w-sm text-sm leading-8 text-white/55">
              Bringing nature and beauty together through thoughtfully
              crafted skincare, hair care and everyday care products.
              Discover gentle care and a beautiful approach to self-care.
            </p>

            {/* Social */}
            <div className="mt-8 flex gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-all duration-300 hover:border-[#C7D5B1] hover:bg-[#C7D5B1] hover:text-[#102819]"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Categories */}
          <div>
            <h4 className="mb-7 text-xs font-semibold uppercase tracking-[3px] text-[#C7D5B1]">
              Explore
            </h4>

            <ul className="space-y-5">
              {categories.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-center justify-between text-sm text-white/60 transition hover:text-[#C7D5B1]"
                  >
                    {item.name}
                    <FiArrowUpRight className="opacity-0 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful links */}
          <div>
            <h4 className="mb-7 text-xs font-semibold uppercase tracking-[3px] text-[#C7D5B1]">
              Quick Links
            </h4>

            <ul className="space-y-5">
              {usefulLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-center justify-between text-sm text-white/60 transition hover:text-[#C7D5B1]"
                  >
                    {item.name}
                    <FiArrowUpRight className="opacity-0 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-7 text-xs font-semibold uppercase tracking-[3px] text-[#C7D5B1]">
              Get in Touch
            </h4>

            <div className="space-y-7">

              <a
                href="tel:+917708658208"
                className="group flex items-start gap-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#C7D5B1] transition group-hover:bg-[#C7D5B1] group-hover:text-[#102819]">
                  <FiPhone />
                </div>

                <div>
                  <p className="text-sm transition group-hover:text-[#C7D5B1]">
                    +91 89148 58208
                  </p>
                  <p className="mt-2 text-xs text-white/40">
                    Call us anytime
                  </p>
                </div>
              </a>

              <a
                href="mailto:support@nivioma.com"
                className="group flex items-start gap-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#C7D5B1] transition group-hover:bg-[#C7D5B1] group-hover:text-[#102819]">
                  <FiMail />
                </div>

                <div>
                  <p className="break-all text-sm transition group-hover:text-[#C7D5B1]">
                    support@nivioma.com
                  </p>
                  <p className="mt-2 text-xs text-white/40">
                    Email support
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#C7D5B1]">
                  <FiClock />
                </div>

                <div>
                  <p className="text-sm">Monday - Saturday</p>
                  <p className="mt-2 text-xs text-white/40">
                    11:00 AM - 07:00 PM
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Bottom footer */}
        <div className="border-t border-white/10 py-7">

          <div className="flex flex-col items-center justify-between gap-5 md:flex-row">

            <p className="text-center text-[11px] tracking-[1px] text-white/40 md:text-left">
              © {new Date().getFullYear()} Nivioma Beauty. All rights reserved.
            </p>

            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
              {legalLinks.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="text-[10px] uppercase tracking-[1.5px] text-white/40 transition hover:text-[#C7D5B1]"
                >
                  {item.name}
                </Link>
              ))}
            </div>

          </div>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
