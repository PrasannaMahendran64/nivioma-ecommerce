
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiArrowUpRight, FiSearch } from "react-icons/fi";
import { blogPosts } from "../../data/blogData";

const categories = [
  "All",
  "Skincare Basics",
  "Ingredients",
  "Skincare Routine",
  "Skincare Tips",
  "Self Care",
];

const BlogPage = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      const categoryMatch =
        activeCategory === "All" ||
        post.category.toLowerCase() === activeCategory.toLowerCase();

      const searchMatch =
        `${post.title} ${post.excerpt} ${post.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [activeCategory, search]);

  const featured = blogPosts.find((post) => post.featured);

  return (
    <main className="min-h-screen bg-[#F8F7EF]">
      <section className="px-5 pb-16 pt-24 text-center">
        <p className="text-xs tracking-[0.35em] text-[#718B50]">
          THE NIVIOMA JOURNAL
        </p>
        <h1 className="mt-6 font-serif text-5xl text-[#183523] md:text-7xl">
          Stories for your skin.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-500">
          Discover skincare knowledge, ingredient stories and
          little rituals that make everyday care meaningful.
        </p>
      </section>

      {featured && (
        <section className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-[2rem]">
            <img
              src={featured.image}
              alt={featured.title}
              className="h-[320px] w-full object-cover md:h-[480px]"
            />
          </div>

          <div className="py-6 lg:px-10">
            <span className="text-xs tracking-[0.2em] text-[#718B50]">
              FEATURED STORY · {featured.category}
            </span>
            <h2 className="mt-6 font-serif text-4xl leading-tight text-[#183523] md:text-5xl">
              {featured.title}
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-gray-500">
              {featured.excerpt}
            </p>
            <p className="mt-5 text-xs text-gray-400">
              {featured.date} · {featured.readTime}
            </p>
            <button
              onClick={() => alert("Connect your blog article page here.")}
              className="mt-8 inline-flex items-center gap-3 border-b border-[#183523] pb-2 text-sm text-[#183523]"
            >
              Read the story <FiArrowUpRight />
            </button>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#718B50]">
              EXPLORE OUR JOURNAL
            </p>
            <h2 className="mt-4 font-serif text-4xl text-[#183523]">
              Latest stories
            </h2>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-[#DADFD0] bg-white px-5 py-3">
            <FiSearch className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        <div className="mt-10 flex gap-3 overflow-x-auto pb-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-5 py-3 text-xs transition ${
                activeCategory === category
                  ? "bg-[#183523] text-white"
                  : "border border-[#DADFD0] text-[#183523] hover:bg-[#E8EFD2]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="group"
            >
              <div className="overflow-hidden rounded-2xl bg-[#E8EFD2]">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="h-[300px] w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>

              <p className="mt-6 text-[10px] tracking-[0.2em] text-[#718B50]">
                {post.category}
              </p>

              <h3 className="mt-3 font-serif text-2xl leading-snug text-[#183523]">
                {post.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                {post.excerpt}
              </p>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {post.date} · {post.readTime}
                </span>
                <FiArrowUpRight className="text-xl text-[#718B50]" />
              </div>
            </motion.article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <p className="py-16 text-center text-gray-500">
            No articles found. Try another search.
          </p>
        )}
      </section>
    </main>
  );
};

export default BlogPage;
