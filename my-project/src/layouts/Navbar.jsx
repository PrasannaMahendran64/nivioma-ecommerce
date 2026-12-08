
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { getCategories } from "../services/categoryApi";

import {
  FiUser,
  FiHeart,
  FiShoppingBag,
  FiPackage,
  FiHeadphones,
  FiMapPin,
  FiSettings,
  FiSearch,
  FiMenu,
  FiX,
  FiGift,
  FiPercent,
  FiDroplet,
  FiSmile,
  FiLayers,
  FiArrowRight,
  FiLogOut,
  FiChevronDown,
  FiChevronRight,
  FiArrowUpRight,
} from "react-icons/fi";

import CartDrawer from "../pages/shopping/Cart";
import WishlistDrawer from "../pages/shopping/Wishlist";
import { API_URL } from "../utils/constants";

const Navbar = () => {
   const { pathname } = useLocation();
  const isHomePage = pathname === "/";
  const navigate = useNavigate();
const [categories, setCategories] = useState([]);
   const [scrolled, setScrolled] = useState(false);

  // =========================
  // SCROLL EFFECT
  // =========================
useEffect(() => {
  const fetchCategories = async () => {
    try {
      const response = await getCategories();

      const categoryList = Array.isArray(response)
        ? response
        : Array.isArray(response.data)
          ? response.data
          : response.categories ||
            response.data?.categories ||
            [];

      setCategories(
        categoryList.filter(
          (category) => category.isActive !== false
        )
      );
    } catch (error) {
      console.error("Navbar categories error:", error);
    }
  };

  fetchCategories();
}, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navbarBg = !isHomePage || scrolled;

  // =========================
  // STATES
  // =========================

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);


  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [activeMegaMenu, setActiveMegaMenu] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  const isLoggedIn = Boolean(token);

  const firstName = (
    user?.userName ||
    user?.name ||
    "Beautiful"
  ).split(" ")[0];

  // =========================
  // CART & WISHLIST COUNTS
  // =========================

  const fetchCounts = async () => {
    try {
      const currentToken = localStorage.getItem("token");

      if (!currentToken) {
        setCartCount(0);
        setWishlistCount(0);
        return;
      }

      const headers = {
        Authorization: `Bearer ${currentToken}`,
      };

      // CART
      const cartResponse = await fetch(`${API_URL}/cart`, {
        headers,
      });

      if (cartResponse.ok) {
        const cartData = await cartResponse.json();

        const cartItems =
          cartData.cart?.items ||
          cartData.items ||
          [];

        const count = cartItems.reduce(
          (total, item) =>
            total + Number(item.quantity || 0),
          0
        );

        setCartCount(count);
      }

      // WISHLIST
      const wishlistResponse = await fetch(
        `${API_URL}/wishlist`,
        { headers }
      );

      if (wishlistResponse.ok) {
        const wishlistData = await wishlistResponse.json();

        const wishlistItems =
          wishlistData.wishlist?.items ||
          wishlistData.items ||
          wishlistData.wishlist ||
          [];

        setWishlistCount(wishlistItems.length);
      }
    } catch (error) {
      console.error("Navbar count error:", error);
    }
  };

  // =========================
  // AUTHENTICATION SYNC
  // =========================

  useEffect(() => {
    fetchCounts();

    const handleAuthChange = () => {
      setToken(localStorage.getItem("token"));

      try {
        setUser(
          JSON.parse(localStorage.getItem("user")) || null
        );
      } catch {
        setUser(null);
      }

      fetchCounts();
    };

    window.addEventListener("cartUpdated", fetchCounts);
    window.addEventListener("wishlistUpdated", fetchCounts);
    window.addEventListener("authChange", handleAuthChange);

    return () => {
      window.removeEventListener("cartUpdated", fetchCounts);
      window.removeEventListener("wishlistUpdated", fetchCounts);
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, []);

  // =========================
  // ESCAPE KEY
  // =========================

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setWishlistOpen(false);
        setAccountOpen(false);
        setActiveMegaMenu("");
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);

    setCartCount(0);
    setWishlistCount(0);

    setAccountOpen(false);
    setMobileMenuOpen(false);
    setActiveMegaMenu("");

    window.dispatchEvent(new Event("authChange"));

    navigate("/");
  };

  // =========================
  // SEARCH
  // =========================

  const handleSearch = (e) => {
    e.preventDefault();

    if (!search.trim()) return;

    navigate(`/shop?search=${encodeURIComponent(search.trim())}`);

    setSearch("");
    setMobileMenuOpen(false);
    setActiveMegaMenu("");
  };

  // =========================
  // NAVIGATION LINKS
  // =========================

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Combos", path: "/combos", menu: "combos" },
    { name: "Offers", path: "/offers", menu: "offers" },
    {
      name: "Ingredient",
      path: "/ingredients",
      menu: "ingredients",
    },
    {
  name: "All Products",
  path: "/all-products",
},
    {
  name: "Skin Discovery",
  path: "/skin-discovery",
},
    { name: "Track My Order", path: "/track-order" },
    { name: "Blog", path: "/blog" },
  ];

  // =========================
  // ACCOUNT LINKS
  // =========================

  const accountLinks = [
    { name: "My Account", path: "/my-account", icon: FiUser },
    { name: "Track Order", path: "/track-order", icon: FiMapPin },
    { name: "Contact Us", path: "/contact", icon: FiHeadphones },
    { name: "Help & Support", path: "/help-support", icon: FiSettings },
  ];

  // =========================
  // COMBO ITEMS
  // =========================

  const comboItems = categories.map((category) => {
  const slug = category.slug?.toLowerCase();

  const comboConfig = {
    "gift-sets": {
      name: "Family Kit",
      desc: "Everyday care for the family",
      icon: FiUser,
    },
    "hair-care": {
      name: "Hair Combo",
      desc: "A nourishing haircare routine",
      icon: FiDroplet,
    },
    "face-care": {
      name: "Face Combo",
      desc: "Your daily natural glow routine",
      icon: FiSmile,
    },
    "kids-care": {
      name: "Kids Combo",
      desc: "Gentle everyday care for kids",
      icon: FiSmile,
    },
  };

  const config = comboConfig[slug];

  if (!config) return null;

  return {
    ...config,
    path: `/all-products?category=${encodeURIComponent(category.slug)}`,
  };
}).filter(Boolean);

  // =========================
  // OFFER ITEMS
  // =========================

  const offerItems = categories.map((category) => ({
  name: category.name,
  desc: `Explore ${category.name} products`,
  icon: FiLayers,
  path: `/all-products?category=${encodeURIComponent(category.slug)}`,
}));

  // =========================
  // INGREDIENT ITEMS
  // =========================

  const ingredientItems = [
    {
      name: "Fenugreek",
      icon: FiLayers,
      path: "/ingredients/fenugreek",
    },
    {
      name: "Potato",
      icon: FiDroplet,
      path: "/ingredients/potato",
    },
    {
      name: "Clitoria Flower",
      icon: FiHeart,
      path: "/ingredients/clitoria-flower",
    },
    {
      name: "Quinoa",
      icon: FiLayers,
      path: "/ingredients/quinoa",
    },
    {
      name: "Camel Milk",
      icon: FiDroplet,
      path: "/ingredients/camel-milk",
    },
    {
      name: "Chia Seed",
      icon: FiHeart,
      path: "/ingredients/chia-seed",
    },
  ];

  // =========================
  // MEGA MENU DATA
  // =========================

  const megaMenuData = {
    combos: {
      title: "Shop by Combo",
      subtitle: "Nivioma Combos",
      heading: "Complete care, thoughtfully paired.",
      description:
        "Discover carefully curated skincare and haircare sets for your everyday routine.",
      button: "Explore Combos",
      path: "/all-products",
      icon: FiGift,
      items: comboItems,
    },

    offers: {
      title: "Shop Offers",
      subtitle: "Nivioma Special",
      heading: "Beautiful care, better choices.",
      description:
        "Explore our collections and discover your everyday beauty essentials.",
      button: "Explore Offers",
      path: "/all-products",
      icon: FiPercent,
      items: offerItems,
    },

    ingredients: {
      title: "Shop by Ingredient",
      subtitle: "Natural Goodness",
      heading: "Nature's finest ingredients.",
      description:
        "Discover the natural goodness behind your everyday Nivioma care.",
      button: "Explore Ingredients",
      path: "/ingredients",
      icon: FiHeart,
      items: ingredientItems,
    },
  };

  // =========================
  // MEGA MENU COMPONENT
  // =========================

  const renderMegaMenu = (menuKey) => {
    const menu = megaMenuData[menuKey];

    if (!menu) return null;

    const MenuIcon = menu.icon;

    return (
      <div
        className={`absolute left-1/2 top-full z-[120] w-[650px] -translate-x-1/2 pt-3 transition-all duration-300 ${
          activeMegaMenu === menuKey
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="grid grid-cols-[1fr_1.25fr] overflow-hidden rounded-2xl border border-white/50 bg-white/90 p-3 text-[#26392b] shadow-[0_20px_60px_rgba(0,0,0,0.16)] backdrop-blur-2xl">

          {/* FEATURE PANEL */}

          <div className="relative flex min-h-[285px] flex-col justify-between overflow-hidden rounded-xl bg-[#183523] p-6 text-white">

            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />

            <div className="absolute -bottom-16 -right-8 h-48 w-48 rounded-full bg-[#789653]/20 blur-2xl" />

            <div className="relative">
              <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                <MenuIcon size={22} />
              </span>

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c7d9a5]">
                {menu.subtitle}
              </p>

              <h3 className="mt-3 font-serif text-3xl leading-tight">
                {menu.heading}
              </h3>

              <p className="mt-3 max-w-[210px] text-xs leading-6 text-white/65">
                {menu.description}
              </p>
            </div>

            <Link
              to={menu.path}
              onClick={() => setActiveMegaMenu("")}
              className="relative mt-6 inline-flex w-fit items-center gap-3 rounded-full bg-[#d5e4b8] px-5 py-3 text-xs font-semibold text-[#183523] transition-all hover:bg-white"
            >
              {menu.button}
              <FiArrowUpRight size={16} />
            </Link>
          </div>

          {/* CATEGORY PANEL */}

          <div className="px-5 py-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#789653]">
                  Discover
                </p>

                <h3 className="mt-1 font-serif text-2xl text-[#183523]">
                  {menu.title}
                </h3>
              </div>

              <MenuIcon size={23} className="text-[#789653]" />
            </div>

            <div className="space-y-1">
              {menu.items.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setActiveMegaMenu("")}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-300 hover:bg-[#789653]/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#789653]/10 text-[#789653] transition-all group-hover:bg-[#183523] group-hover:text-white">
                      <Icon size={19} />
                    </span>

                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-[#26392b]">
                        {item.name}
                      </span>

                      {item.desc && (
                        <span className="mt-1 block text-[11px] text-gray-500">
                          {item.desc}
                        </span>
                      )}
                    </span>

                    <FiArrowUpRight
                      size={16}
                      className="text-gray-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#789653]"
                    />
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 border-t border-[#183523]/10 pt-3">
              <Link
                to={menu.path}
                onClick={() => setActiveMegaMenu("")}
                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#789653] transition-colors hover:text-[#183523]"
              >
                View All
                <FiArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // =========================
// ACCOUNT LINK COMPONENT
// =========================

const renderAccountLink = (item) => {
  const Icon = item.icon;

  const descriptions = {
    "My Account": "Manage your profile",
    "Track Order": "Track your delivery",
    "Contact Us": "Get in touch",
    "Help & Support": "We're here to help",
  };

  return (
    <Link
      key={item.name}
      to={item.path}
      onClick={() => setAccountOpen(false)}
      className="group flex items-center gap-3 rounded-xl p-3 transition-all duration-300 hover:bg-[#E8EFD2]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F5EB] text-[#456B2B] transition-all duration-300 group-hover:bg-[#183523] group-hover:text-white">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#183523]">
          {item.name}
        </p>

        <p className="mt-1 text-[11px] text-gray-500">
          {descriptions[item.name]}
        </p>
      </div>

      <FiArrowUpRight
        size={16}
        className="text-gray-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#456B2B]"
      />
    </Link>
  );
};

  // =========================
  // RENDER
  // =========================

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-all duration-500 ${
  navbarBg
    ? "bg-[#102819] text-[#F8F7EF] shadow-sm"
    : "bg-transparent text-white"
}`}
      >
        {/* TOP NAVBAR */}

        <div className="mx-auto flex h-[82px] max-w-[1600px] items-center gap-5 px-5 sm:px-8 lg:px-12">

          {/* LOGO */}

          <Link to="/" className="flex min-w-fit items-center">
            <img
              src="/Nivioma-logo1.png"
              className="h-20 w-auto object-contain"
              alt="Nivioma - Beauty Redefined"
            />
          </Link>

          {/* DESKTOP SEARCH */}

          <form
            onSubmit={handleSearch}
            className="mx-auto hidden max-w-[650px] flex-1 md:flex"
          >
            <div
              className={`flex h-[48px] w-full items-center gap-3 rounded-full border px-5 transition-all duration-300 ${
                scrolled
                  ? "border-white/20 bg-white/10"
                  : "border-white/20 bg-white/10"
              }`}
            >
              <FiSearch className="shrink-0 text-xl opacity-60" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for products, ingredients..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/60"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs opacity-60 hover:opacity-100"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {/* RIGHT ACTIONS */}

          <div className="flex items-center gap-4 sm:gap-6">

            {/* ACCOUNT DESKTOP */}

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="flex items-center gap-2 transition hover:text-[#D5E4B8]"
              >
                <FiUser className="text-xl" />

                {isLoggedIn && (
                  <span className="hidden lg:block text-xs">
                    {firstName}
                  </span>
                )}

                <FiChevronDown
                  className={`text-xs transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
  <div className="absolute right-0 top-full z-[150] mt-4 w-[330px] overflow-hidden rounded-2xl border border-[#E7EBDD] bg-white text-[#183523] shadow-[0_20px_60px_rgba(0,0,0,0.15)]">

    {/* ACCOUNT HEADER */}
    <div className="relative overflow-hidden bg-[#183523] p-5 text-white">

      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full border border-white/10" />
      <div className="absolute -bottom-12 -right-5 h-32 w-32 rounded-full bg-[#789653]/20 blur-2xl" />

      <div className="relative flex items-center gap-4">

        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-[#D5E4B8] text-[#183523]">
          <FiUser size={24} />
        </div>

        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[3px] text-[#D5E4B8]">
            Nivioma Account
          </p>

          <h3 className="mt-1 truncate font-serif text-xl">
            {isLoggedIn
              ? `Hello, ${firstName}`
              : "Welcome"}
          </h3>

          <p className="mt-1 text-xs text-white/60">
            {isLoggedIn
              ? "Your personal beauty space"
              : "Sign in to explore your account"}
          </p>
        </div>

      </div>
    </div>

    {/* LOGGED IN */}
    {isLoggedIn ? (
      <div className="p-3">

        <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[2px] text-[#789653]">
          Your Account
        </p>

        <div className="space-y-1">
          {accountLinks.map(renderAccountLink)}
        </div>

        {/* DISTRIBUTOR */}
        <Link
          to="become-a-distributor"
          onClick={() => setAccountOpen(false)}
          className="group mt-2 flex items-center gap-3 rounded-xl p-3 transition-all hover:bg-[#E8EFD2]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F5EB] text-[#456B2B] transition group-hover:bg-[#183523] group-hover:text-white">
            <FiLayers size={18} />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-[#183523]">
              Become a Distributor
            </p>
            <p className="mt-1 text-[11px] text-gray-500">
              Grow with Nivioma
            </p>
          </div>

          <FiArrowUpRight className="text-gray-400 transition group-hover:text-[#456B2B]" />
        </Link>

        {/* LOGOUT */}
        <div className="mt-3 border-t border-gray-100 pt-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <FiLogOut size={18} />
            Logout
          </button>
        </div>

      </div>
    ) : (
      /* GUEST */
      <div className="p-5">

        <p className="mb-4 text-sm leading-6 text-gray-500">
          Sign in to manage your orders, wishlist and personal information.
        </p>

        <Link
          to="/login"
          onClick={() => setAccountOpen(false)}
          className="block rounded-full bg-[#183523] px-5 py-3 text-center text-xs font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#456B2B]"
        >
          Login
        </Link>

        <Link
          to="/signup"
          onClick={() => setAccountOpen(false)}
          className="mt-3 block rounded-full border border-[#183523]/20 px-5 py-3 text-center text-xs font-semibold uppercase tracking-[2px] text-[#183523] transition hover:bg-[#E8EFD2]"
        >
          Create Account
        </Link>

      </div>
    )}

  </div>
)}
            </div>

            {/* WISHLIST */}

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open wishlist"
              className="relative flex items-center justify-center transition-all duration-300 hover:text-[#D5E4B8]"
            >
              <FiHeart className="text-xl" />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D5E4B8] px-1 text-[9px] font-semibold text-[#102819]">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* CART */}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
              className="relative flex items-center justify-center transition-all duration-300 hover:text-[#D5E4B8]"
            >
              <FiShoppingBag className="text-xl" />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#D5E4B8] px-1 text-[9px] font-semibold text-[#102819]">
                  {cartCount}
                </span>
              )}
            </button>

            {/* MOBILE MENU */}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <FiX className="text-xl" />
              ) : (
                <FiMenu className="text-xl" />
              )}
            </button>
          </div>
        </div>

        {/* BOTTOM NAVIGATION */}

        <div className="hidden border-t border-white/10 md:block">
          <nav className="mx-auto flex h-[55px] max-w-[1200px] items-center justify-center gap-10 px-5">
            {navLinks.map((item) => (
              <div
                key={item.name}
                className="relative flex h-full items-center"
                onMouseEnter={() =>
                  setActiveMegaMenu(item.menu || "")
                }
                onMouseLeave={() => setActiveMegaMenu("")}
              >
                {item.menu ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMegaMenu((prev) =>
                          prev === item.menu ? "" : item.menu
                        )
                      }
                      aria-expanded={activeMegaMenu === item.menu}
                      className={`flex h-full items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${
                        activeMegaMenu === item.menu
                          ? "text-[#c7d9a5]"
                          : "hover:text-[#c7d9a5]"
                      }`}
                    >
                      {item.name}

                      <FiChevronDown
                        size={14}
                        className={`transition-transform duration-300 ${
                          activeMegaMenu === item.menu
                            ? "rotate-180"
                            : ""
                        }`}
                      />
                    </button>

                    {renderMegaMenu(item.menu)}
                  </>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `relative flex h-full items-center text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${
                        isActive
                          ? "text-[#c7d9a5]"
                          : "hover:text-[#c7d9a5]"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* MOBILE MENU */}

        <div
          className={`overflow-hidden border-t border-white/10 bg-[#102819] transition-all duration-300 md:hidden ${
            mobileMenuOpen
              ? "max-h-[700px] opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="space-y-2 px-6 py-5">

            {/* MOBILE SEARCH */}

            <form
              onSubmit={handleSearch}
              className="mb-4 flex items-center gap-3 rounded-full border border-white/20 px-4 py-3"
            >
              <FiSearch />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/50"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs text-white/50"
                >
                  Clear
                </button>
              )}
            </form>

            {/* MOBILE LINKS */}

            {navLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveMegaMenu("");
                }}
                className="block border-b border-white/10 py-3 text-sm font-medium"
              >
                {item.name}
              </NavLink>
            ))}

            {/* MOBILE ACCOUNT */}

            <div className="border-b border-white/10 py-3">
              <button
                onClick={() => setAccountOpen((prev) => !prev)}
                className="flex w-full items-center justify-between text-sm"
              >
                {isLoggedIn
                  ? `Hello, ${firstName}`
                  : "My Account"}

                <FiChevronDown
                  className={`transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
                <div className="mt-3 space-y-3 pl-4">
                  {isLoggedIn ? (
                    <>
                      {accountLinks.map((item) => (
                        <Link
                          key={item.name}
                          to={item.path}
                          onClick={() => {
                            setAccountOpen(false);
                            setMobileMenuOpen(false);
                          }}
                          className="block text-sm text-white/70"
                        >
                          {item.name}
                        </Link>
                      ))}

                      <Link
                        to="/distributor"
                        onClick={() => {
                          setAccountOpen(false);
                          setMobileMenuOpen(false);
                        }}
                        className="block text-sm text-white/70"
                      >
                        Become a Distributor
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm text-red-300"
                      >
                        <FiLogOut />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => {
                          setAccountOpen(false);
                          setMobileMenuOpen(false);
                        }}
                        className="block text-sm text-white/70"
                      >
                        Login
                      </Link>

                      <Link
                        to="/signup"
                        onClick={() => {
                          setAccountOpen(false);
                          setMobileMenuOpen(false);
                        }}
                        className="block text-sm text-white/70"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE WISHLIST */}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setWishlistOpen(true);
              }}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 text-sm"
            >
              <FiHeart />
              Wishlist ({wishlistCount})
            </button>

            {/* MOBILE CART */}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setCartOpen(true);
              }}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 text-sm"
            >
              <FiShoppingBag />
              Cart ({cartCount})
            </button>
          </div>
        </div>
      </header>

      {/* CART DRAWER */}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
      />

      {/* WISHLIST DRAWER */}

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
      />
    </>
  );
};

export default Navbar;
