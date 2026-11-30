
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IoArrowBack, IoArrowForward } from "react-icons/io5";
import heroBg from "../../assets/home/hero-bg.png";
import hairCream from "../../assets/home/hair-cream.png";
import babyCream from "../../assets/home/baby-cream.png";
import faceCream from "../../assets/home/face-cream.png";
import bodyLotion from "../../assets/home/body-lotion.png";

const products = [
  {
    id: 1,
    name: "Hair Cream",
    image: hairCream,
    eyebrow: "NEW COLLECTION",
    title: "Nourish Your Hair Naturally",
    description:
      "Herbal Hair Cream enriched with natural oils for stronger, softer and healthier hair.",
    benefits: ["Paraben Free", "Sulfate Free", "Natural Extracts"],
    stat: "500+",
    statText: "Happy customers with healthier, stronger hair",
    range: "Natural Hair Care Range",
  },
  {
    id: 2,
    name: "Baby Cream",
    image: babyCream,
    eyebrow: "GENTLE BABY CARE",
    title: "Gentle Care for Your Baby",
    description:
      "A mild and gentle baby cream with nourishing ingredients to keep delicate skin soft and protected.",
    benefits: ["Gentle Care", "Soft Skin", "Natural Extracts"],
    stat: "500+",
    statText: "Parents trust our gentle baby care",
    range: "Baby Care Range",
  },
  {
    id: 3,
    name: "Face Moisturizer",
    image: faceCream,
    eyebrow: "NATURAL SKINCARE",
    title: "Glow Your Skin Naturally",
    description:
      "A lightweight face moisturizer that hydrates, nourishes and gives your skin a healthy natural glow.",
    benefits: ["Non Greasy", "Paraben Free", "Deep Hydration"],
    stat: "500+",
    statText: "Customers love their natural skin glow",
    range: "Skincare Range",
  },
  {
    id: 4,
    name: "Body Lotion",
    image: bodyLotion,
    eyebrow: "DAILY SKINCARE",
    title: "Deep Hydration for Softer Skin",
    description:
      "A nourishing body lotion that locks in moisture and keeps your skin soft, smooth and healthy.",
    benefits: ["24h Hydration", "Lightweight", "Natural Extracts"],
    stat: "500+",
    statText: "Happy customers with soft and smooth skin",
    range: "Body Care Range",
  },
];



export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);


  const product = products[activeIndex];

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % products.length);
  };

  const prevSlide = () => {
    setActiveIndex(
      (prev) => (prev - 1 + products.length) % products.length
    );
  };
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % products.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[#071b0d] bg-cover bg-center bg-no-repeat text-white"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#031509]/15" />

      {/* Background watermark */}
      <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
        <span className="select-none font-['Montserrat'] text-[20vw] font-medium tracking-[0.04em] text-white/[0.025]">
  Niviôma
</span>
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-82px)] max-w-375 grid-cols-1 items-center gap-6 px-6 pb-24 pt-20 md:px-12 lg:grid-cols-[1fr_1.3fr_0.8fr] lg:items-end lg:gap-4 lg:px-16 lg:pb-25 lg:pt-8">

        {/* Left content */}
        <div className="relative z-10 order-2 max-w-[440px] lg:order-1 lg:pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: 35, filter: "blur(8px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -35, filter: "blur(8px)" }}
              transition={{
                duration: 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="mb-6 flex items-center gap-3 text-sm font-semibold tracking-wider text-lime-300">
                <span className="text-2xl">✦</span>
                {product.eyebrow}
              </div>

              <h1 className="font-serif text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-[65px]">
                {product.title.split(" ").map((word, index) => (
                  <span key={index}>
                    {word}{" "}
                  </span>
                ))}
              </h1>

              <p className="mt-7 max-w-[370px] text-base leading-7 text-white/75 md:text-lg">
                {product.description}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#shop"
                  className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-black transition hover:bg-lime-200"
                >
                  Shop Now
                </a>


              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center product image */}
        <div className="relative order-1 flex min-h-[480px] items-center justify-center lg:order-2 lg:min-h-[700px]">
          <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-300/10 blur-[110px] md:h-[500px] md:w-[500px]" />

          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{
                opacity: 0,
                scale: 0.82,
                y: 35,
                filter: "blur(12px)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.88,
                y: -20,
                filter: "blur(8px)",
              }}
              transition={{
                duration: 0.85,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 flex w-full items-center justify-center"
            >
              <motion.img
                src={product.image}
                alt={product.name}
                className="max-h-[520px] w-auto max-w-[95%] object-contain drop-shadow-[0_35px_55px_rgba(0,0,0,0.55)] md:max-h-[600px] lg:max-h-[660px] xl:max-h-[700px]"
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </motion.div>
          </AnimatePresence>

          {/* Carousel controls */}
          <div className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2 items-center gap-5">
            {/* Previous Button */}
            <button
              onClick={prevSlide}
              aria-label="Previous product"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-lime-200/50 bg-black/20 transition-all duration-300 hover:scale-110 hover:bg-lime-300 hover:text-black"
            >
              <IoArrowBack size={22} />
            </button>

            {/* Pagination */}
            <div className="flex items-center gap-3">
              {products.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show ${item.name}`}
                  className={`h-3 rounded-full transition-all duration-500 ${activeIndex === index
                    ? "w-8 bg-lime-300"
                    : "w-3 bg-white/40 hover:bg-white"
                    }`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              aria-label="Next product"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-lime-200/50 bg-black/20 transition-all duration-300 hover:scale-110 hover:bg-lime-300 hover:text-black"
            >
              <IoArrowForward size={22} />
            </button>
          </div>
        </div>

        {/* Right side statistics */}
        <div className="relative order-3 flex items-center justify-center lg:justify-end lg:pb-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4 }}
              className="max-w-[260px] text-center lg:text-right"
            >
              <div className="mb-4 text-5xl font-semibold text-lime-300 md:text-6xl">
                {product.stat}
              </div>
              <p className="text-base leading-7 text-white/80">
                {product.statText}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
