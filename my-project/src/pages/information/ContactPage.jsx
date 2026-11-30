
import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowUpRight,
  FiInstagram,
} from "react-icons/fi";

const ContactPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "General Enquiry",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const body = `
Name: ${form.name}
Email: ${form.email}
Subject: ${form.subject}

Message:
${form.message}
    `;

    // Replace with your actual customer support email.
    window.location.href =
      `mailto:support@nivioma.com?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;

    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#F8F7EF]">
      <section className="px-5 pb-16 pt-24 text-center">
        <p className="text-xs tracking-[0.3em] text-[#718B50]">
          WE WOULD LOVE TO HEAR FROM YOU
        </p>
        <h1 className="mt-6 font-serif text-5xl text-[#183523] md:text-7xl">
          Let's talk.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-500">
          Questions about your skincare journey, our products or
          partnerships? We're here to help.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] bg-[#E8EFD2] p-8 md:p-12">
          <p className="text-xs tracking-[0.2em] text-[#718B50]">
            GET IN TOUCH
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight text-[#183523]">
            Every conversation starts somewhere.
          </h2>

          <p className="mt-5 text-sm leading-7 text-gray-600">
            Reach out to our team for assistance with your
            Nivioma experience.
          </p>

          <div className="mt-12 space-y-8">
            <div className="flex gap-4">
              <FiMail className="mt-1 text-xl text-[#718B50]" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="mt-2 text-sm text-[#183523]">
                  support@nivioma.com
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <FiPhone className="mt-1 text-xl text-[#718B50]" />
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="mt-2 text-sm text-[#183523]">
                  Add your customer care number
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <FiMapPin className="mt-1 text-xl text-[#718B50]" />
              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="mt-2 text-sm text-[#183523]">
                  Add your registered business address
                </p>
              </div>
            </div>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 border-b border-[#718B50] pb-2 text-sm text-[#183523]"
            >
              <FiInstagram /> Follow us on Instagram
              <FiArrowUpRight />
            </a>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] bg-white p-8 shadow-sm md:p-12"
        >
          <h2 className="font-serif text-3xl text-[#183523]">
            Send us a message
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Fill in the details below and tell us how we can help.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Your name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter your name"
                className="w-full border-b border-[#DADFD0] py-4 text-sm outline-none transition focus:border-[#718B50]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Email address
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="you@example.com"
                className="w-full border-b border-[#DADFD0] py-4 text-sm outline-none transition focus:border-[#718B50]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Subject
              </label>
              <select
                value={form.subject}
                onChange={(e) =>
                  setForm({ ...form, subject: e.target.value })
                }
                className="w-full border-b border-[#DADFD0] bg-white py-4 text-sm outline-none focus:border-[#718B50]"
              >
                <option>General Enquiry</option>
                <option>Product Enquiry</option>
                <option>Order Support</option>
                <option>Partnership</option>
                <option>Feedback</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Your message
              </label>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(e) =>
                  setForm({ ...form, message: e.target.value })
                }
                placeholder="How can we help you?"
                className="w-full resize-none border-b border-[#DADFD0] py-4 text-sm outline-none focus:border-[#718B50]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#183523] px-8 py-5 text-sm text-white transition hover:bg-[#456B2B]"
            >
              Send Message <FiArrowUpRight className="ml-2 inline" />
            </button>

            {submitted && (
              <p className="text-xs text-[#718B50]">
                Your email application has been opened. Please send
                the prepared message to contact our team.
              </p>
            )}
          </form>
        </motion.div>
      </section>
    </main>
  );
};

export default ContactPage;
