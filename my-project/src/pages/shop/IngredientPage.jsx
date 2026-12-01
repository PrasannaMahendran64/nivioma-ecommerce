import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiArrowUpRight,
  FiShoppingBag,
  FiArrowRight,
  
} from "react-icons/fi";
import { getProducts } from "../../data/products";
import toast from "react-hot-toast";

const ingredients = {
  fenugreek: {
    name: "Fenugreek",
    botanical: "Trigonella foenum-graecum",
    subtitle: "A time-honoured botanical.",
    description:
      "Rooted in traditional beauty rituals, fenugreek brings a thoughtful touch of nature to your everyday skincare ritual.",
    color: "#DDE4D2",
    accent: "#526843",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85",
  },
  potato: {
    name: "Potato",
    botanical: "Solanum tuberosum",
    subtitle: "Simple. Natural. Nourishing.",
    description:
      "Inspired by the goodness of nature, potato finds its place in skincare rituals designed around simplicity and care.",
    color: "#E9DDCE",
    accent: "#8C6D48",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=85",
  },
  "clitoria-flower": {
    name: "Clitoria Flower",
    botanical: "Clitoria ternatea",
    subtitle: "Beauty in every bloom.",
    description:
      "The vivid beauty of butterfly pea flower inspires a botanical skincare experience that celebrates nature's colour and character.",
    color: "#DDD6E8",
    accent: "#76608C",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=85",
  },
  quinoa: {
    name: "Quinoa",
    botanical: "Chenopodium quinoa",
    subtitle: "Plant-powered nourishment.",
    description:
      "A botanical-inspired ingredient, quinoa brings a plant-powered perspective to the thoughtful care of your skin.",
    color: "#E6E0CF",
    accent: "#81744C",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85",
  },
  "camel-milk": {
    name: "Camel Milk",
    botanical: "Camelus dromedarius",
    subtitle: "A richer kind of ritual.",
    description:
      "Inspired by the richness of camel milk, discover the beauty of gentle, thoughtful and nourishing skincare rituals.",
    color: "#EAD8C5",
    accent: "#9A7254",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1200&q=85",
  },
  "chia-seed": {
    name: "Chia Seed",
    botanical: "Salvia hispanica",
    subtitle: "Little seeds. Big inspiration.",
    description:
      "Inspired by chia seeds and their natural richness, discover a botanical ingredient that belongs in a modern skincare ritual.",
    color: "#DDE4D8",
    accent: "#627650",
    image:
      "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85",
  },
};

import { BACKEND_URL as API } from "../../utils/constants";

const getImage = (images) => {
  if (!images) return "/placeholder.png";

  if (Array.isArray(images)) return getImage(images[0]);

  if (typeof images === "object") {
    return getImage(images.url || images.path || images.filename);
  }

  if (typeof images !== "string") return "/placeholder.png";

  if (images.startsWith("http")) return images;

  const path = images.replace(/^\/+/, "");

  if (path.toLowerCase().startsWith("uploads/")) {
    return `${API}/${path}`;
  }

  return `${API}/uploads/${path}`;
};

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const matchesIngredient = (product, slug) => {
  const values = [
    product.ingredient,
    product.ingredients,
    product.tags,
    product.name,
    product.description,
  ].flat(Infinity);

  return values.filter(Boolean).some((value) => {
    if (typeof value === "object") {
      value = value.name || value.title || value.slug || "";
    }

    const valueSlug = normalize(value);

    return valueSlug === slug || valueSlug.includes(slug);
  });
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);

