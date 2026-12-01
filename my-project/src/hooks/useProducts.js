import { useEffect, useState } from "react";
import { getProducts } from "../data/products";

const useProducts = (params = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProducts(params);

        console.log("Products API response:", response);

        const productData = response?.data;

        if (!cancelled) {
          setProducts(
            Array.isArray(productData) ? productData : []
          );
        }
      } catch (err) {
        console.error("Products API error:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load products."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(params)]);

  return { products, loading, error };
};

export default useProducts;