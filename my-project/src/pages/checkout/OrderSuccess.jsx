import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FiCheck, FiPackage, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";

const OrderSuccess = () => {
  const { orderId } = useParams();

  useEffect(() => {
    toast.success("Your order has been placed successfully! 🌿");
  }, [orderId]);

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F8F7EF] px-5 py-20">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[32px] bg-[#EAEDE1] px-8 py-16 text-center sm:px-16">

        {/* SUCCESS ICON */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#102819] text-[#D5E4B8]">
          <FiCheck size={35} />
        </div>

        <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
          Nivioma
        </p>

        <h1 className="mt-4 font-serif text-5xl text-[#102819]">
          Your order is blooming!
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#52634E]">
          Your payment has been verified. Thank you for choosing Nivioma.
          Your natural skincare journey continues.
        </p>

        {/* ORDER REFERENCE */}
        <div className="mt-8 rounded-2xl bg-white p-5 text-left">
          <div className="flex items-start gap-4">
            <FiPackage size={22} className="mt-1 text-[#718B50]" />

            <div>
              <p className="text-xs text-gray-500">
                Order reference
              </p>

              <p className="mt-2 break-all text-sm font-semibold text-[#102819]">
                {orderId}
              </p>
            </div>
          </div>
        </div>

        {/* VIEW ORDERS */}
        <Link
          to="/orders"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#102819] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#718B50]"
        >
          View my orders
          <FiArrowRight />
        </Link>

        {/* CONTINUE SHOPPING */}
        <Link
          to="/shop"
          className="mt-5 block text-sm text-[#718B50] hover:text-[#102819]"
        >
          Continue shopping
        </Link>
      </div>
    </section>
  );
};

export default OrderSuccess;