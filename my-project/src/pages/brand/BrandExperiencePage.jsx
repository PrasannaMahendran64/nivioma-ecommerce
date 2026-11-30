
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowUpRight,
  FiArrowRight,
  FiTruck,
  FiCreditCard,
  FiShield,
  FiCheckCircle,
  FiPlay,
  FiX,
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiMail,
  FiHeart,
  
} from "react-icons/fi";
import { FaLinkedinIn } from "react-icons/fa";
import { Link } from "react-router-dom";

const BrandExperiencePage = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  const standards = [
    {
      number: "01",
      title: "Thoughtful formulations",
      description:
        "Every formula begins with a thoughtful approach to ingredients and everyday personal care.",
      icon: <FiHeart />,
    },
    {
      number: "02",
      title: "Care with intention",
      description:
        "We believe skincare should feel simple, comfortable and easy to make part of your day.",
      icon: <FiHeart />,
    },
    {
      number: "03",
      title: "Quality matters",
      description:
        "We pay attention to product quality and the details behind your everyday care ritual.",
      icon: <FiShield />,
    },
  ];

  const socialLinks = [
    { icon: <FiInstagram />, href: "https://instagram.com/", label: "Instagram" },
    { icon: <FiFacebook />, href: "https://facebook.com/", label: "Facebook" },
    { icon: <FiYoutube />, href: "https://youtube.com/", label: "YouTube" },
    { icon: <FaLinkedinIn />, href: "https://linkedin.com/", label: "LinkedIn" },
    { icon: <FiMail />, href: "mailto:hello@nivioma.com", label: "Email" },
  ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    // Connect to your newsletter API to persist subscriptions.
    setSubscribed(true);
    setEmail("");
  };

  return (
    <main className="overflow-hidden bg-[#F8F7EF] text-[#183523]">

      {/* HERO */}
      <section className="relative px-5 pb-20 pt-24 md:pb-28 md:pt-32">
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#E7EBD8] blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-5xl"
          >
            <p className="text-xs tracking-[0.4em] text-[#718B50]">
              NIVIOMA · BEAUTY REDEFINED
            </p>

            <h1 className="mt-8 font-serif text-6xl leading-[1.04] tracking-tight md:text-8xl lg:text-[112px]">
              Beauty in
              <br />
              <span className="italic text-[#83956A]">
                every little
              </span>
              <br />
              ritual.
            </h1>

            <div className="mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <p className="max-w-md text-sm leading-8 text-[#667364] md:text-base">
                A thoughtful approach to everyday skincare.
                Inspired by nature, shaped by intention and
                created to make care feel effortless.
              </p>

              <Link
                to="/products"
                className="inline-flex w-fit items-center gap-4 border-b border-[#183523] pb-3 text-sm transition hover:gap-7"
              >
                EXPLORE OUR COLLECTION
                <FiArrowUpRight />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative mt-16 overflow-hidden rounded-[2rem] bg-[#E5EBD8]"
          >
            <img
              src="/nivioma-family-care-kit.jpg"
              alt="Nivioma skincare collection"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/products/placeholder.jpg";
              }}
              className="h-[350px] w-full object-cover md:h-[580px]"
            />

            <div className="absolute bottom-6 left-6 rounded-full bg-[#F8F7EF]/90 px-5 py-3 text-[10px] tracking-[0.25em] backdrop-blur-md md:bottom-10 md:left-10">
              EVERYDAY CARE · MADE WITH INTENTION
            </div>
          </motion.div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-[#183523] px-5 py-24 text-[#F8F7EF] md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-xs tracking-[0.35em] text-[#B9CBA3]">
              OUR PHILOSOPHY
            </p>
          </div>

          <div className="md:col-span-8">
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              Care should never feel complicated.
              <span className="text-[#AFC39A]"> It should feel like you.</span>
            </h2>

            <p className="mt-9 max-w-2xl text-sm leading-8 text-white/65 md:text-base">
              At Nivioma, we believe everyday beauty begins with
              thoughtful care. We bring together nature-inspired
              ideas and purposeful formulations to create products
              that fit naturally into your everyday routine.
            </p>

            <Link
              to="/blog"
              className="mt-10 inline-flex items-center gap-3 border-b border-[#AFC39A] pb-3 text-sm text-[#D7E1CB] hover:gap-6"
            >
              GET TO KNOW US <FiArrowUpRight />
            </Link>
          </div>
        </div>
      </section>

      {/* STANDARDS */}
      <section className="px-5 py-24 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs tracking-[0.35em] text-[#718B50]">
                THE NIVIOMA PROMISE
              </p>
              <h2 className="mt-5 max-w-2xl font-serif text-5xl leading-tight md:text-6xl">
                Details make the difference.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#778074]">
              Because the little things behind a product matter
              just as much as the way it feels.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {standards.map((item, index) => (
              <motion.article
                key={item.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
                className="group relative min-h-[300px] rounded-[1.8rem] border border-[#E1E4D7] bg-white p-8 transition duration-500 hover:-translate-y-2 hover:bg-[#E9EEDC] md:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-widest text-[#89977A]">
                    {item.number} / 03
                  </span>
                  <span className="text-3xl text-[#718B50] transition group-hover:rotate-12">
                    {item.icon}
                  </span>
                </div>

                <div className="mt-20">
                  <h3 className="font-serif text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[#778074]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS STRIP */}
      <section className="bg-[#DDE6CF] px-5 py-14">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3 md:items-center">
          <div className="flex items-center justify-center gap-5">
            <FiTruck className="text-4xl" />
            <div>
              <h3 className="font-semibold">Free Shipping</h3>
              <p className="mt-1 text-xs text-[#64725D]">
                On orders above ₹999
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5">
            <FiCreditCard className="text-4xl" />
            <div>
              <h3 className="font-semibold">COD Available</h3>
              <p className="mt-1 text-xs text-[#64725D]">
                ₹50 per order
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 text-center md:flex-row md:text-left">
            <div>
              <h3 className="font-semibold">Need a little help?</h3>
              <p className="mt-1 text-xs text-[#64725D]">
                We're here for you.
              </p>
            </div>
            <Link
              to="/contact"
              className="rounded-full bg-[#183523] px-6 py-3 text-xs text-white transition hover:bg-[#49613B]"
            >
              CONTACT US <FiArrowUpRight className="ml-2 inline" />
            </Link>
          </div>
        </div>
      </section>

      {/* CARE MADE SIMPLE / VIDEO */}
      <section className="px-5 py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -left-5 -top-5 h-full w-full rounded-[2rem] border border-[#B9CBA3]" />

            <div className="relative overflow-hidden rounded-[2rem] bg-[#E8EFD2]">
              <img
                src="/nivioma-family-care-kit.jpg"
                alt="Nivioma family care products"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/products/placeholder.jpg";
                }}
                className="aspect-[4/3] w-full object-cover"
              />

              <button
                onClick={() => setVideoOpen(true)}
                aria-label="Play Nivioma brand video"
                className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#183523] text-3xl text-white shadow-xl transition hover:scale-110"
              >
                <FiPlay className="ml-1" />
              </button>

              <span className="absolute bottom-5 left-5 rounded-full bg-[#F8F7EF]/90 px-4 py-2 text-[10px] tracking-widest">
                WATCH OUR STORY
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-xs tracking-[0.35em] text-[#718B50]">
              A LITTLE ABOUT US
            </p>

            <h2 className="mt-6 font-serif text-5xl leading-tight md:text-7xl">
              Care,
              <br />
              <span className="italic text-[#83956A]">
                made simple.
              </span>
            </h2>

            <p className="mt-8 text-sm leading-8 text-[#667364] md:text-base">
              We believe caring for yourself shouldn't be complicated.
              No long lists of ingredients you can't pronounce. No
              unnecessary steps. Just thoughtful formulations made
              with what your skin truly needs.
            </p>

            <p className="mt-5 text-sm leading-8 text-[#667364] md:text-base">
              At Nivioma, we start with nature and refine with
              intention. Each ingredient is chosen with purpose.
              Each product is designed to make everyday care
              feel more meaningful.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/products"
                className="rounded-full bg-[#183523] px-8 py-4 text-xs tracking-wider text-white transition hover:bg-[#49613B]"
              >
                SHOP NOW <FiArrowUpRight className="ml-2 inline" />
              </Link>

              <Link
                to="/about"
                className="rounded-full border border-[#183523] px-8 py-4 text-xs tracking-wider transition hover:bg-[#183523] hover:text-white"
              >
                OUR PLEDGES <FiArrowUpRight className="ml-2 inline" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* BRAND PLEDGES */}
      <section className="px-5 pb-24">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-2">
          <div className="flex items-center gap-6 rounded-[1.5rem] bg-[#183523] p-8 text-white md:p-10">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/30 text-3xl">
              <FiHeart />
            </div>
            <div>
              <h3 className="font-serif text-2xl">Cruelty Free</h3>
              <p className="mt-2 text-sm text-white/60">
                Not tested on animals
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 rounded-[1.5rem] bg-[#E6EBD9] p-8 md:p-10">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#8C9A7A] text-3xl">
              <FiHeart />
            </div>
            <div>
              <h3 className="font-serif text-2xl">Vegan Care</h3>
              <p className="mt-2 text-sm text-[#71806A]">
                Thoughtful product choices
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-[#E9EEDC] px-5 py-24 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs tracking-[0.4em] text-[#718B50]">
            A NOTE FROM NIVIOMA
          </p>

          <h2 className="mt-6 font-serif text-5xl leading-tight md:text-7xl">
            A little more
            <br />
            <span className="italic text-[#83956A]">beauty in your inbox.</span>
          </h2>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-[#71806A]">
            Discover new arrivals, thoughtful skincare stories
            and little moments of inspiration.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="mx-auto mt-12 flex max-w-2xl items-center border-b border-[#9BAA8D] pb-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent py-4 text-sm text-[#183523] outline-none placeholder:text-[#82907A]"
            />

            <button
              type="submit"
              aria-label="Subscribe"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#183523] text-xl text-white transition hover:scale-105"
            >
              <FiArrowRight />
            </button>
          </form>

          {subscribed && (
            <p className="mt-5 text-sm text-[#49613B]">
              Thank you for joining the Nivioma community!
            </p>
          )}

          <p className="mt-7 text-xs text-[#82907A]">
            By subscribing, you agree to our{" "}
            <Link to="/terms" className="underline">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link to="/privacy-policy" className="underline">
              Privacy Policy
            </Link>.
          </p>
        </div>
      </section>

      {/* SOCIAL LINKS */}
      <section className="px-5 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 md:flex-row">
          <p className="text-xs tracking-[0.3em] text-[#839078]">
            FOLLOW OUR JOURNEY
          </p>

          <div className="flex flex-wrap justify-center gap-8">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="text-2xl text-[#183523] transition hover:-translate-y-1 hover:text-[#83956A]"
              >
                {social.icon}
              </a>
            ))}
          </div>

          <Link
            to="/contact"
            className="text-xs tracking-widest underline underline-offset-4"
          >
            SAY HELLO
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E1E4D7] px-5 py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row">
          <Link
            to="/"
            className="font-serif text-3xl tracking-widest text-[#183523]"
          >
            NIVIOMA
          </Link>

          <p className="text-xs text-[#899283]">
            © {new Date().getFullYear()} Nivioma. Beauty Redefined.
          </p>

          <div className="flex flex-wrap justify-center gap-5 text-xs text-[#667364]">
            <Link to="/blog">Journal</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/help-support">Support</Link>
          </div>
        </div>
      </footer>

      {/* YOUTUBE VIDEO MODAL */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
            onClick={() => setVideoOpen(false)}
          >
            <button
              onClick={() => setVideoOpen(false)}
              aria-label="Close video"
              className="absolute right-6 top-6 text-3xl text-white"
            >
              <FiX />
            </button>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="aspect-video">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/7TeekkYWG40?autoplay=1&rel=0`}
                  title="Nivioma Brand Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default BrandExperiencePage;
