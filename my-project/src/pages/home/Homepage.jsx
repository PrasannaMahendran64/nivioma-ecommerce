
import HeroSection from "../../Components/home/HeroSection";
import ShopProducts from "../shop/ShopProducts";
import ShopByCategory from "../../Components/home/ShopByCategory";
import BrandExperiencePage from "../brand/BrandExperiencePage";

const HomePage = () => {
  return (
    <section className="hero">
      <HeroSection/>
      <ShopByCategory/>
      <ShopProducts/>
      <BrandExperiencePage/>
    </section>
  );
};

export default HomePage;