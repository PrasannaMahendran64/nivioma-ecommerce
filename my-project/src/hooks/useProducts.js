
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

        // Supports common API response formats
        const productData =
          response.data?.products ??
          response.data?.data ??
          response.data ??
          response.products ??
          [];

        if (!cancelled) {
          setProducts(
            Array.isArray(productData) ? productData : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load products."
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
