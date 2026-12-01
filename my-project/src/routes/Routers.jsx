import { Route, Routes } from "react-router-dom";

import Layout from "../layouts/Layout";
import HomePage from "../pages/home/Homepage";


import ShopByCategory from "../Components/home/ShopByCategory";
import ProductDetails from ".././Components/product/ProductDetails";

import SignupPage from ".././pages/auth/SignupPage";
import LoginPage from ".././pages/auth/LoginPage";


import Checkout from "../pages/checkout/Checkout";
import OrderSuccess from "../pages/checkout/OrderSuccess";

// Protected route
import ProtectedRoute from "./ProtectedRoute";
import IngredientPage from "../pages/shop/IngredientPage";
import TrackOrder from "../pages/account/TrackOrder";
import MyAccount from "../pages/account/MyAccount";
import SkinDiscovery from "../pages/skin-discovery/SkinDiscovery";
import BlogPage from "../pages/information/BlogPage";
import ContactPage from "../pages/information/ContactPage";
import HelpSupportPage from "../pages/information/HelpSupportPage";
import DistributorPage from "../pages/information/DistributorPage";
import AllProducts from "../pages/shop/AllProducts";


const Routers = () => {
  return (
    <>
      

      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public Routes */}
          <Route index element={<HomePage />} />
          <Route path="all-products" element={<AllProducts/>} />
          <Route path="category/:category" element={<ShopByCategory/>} />
          <Route path="product/:slug" element={<ProductDetails />} />
          <Route path="/ingredients/:slug" element={<IngredientPage/>}/>
          <Route path="signup" element={<SignupPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="/track-order" element={<TrackOrder/>} />
          <Route path="/my-account" element={<MyAccount/>} />
          <Route path="/skin-discovery"element={<SkinDiscovery/>}/>
          <Route path="/blog" element={<BlogPage/>} />
<Route path="/contact" element={<ContactPage/>} />
<Route path="/help-support" element={<HelpSupportPage/>} />
<Route path="/become-a-distributor" element={<DistributorPage/>} />
         

          {/* Protected Shopping Routes */}
          <Route element={<ProtectedRoute />}>
           
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success/:orderId" element={<OrderSuccess />} />
            
          </Route>
        </Route>
      </Routes>
    </>
  );
};

export default Routers;