const IngredientPage = () => {
  const { slug } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const ingredient = ingredients[slug];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const response = await getProducts();

        const productData =
          response?.data?.data ||
          response?.data?.products ||
          response?.data ||
          response?.products ||
          [];

        setProducts(Array.isArray(productData) ? productData : []);
      } catch (error) {
        console.error("Ingredient products error:", error);
        toast.error("Unable to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const ingredientProducts = useMemo(() => {
    return products.filter((product) => matchesIngredient(product, slug));
  }, [products, slug]);

  if (!ingredient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7EF]">
        <div className="text-center">
          <h1 className="font-serif text-5xl text-[#102819]">
            Ingredient not found
          </h1>
          <Link to="/shop" className="mt-6 inline-block text-[#718B50]">
            Explore the collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="overflow-hidden bg-[#F8F7EF] text-[#102819]">

      {/* BREADCRUMB */}
      <div className="px-6 pt-8 md:px-12">
        <div className="mx-auto max-w-7xl text-[10px] uppercase tracking-[0.2em] text-[#829078]">
          <Link to="/" className="transition hover:text-[#102819]">
            Home
          </Link>
          <span className="mx-3">/</span>
          <Link to="/shop" className="transition hover:text-[#102819]">
            Shop
          </Link>
          <span className="mx-3">/</span>
          <span className="text-[#102819]">{ingredient.name}</span>
        </div>
      </div>

      {/* EDITORIAL HERO */}
      <section className="px-6 pb-20 pt-10 md:px-12 md:pb-28 md:pt-16">
        <div className="mx-auto max-w-7xl">

          <div
            className="relative grid min-h-[520px] overflow-hidden md:min-h-[680px] md:grid-cols-2"
            style={{ backgroundColor: ingredient.color }}
          >
            {/* TEXT */}
            <div className="relative z-10 flex flex-col justify-center px-8 py-16 md:px-16 md:py-24">
              <div className="flex items-center gap-3">
                <FiShoppingBag className="text-[#718B50]" />
                <span className="text-[10px] uppercase tracking-[0.35em] text-[#718B50]">
                  The ingredient journal
                </span>
              </div>

              <p className="mt-12 font-serif text-xl italic text-[#718B50] md:text-2xl">
                {ingredient.botanical}
              </p>

              <h1 className="mt-4 max-w-xl font-serif text-6xl leading-[0.95] tracking-tight md:text-8xl">
                {ingredient.name}
              </h1>

              <h2 className="mt-8 max-w-md text-sm font-medium tracking-wide md:text-base">
                {ingredient.subtitle}
              </h2>

              <p className="mt-5 max-w-md text-sm leading-8 text-[#53634D]">
                {ingredient.description}
              </p>

              <a
                href="#collection"
                className="mt-10 inline-flex w-fit items-center gap-4 border-b border-[#102819] pb-3 text-xs uppercase tracking-[0.2em] transition hover:gap-6"
              >
                Discover the collection
                <FiArrowRight />
              </a>

              <div className="mt-16 flex items-center gap-4">
                <div className="h-px w-12 bg-[#718B50]" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                  Naturally inspired
                </span>
              </div>
            </div>

            {/* IMAGE */}
            <div className="relative min-h-[400px] md:min-h-full">
              <img
                src={ingredient.image}
                alt={ingredient.name}
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

              <div className="absolute bottom-8 left-8 right-8 md:bottom-12 md:left-12">
                <div className="inline-block border border-white/50 bg-white/10 px-5 py-4 backdrop-blur-md">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white">
                    Nivioma botanical edit
                  </p>
                  <p className="mt-2 font-serif text-2xl text-white">
                    Inspired by nature.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* MINI INTRO */}
          <div className="grid gap-8 border-b border-[#DCE1D5] py-12 md:grid-cols-3 md:py-16">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                Our philosophy
              </span>
            </div>

            <p className="font-serif text-2xl leading-relaxed md:col-span-2 md:text-3xl">
              Skincare inspired by the earth, thoughtfully crafted for your
              everyday ritual.
            </p>
          </div>
        </div>
      </section>

      {/* COLLECTION */}
      <section id="collection" className="px-6 pb-24 md:px-12 md:pb-32">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#718B50]">
                Explore botanical skincare
              </p>

              <h2 className="mt-5 font-serif text-5xl md:text-6xl">
                The {ingredient.name} edit
              </h2>
            </div>

            <div className="text-xs tracking-wide text-[#718B50]">
              {ingredientProducts.length} products
            </div>
          </div>

          {/* PRODUCT GRID */}
          {loading ? (
            <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[3/4] bg-[#EAEDE1]" />
                  <div className="mt-4 h-4 w-3/4 bg-[#EAEDE1]" />
                  <div className="mt-3 h-4 w-1/3 bg-[#EAEDE1]" />
                </div>
              ))}
            </div>
          ) : ingredientProducts.length > 0 ? (
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">

              {ingredientProducts.map((product, index) => (
                <Link
                  key={product._id}
                  to={`/product/${product.slug}`}
                  className="group"
                >
                  <div className="relative overflow-hidden bg-[#EAEDE1]">
                    <div className="aspect-[3/4] overflow-hidden">
                      <img
                        src={getImage(product.images || product.image)}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.png";
                        }}
                      />
                    </div>

                    {/* PRODUCT NUMBER */}
                    <div className="absolute left-4 top-4">
                      <span className="bg-[#F8F7EF]/90 px-3 py-2 text-[9px] tracking-[0.2em]">
                        0{index + 1}
                      </span>
                    </div>

                    {/* QUICK VIEW ICON */}
                    <div className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F7EF] transition duration-300 group-hover:bg-[#102819] group-hover:text-white">
                      <FiArrowUpRight size={18} />
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-sm font-medium leading-6 text-[#102819]">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm text-[#718B50]">
                      {formatPrice(product.price)}
                    </p>

                    <div className="mt-4 flex items-center gap-2">
                      <div className="h-px w-5 bg-[#718B50] transition-all group-hover:w-10" />
                      <span className="text-[9px] uppercase tracking-[0.2em] text-[#718B50]">
                        Discover
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-16 border border-[#DCE1D5] px-6 py-24 text-center">
              <FiShoppingBag className="mx-auto text-[#718B50]" size={30} />

              <h3 className="mt-6 font-serif text-4xl">
                A collection in the making
              </h3>

              <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#687565]">
                Our {ingredient.name} collection is being curated. Discover the
                rest of our botanical skincare in the meantime.
              </p>

              <Link
                to="/shop"
                className="mt-8 inline-flex items-center gap-3 border-b border-[#102819] pb-3 text-xs uppercase tracking-[0.2em]"
              >
                Explore all products
                <FiArrowUpRight />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* BOTANICAL FOOTER BANNER */}
      <section className="relative overflow-hidden bg-[#102819] px-6 py-24 text-[#F8F7EF] md:px-12 md:py-36">
        <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-28 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl">
          <p className="text-[10px] uppercase tracking-[0.4em] text-[#A3B878]">
            A ritual rooted in nature
          </p>

          <h2 className="mt-8 max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
            Your skin deserves a little more nature.
          </h2>

          <p className="mt-6 max-w-lg text-sm leading-8 text-[#D5DDCE]">
            Thoughtful ingredients. Simple rituals. A more mindful approach to
            everyday skincare.
          </p>

          <Link
            to="/shop"
            className="mt-10 inline-flex items-center gap-4 border border-[#D5DDCE] px-8 py-4 text-xs uppercase tracking-[0.2em] transition hover:bg-[#F8F7EF] hover:text-[#102819]"
          >
            Shop the collection
            <FiArrowUpRight />
          </Link>
        </div>
      </section>

    </main>
  );
};

export default IngredientPage;