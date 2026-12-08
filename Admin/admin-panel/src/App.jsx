
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AdminProvider } from "./Context/AdminContext";

import ProtectedRoute from "./Routes/ProtectedRoute";
import GuestRoute from "./Routes/GuestRoute";

import AdminLayout from "./Layouts/AdminLayout";
import Login from "./Pages/Auth/Login";
import Dashboard from "./Pages/Dashboard/Dashboard";

// Product Management Pages
import ProductList from "./Pages/Products/ProductList";
import AddProduct from "./Pages/Products/AddProduct";
import EditProduct from "./Pages/Products/EditProduct";

import CategoryList from "./Pages/Categories/CategoryList";

import OrderList from "./Pages/Orders/OrderList";
import OrderDetails from "./Pages/Orders/OrderDetails";
import CustomerList from "./Pages/Customers/CustomerList";
import CustomerDetails from "./Pages/Customers/CustomerDetails";
import ReviewList from "./Pages/Reviews/ReviewList";
import Settings from "./Pages/Settings/Settings";

const Placeholder = ({ title }) => (
  <div className="rounded-2xl bg-white p-8 shadow-sm">
    <h1 className="text-2xl font-semibold text-[#173d2b]">
      {title}
    </h1>

    <p className="mt-2 text-gray-500">
      This module will be developed in the next stages.
    </p>
  </div>
);

function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <Routes>

          {/* Guest Routes */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>

              <Route index element={<Dashboard />} />

              {/* Product Management */}
              <Route path="products" element={<ProductList />} />
              <Route path="products/add" element={<AddProduct />} />
              <Route path="products/edit/:id" element={<EditProduct />} />


              <Route path="categories" element={<CategoryList />} />

              <Route path="orders" element={<OrderList />} />
              <Route path="orders/:id" element={<OrderDetails />} />
              <Route path="customers" element={<CustomerList />} />
              <Route path="customers/:id" element={<CustomerDetails />} />
              <Route path="reviews" element={<ReviewList />} />
              <Route path="settings" element={<Settings />} />
              <Route path="settings" element={<Settings />} />

            </Route>
          </Route>

          {/* Default Routes */}
          <Route
            path="/"
            element={<Navigate to="/admin" replace />}
          />

          <Route
            path="*"
            element={<Navigate to="/admin" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AdminProvider>
  );
}

export default App;
