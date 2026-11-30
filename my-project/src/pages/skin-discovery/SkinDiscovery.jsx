
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowRight,
  FiArrowLeft,
  FiCheck,
  FiRefreshCw,
  FiShoppingBag,
  FiDroplet,
  FiSun,
  FiHeart,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { getSkinMatches } from "../../utils/skinMatcher";

const skinTypes = [
  {
    name: "Dry",
    description: "Feels tight, rough or flaky",
    icon: "🌿",
  },
  {
    name: "Oily",
    description: "Looks shiny and produces excess oil",
    icon: "✨",
  },
  {
    name: "Combination",
    description: "Oily T-zone with dry or normal cheeks",
    icon: "🌸",
  },
  {
    name: "Normal",
    description: "Generally balanced and comfortable",
    icon: "🍃",
  },
  {
    name: "Sensitive",
    description: "Easily reacts to skincare products",
    icon: "🤍",
  },
];

const concerns = [
  "Dryness",
  "Dehydration",
  "Dullness",
  "Uneven Skin Tone",
  "Uneven Skin Texture",
];

const SkinDiscovery = () => {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    skinType: "",
    concerns: [],
  });

  const [showResults, setShowResults] = useState(false);

  const updateSkinType = (skinType) => {
    setAnswers((prev) => ({
      ...prev,
      skinType,
    }));
  };

  const toggleConcern = (concern) => {
    setAnswers((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(concern)
        ? prev.concerns.filter((item) => item !== concern)
        : [...prev.concerns, concern],
    }));
  };

  const handleNext = () => {
    if (step === 1 && !answers.skinType) return;
    if (step === 2 && answers.concerns.length === 0) return;

    if (step < 2) {
      setStep(step + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    setStep(1);
    setShowResults(false);
    setAnswers({
      skinType: "",
      concerns: [],
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const matchedProducts = getSkinMatches(answers);

  return (
    <main className="min-h-screen bg-[#F8F7EF] px-5 py-16">
      <div className="mx-auto max-w-6xl">

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mx-auto max-w-3xl"
            >
              {/* Header */}
              <div className="mb-12 text-center">
                <p className="text-xs tracking-[0.3em] text-[#718B50]">
                  NIVIOMA · SKIN DISCOVERY
                </p>

                <h1 className="mt-6 font-serif text-4xl text-[#183523] md:text-6xl">
                  Discover your skin.
                </h1>

                <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-500">
                  A little understanding goes a long way.
                  Tell us about your skin and discover products
                  that complement your skincare needs.
                </p>
              </div>

              {/* Progress */}
              <div className="mb-12">
                <div className="mb-3 flex justify-between text-xs text-[#718B50]">
                  <span>STEP {step} OF 2</span>
                  <span>{step === 1 ? "50%" : "100%"}</span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-[#E4E8D9]">
                  <motion.div
                    animate={{ width: step === 1 ? "50%" : "100%" }}
                    className="h-full rounded-full bg-[#718B50]"
                  />
                </div>
              </div>

              {/* Question */}
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                {step === 1 ? (
                  <>
                    <div className="mb-8 text-center">
                      <FiDroplet className="mx-auto text-3xl text-[#718B50]" />

                      <h2 className="mt-5 font-serif text-3xl text-[#183523]">
                        What is your skin type?
                      </h2>

                      <p className="mt-3 text-sm text-gray-500">
                        Choose the option that best describes your skin.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {skinTypes.map((type) => {
                        const selected =
                          answers.skinType === type.name;

                        return (
                          <button
                            key={type.name}
                            type="button"
                            onClick={() => updateSkinType(type.name)}
                            className={`flex items-center gap-5 rounded-2xl border p-6 text-left transition ${
                              selected
                                ? "border-[#718B50] bg-[#E8EFD2]"
                                : "border-[#E5E5DA] bg-white hover:border-[#A7B98C]"
                            }`}
                          >
                            <span className="text-3xl">
                              {type.icon}
                            </span>

                            <span className="flex-1">
                              <span className="block font-serif text-xl text-[#183523]">
                                {type.name}
                              </span>

                              <span className="mt-1 block text-xs text-gray-500">
                                {type.description}
                              </span>
                            </span>

                            {selected && (
                              <FiCheck className="text-xl text-[#718B50]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-8 text-center">
                      <FiHeart className="mx-auto text-3xl text-[#718B50]" />

                      <h2 className="mt-5 font-serif text-3xl text-[#183523]">
                        What are your skin concerns?
                      </h2>

                      <p className="mt-3 text-sm text-gray-500">
                        Select all the concerns you want to focus on.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {concerns.map((concern) => {
                        const selected =
                          answers.concerns.includes(concern);

                        return (
                          <button
                            key={concern}
                            type="button"
                            onClick={() => toggleConcern(concern)}
                            className={`flex items-center justify-between rounded-2xl border p-6 text-left transition ${
                              selected
                                ? "border-[#718B50] bg-[#E8EFD2]"
                                : "border-[#E5E5DA] bg-white hover:border-[#A7B98C]"
                            }`}
                          >
                            <span className="text-sm text-[#183523]">
                              {concern}
                            </span>

                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-[#718B50] bg-[#718B50] text-white"
                                  : "border-gray-300"
                              }`}
                            >
                              {selected && <FiCheck />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </motion.div>

              {/* Navigation */}
              <div className="mt-12 flex items-center justify-between">
                {step === 2 ? (
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 text-sm text-[#183523]"
                  >
                    <FiArrowLeft />
                    Back
                  </button>
                ) : (
                  <span />
                )}

                <button
                  onClick={handleNext}
                  disabled={
                    (step === 1 && !answers.skinType) ||
                    (step === 2 && answers.concerns.length === 0)
                  }
                  className="flex items-center gap-3 rounded-full bg-[#183523] px-8 py-4 text-sm text-white transition hover:bg-[#456B2B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {step === 1 ? "Continue" : "Discover My Skin"}
                  <FiArrowRight />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-6xl"
            >
              {/* Results Header */}
              <div className="text-center">
                <p className="text-xs tracking-[0.3em] text-[#718B50]">
                  NIVIOMA · YOUR SKIN DISCOVERY
                </p>

                <h1 className="mt-6 font-serif text-4xl text-[#183523] md:text-6xl">
                  Your skin ritual.
                </h1>

                <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-500">
                  Discover products selected using your skin type,
                  concerns and our product ingredient information.
                </p>
              </div>

              {/* Profile */}
              <section className="mt-14 rounded-3xl bg-[#E8EFD2] p-8 md:p-12">
                <p className="text-xs uppercase tracking-widest text-[#718B50]">
                  Your skin profile
                </p>

                <h2 className="mt-4 font-serif text-4xl text-[#183523] md:text-5xl">
                  {answers.skinType} Skin
                </h2>

                <div className="mt-8 flex flex-wrap gap-3">
                  {answers.concerns.map((concern) => (
                    <span
                      key={concern}
                      className="rounded-full border border-[#B9CBA3] px-5 py-3 text-sm text-[#183523]"
                    >
                      {concern}
                    </span>
                  ))}
                </div>
              </section>

              {/* Recommended Products */}
              <section className="mt-16">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-[0.2em] text-[#718B50]">
                      YOUR MATCHES
                    </p>

                    <h2 className="mt-3 font-serif text-3xl text-[#183523] md:text-4xl">
                      Selected for your skin.
                    </h2>
                  </div>

                  <span className="text-sm text-gray-500">
                    {matchedProducts.length} products found
                  </span>
                </div>

                {matchedProducts.length > 0 ? (
                  <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {matchedProducts.map((product, index) => (
                      <motion.article
                        key={product.id}
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.12 }}
                        className="group overflow-hidden rounded-2xl bg-white"
                      >
                        <div className="relative aspect-[4/5] overflow-hidden bg-[#F1F2E9]">
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={(event) => {
                              event.currentTarget.src =
                                "/products/placeholder.jpg";
                            }}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />

                          <span className="absolute left-4 top-4 rounded-full bg-[#E8EFD2] px-4 py-2 text-xs text-[#456B2B]">
                            {product.category}
                          </span>
                        </div>

                        <div className="p-6">
                          <h3 className="font-serif text-xl text-[#183523]">
                            {product.name}
                          </h3>

                          <p className="mt-3 text-sm leading-6 text-gray-500">
                            {product.description}
                          </p>

                          <div className="mt-5">
                            <p className="text-xs uppercase tracking-widest text-[#718B50]">
                              Why this matches
                            </p>

                            <ul className="mt-3 space-y-2">
                              {product.reasons.map((reason) => (
                                <li
                                  key={reason}
                                  className="flex gap-2 text-xs leading-5 text-gray-600"
                                >
                                  <FiCheck className="mt-0.5 shrink-0 text-[#718B50]" />
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 border-t border-[#EEEEEA] pt-5">
                            <p className="mb-3 text-xs uppercase tracking-widest text-[#718B50]">
                              Key ingredients
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {product.ingredients.map((ingredient) => (
                                <span
                                  key={ingredient.name}
                                  className="rounded-full bg-[#F1F2E9] px-3 py-2 text-xs text-[#456B2B]"
                                >
                                  {ingredient.name}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-6 flex items-center justify-between">
                            <span className="font-medium text-[#183523]">
                              ₹{product.price}
                            </span>

                            <Link
                              to={`/product/${product.slug}`}
                              className="flex items-center gap-2 text-sm text-[#456B2B] hover:text-[#183523]"
                            >
                              Discover
                              <FiShoppingBag />
                            </Link>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-10 rounded-3xl bg-white p-10 text-center">
                    <FiSun className="mx-auto text-4xl text-[#718B50]" />

                    <h3 className="mt-5 font-serif text-2xl text-[#183523]">
                      We're still discovering your match.
                    </h3>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                      We don't currently have a product in our catalog
                      that matches all your selected preferences.
                      Try another skin profile or check back as our
                      collection grows.
                    </p>
                  </div>
                )}
              </section>

              {/* Disclaimer */}
              <p className="mx-auto mt-14 max-w-2xl text-center text-xs leading-6 text-gray-400">
                This skin discovery is an informational product
                matching tool, not a medical diagnosis. Always review
                product ingredients and patch test before use.
              </p>

              {/* Restart */}
              <div className="mt-14 text-center">
                <button
                  onClick={handleRestart}
                  className="inline-flex items-center gap-3 rounded-full border border-[#183523] px-8 py-4 text-sm text-[#183523] transition hover:bg-[#183523] hover:text-white"
                >
                  <FiRefreshCw />
                  Retake Skin Discovery
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};

export default SkinDiscovery;
