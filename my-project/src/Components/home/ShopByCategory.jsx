
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

const categories = [
  {
    id: 1,
    title: "Combo Kit",
    subtitle: "Loved by everyone",
    description: "Discover our most-loved natural essentials.",
    image: "/public/products/combo-kit.png",
    link: "/shop?category=gift-sets",
    number: "01",
  },
  {
    id: 2,
    title: "Skincare",
    subtitle: "Glow naturally",
    description: "Nourish your skin with nature-inspired care.",
    image: "/public/products/body-care.png",
    link: "/shop?category=skincare",
    number: "02",
  },
  {
    id: 3,
    title: "Hair Care",
    subtitle: "Healthy hair days",
    description: "Give your hair the gentle care it deserves.",
    image: "/public/products/hair-care.png",
    link: "/shop?category=hair-care",
    number: "03",
  },
  {
    id: 4,
    title: "Kids Care",
    subtitle: "Gentle little care",
    description: "Thoughtful everyday care for little ones.",
    image: "/public/products/baby-care.png",
    link: "/shop?category=kids-care",
    number: "04",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const ShopByCategory = () => {
  return (
    <section className="bg-[#F5F3E9] px-5 py-20 sm:px-8 lg:px-16 lg:py-28">
      <div className="mx-auto max-w-[1500px]">

        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#789653]"
            >
              Explore Nivioma
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="font-serif text-4xl font-medium leading-tight text-[#183523] sm:text-5xl lg:text-6xl"
            >
              Shop by <span className="italic text-[#789653]">Category</span>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-md text-sm leading-7 text-[#687467] md:text-base"
          >
            Find your everyday essentials with thoughtfully
            selected natural care for your skin, hair and little ones.
          </motion.p>
        </div>

        {/* Category Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {categories.map((category) => (
            <motion.div
              key={category.id}
              variants={cardVariants}
              className="group"
            >
              <Link to={category.link} className="block">

                {/* Image */}
                <div className="relative aspect-[4/5] overflow-hidden rounded-[5px] bg-[#E8E9DC]">

                  <img
                    src={category.image}
                    alt={category.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102819]/70 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

                  {/* Number */}
                  <span className="absolute left-5 top-5 text-xs font-medium tracking-widest text-white/80">
                    {category.number}
                  </span>

                  {/* Arrow */}
                  <div className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#183523]">
                    <FiArrowUpRight size={20} />
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute bottom-0 left-0 w-full p-6 text-white">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D5E4B8]">
                      {category.subtitle}
                    </p>

                    <h3 className="font-serif text-3xl font-medium sm:text-2xl xl:text-3xl">
                      {category.title}
                    </h3>

                    <p className="mt-3 max-w-[240px] text-xs leading-6 text-white/80">
                      {category.description}
                    </p>

                    <div className="mt-5 h-px w-full bg-white/40 transition-all duration-500 group-hover:bg-white" />

                    <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Explore Collection
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default ShopByCategory;
