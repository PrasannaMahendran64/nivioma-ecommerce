
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

const Layout = () => {
  const { pathname } = useLocation();

  // Home page check
  const isHomePage = pathname === "/";

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F7EF]">
      {/* Navbar */}
      <Navbar />

      {/* Main content */}
      <main className="flex-1">
        {/* Home page: no top spacing */}
        {/* Other pages: spacing for fixed navbar */}
        {!isHomePage && (
          <div className="h-[120px] md:h-[145px]" />
        )}

        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
