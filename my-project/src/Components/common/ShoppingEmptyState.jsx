import { Link } from "react-router-dom";
import { Leaf } from "lucide-react";

const ShoppingEmptyState = ({
  title = "Nothing here yet",
  description = "Discover products designed for your natural skincare ritual.",
  buttonText = "Explore products",
  link = "/shop",
}) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">

      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#EAEDE1] text-[#718B50]">
        <Leaf size={42} strokeWidth={1.4} />
      </div>

      <h2 className="mb-3 font-serif text-3xl text-[#102819]">
        {title}
      </h2>

      <p className="mb-8 max-w-md text-sm leading-7 text-gray-500">
        {description}
      </p>

      <Link
        to={link}
        className="rounded-full bg-[#102819] px-8 py-3 text-sm text-[#F8F7EF] transition-all duration-300 hover:bg-[#718B50]"
      >
        {buttonText}
      </Link>

    </div>
  );
};

export default ShoppingEmptyState;