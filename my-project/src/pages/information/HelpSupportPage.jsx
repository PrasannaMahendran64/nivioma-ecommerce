
import { useState } from "react";
import { FiSearch, FiPlus, FiMinus, FiMessageCircle } from "react-icons/fi";
import { Link } from "react-router-dom";

const faqData = [
  {
    category: "Orders",
    question: "How can I track my order?",
    answer:
      "Use the order tracking option in your account or contact our support team with your order number.",
  },
  {
    category: "Orders",
    question: "Can I cancel my order?",
    answer:
      "Cancellation depends on the current order status. Contact customer support as soon as possible.",
  },
  {
    category: "Shipping",
    question: "How long does delivery take?",
    answer:
      "Delivery timelines depend on your location and will be shared during checkout or in your order confirmation.",
  },
  {
    category: "Shipping",
    question: "Do you offer international shipping?",
    answer:
      "Please contact our team to confirm shipping availability for your destination.",
  },
  {
    category: "Payments",
    question: "Which payment methods are accepted?",
    answer:
      "Available payment methods are displayed during checkout.",
  },
  {
    category: "Payments",
    question: "What if my payment fails?",
    answer:
      "Check your payment status before trying again. If money was deducted without an order confirmation, contact support with your transaction details.",
  },
  {
    category: "Products",
    question: "How do I choose products for my skin type?",
    answer:
      "Try our Skin Discovery experience to explore products based on your selected skin type and concerns. Always review the ingredient list.",
  },
  {
    category: "Returns",
    question: "Can I return a product?",
    answer:
      "Return eligibility depends on the product and our applicable return policy. Contact support before sending an item back.",
  },
];

const categories = ["All", "Orders", "Shipping", "Payments", "Products", "Returns"];

const HelpSupportPage = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs = faqData.filter((faq) => {
    const matchesCategory =
      category === "All" || faq.category === category;

    const matchesSearch =
      `${faq.question} ${faq.answer}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-[#F8F7EF]">
      <section className="bg-[#E8EFD2] px-5 pb-20 pt-24 text-center">
        <p className="text-xs tracking-[0.3em] text-[#718B50]">
          NIVIOMA CUSTOMER CARE
        </p>

        <h1 className="mt-6 font-serif text-5xl text-[#183523] md:text-7xl">
          How can we help?
        </h1>

        <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-gray-600">
          Find answers to common questions about orders,
          products, payments and your Nivioma experience.
        </p>

        <div className="mx-auto mt-10 flex max-w-2xl items-center gap-4 rounded-full bg-white px-6 py-5 shadow-sm">
          <FiSearch className="text-xl text-[#718B50]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for help..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20">
        <div className="flex gap-3 overflow-x-auto pb-4">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => {
                setCategory(item);
                setOpenIndex(-1);
              }}
              className={`shrink-0 rounded-full px-5 py-3 text-xs transition ${
                category === item
                  ? "bg-[#183523] text-white"
                  : "border border-[#DADFD0] text-[#183523]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-10 space-y-4">
          {filteredFaqs.map((faq, index) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-[#E5E5DA] bg-white px-6 md:px-8"
            >
              <button
                onClick={() =>
                  setOpenIndex(openIndex === index ? -1 : index)
                }
                className="flex w-full items-center justify-between gap-5 py-6 text-left"
              >
                <span>
                  <span className="mb-2 block text-[10px] tracking-[0.2em] text-[#718B50]">
                    {faq.category.toUpperCase()}
                  </span>
                  <span className="font-serif text-lg text-[#183523] md:text-xl">
                    {faq.question}
                  </span>
                </span>

                {openIndex === index ? (
                  <FiMinus className="shrink-0 text-[#718B50]" />
                ) : (
                  <FiPlus className="shrink-0 text-[#718B50]" />
                )}
              </button>

              {openIndex === index && (
                <p className="max-w-3xl pb-7 text-sm leading-7 text-gray-500">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}

          {filteredFaqs.length === 0 && (
            <p className="py-12 text-center text-sm text-gray-500">
              No matching questions found.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-24">
        <div className="flex flex-col items-center justify-between gap-8 rounded-[2rem] bg-[#183523] p-8 text-center md:flex-row md:p-12 md:text-left">
          <div>
            <FiMessageCircle className="mx-auto text-3xl text-[#C7D8A8] md:mx-0" />
            <h2 className="mt-5 font-serif text-3xl text-white">
              Still need a little help?
            </h2>
            <p className="mt-3 text-sm text-white/60">
              Our team is ready to hear from you.
            </p>
          </div>

          <Link
            to="/contact"
            className="rounded-full bg-[#E8EFD2] px-8 py-4 text-sm text-[#183523] transition hover:bg-white"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </main>
  );
};

export default HelpSupportPage;
