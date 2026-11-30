
import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiGlobe,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";

const DistributorPage = () => {
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    businessType: "",
    experience: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const update = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const body = Object.entries(form)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");

    // Replace with your verified distributor enquiry email.
    window.location.href =
      `mailto:partnerships@nivioma.com?subject=${encodeURIComponent("Nivioma Distributor Application")}&body=${encodeURIComponent(body)}`;

    setSubmitted(true);
  };

  const benefits = [
    {
      icon: <FiTrendingUp />,
      title: "Business Growth",
      description:
        "Explore opportunities to grow with a skincare-focused brand.",
    },
    {
      icon: <FiUsers />,
      title: "Brand Partnership",
      description:
        "Build a long-term relationship with the Nivioma team.",
    },
    {
      icon: <FiGlobe />,
      title: "Market Opportunities",
      description:
        "Introduce the Nivioma collection to customers in your market.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F7EF]">
      <section className="relative overflow-hidden bg-[#E8EFD2] px-5 py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#718B50]">
              GROW WITH NIVIOMA
            </p>

            <h1 className="mt-6 max-w-2xl font-serif text-5xl leading-tight text-[#183523] md:text-7xl">
              Let's grow something beautiful.
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-gray-600">
              Become a Nivioma distribution partner and explore
              opportunities to bring our skincare collection
              to more customers.
            </p>

            <a
              href="#application"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#183523] px-8 py-5 text-sm text-white transition hover:bg-[#456B2B]"
            >
              Become a Partner <FiArrowUpRight />
            </a>
          </div>

          <div className="overflow-hidden rounded-[2rem]">
            <img
              src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=1200"
              alt="Skincare product collection"
              className="h-[380px] w-full object-cover md:h-[560px]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="text-center">
          <p className="text-xs tracking-[0.3em] text-[#718B50]">
            WHY PARTNER WITH US
          </p>

          <h2 className="mt-5 font-serif text-4xl text-[#183523] md:text-5xl">
            A partnership with purpose.
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12 }}
              className="rounded-3xl bg-white p-9"
            >
              <span className="text-3xl text-[#718B50]">
                {benefit.icon}
              </span>

              <h3 className="mt-7 font-serif text-2xl text-[#183523]">
                {benefit.title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section
        id="application"
        className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 lg:grid-cols-[0.7fr_1.3fr]"
      >
        <div>
          <p className="text-xs tracking-[0.3em] text-[#718B50]">
            PARTNERSHIP ENQUIRY
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight text-[#183523] md:text-5xl">
            Tell us about your business.
          </h2>

          <p className="mt-6 text-sm leading-8 text-gray-500">
            Share your business details and our team can
            review your distributor enquiry.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Retail business owners",
              "Beauty and skincare stores",
              "Wholesale distributors",
              "Regional business partners",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#183523]">
                <FiCheckCircle className="text-[#718B50]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-sm md:p-12">
          <h3 className="font-serif text-3xl text-[#183523]">
            Distributor application
          </h3>

          <p className="mt-3 text-sm text-gray-500">
            Complete the form to express your interest.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              ["businessName", "Business name", "text"],
              ["contactName", "Contact person", "text"],
              ["email", "Business email", "email"],
              ["phone", "Phone number", "tel"],
              ["city", "City", "text"],
              ["state", "State", "text"],
            ].map(([name, label, type]) => (
              <div key={name}>
                <label className="mb-2 block text-xs text-gray-500">
                  {label}
                </label>
                <input
                  required
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={update}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  className="w-full border-b border-[#DADFD0] py-4 text-sm outline-none focus:border-[#718B50]"
                />
              </div>
            ))}

            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Business type
              </label>
              <select
                required
                name="businessType"
                value={form.businessType}
                onChange={update}
                className="w-full border-b border-[#DADFD0] bg-white py-4 text-sm outline-none"
              >
                <option value="">Select business type</option>
                <option>Retail Store</option>
                <option>Wholesale Distributor</option>
                <option>Beauty Salon / Spa</option>
                <option>Online Store</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-500">
                Business experience
              </label>
              <select
                name="experience"
                value={form.experience}
                onChange={update}
                className="w-full border-b border-[#DADFD0] bg-white py-4 text-sm outline-none"
              >
                <option value="">Select experience</option>
                <option>Just starting</option>
                <option>1–3 years</option>
                <option>3–5 years</option>
                <option>5+ years</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs text-gray-500">
                Tell us about your business
              </label>
              <textarea
                name="message"
                rows={5}
                value={form.message}
                onChange={update}
                placeholder="Share your business background and partnership interest..."
                className="w-full resize-none border-b border-[#DADFD0] py-4 text-sm outline-none focus:border-[#718B50]"
              />
            </div>

            <button
              type="submit"
              className="rounded-full bg-[#183523] px-8 py-5 text-sm text-white transition hover:bg-[#456B2B] md:col-span-2"
            >
              Submit Application <FiArrowUpRight className="ml-2 inline" />
            </button>

            {submitted && (
              <p className="text-xs text-[#718B50] md:col-span-2">
                Your email application has been opened. Send it to
                complete your enquiry.
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
};

export default DistributorPage;
