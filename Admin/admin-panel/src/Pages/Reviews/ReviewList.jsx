
import { useEffect, useState } from "react";

import {
  Search,
  Star,
  MessageSquare,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  User,
} from "lucide-react";

import {
  getAllReviews,
  updateReviewStatus,
  deleteReview,
} from "../../Services/reviewApi";
import { getImageUrl } from "../../utils/constants";

const ReviewList = () => {
  const [reviews, setReviews] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const limit = 10;

  const fetchReviews = async () => {
    try {
      setLoading(true);

      const response = await getAllReviews({
        search,
        status,
        page,
        limit,
      });

      const list = response.reviews || [];

      setReviews(list);
      setTotalPages(response.pagination?.totalPages || 1);

      // Current-page counts; global statistics can be added separately.
      setStats({
        total: response.pagination?.totalReviews || 0,
        pending: list.filter((r) => r.status === "pending").length,
        approved: list.filter((r) => r.status === "approved").length,
        rejected: list.filter((r) => r.status === "rejected").length,
      });
    } catch (error) {
      console.error("Fetch reviews error:", error);
      alert(
        error.response?.data?.message ||
          "Failed to load reviews"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [search, status, page]);

  const handleStatusUpdate = async (review, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} this review?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(review._id);

      await updateReviewStatus(review._id, newStatus);

      await fetchReviews();
    } catch (error) {
      console.error("Review status update error:", error);
      alert(
        error.response?.data?.message ||
          "Failed to update review"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (review) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    try {
      setUpdatingId(review._id);

      await deleteReview(review._id);

      await fetchReviews();
    } catch (error) {
      console.error("Delete review error:", error);
      alert(
        error.response?.data?.message ||
          "Failed to delete review"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderStars = (rating) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-gray-200"
          }
        />
      ))}
      <span className="ml-1 text-xs text-gray-500">
        ({rating}/5)
      </span>
    </div>
  );

  const statusStyle = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-600",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#173D2A]">
            Reviews Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage customer feedback and product ratings.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Reviews"
          value={stats.total}
          icon={<MessageSquare size={21} />}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon={<Clock size={21} />}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Approved"
          value={stats.approved}
          icon={<CheckCircle size={21} />}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={<XCircle size={21} />}
          color="bg-red-50 text-red-600"
        />
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search customer, product or review..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#315E40] text-sm"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#315E40] text-sm bg-white"
          >
            <option value="all">All Reviews</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#173D2A]">
            Customer Reviews
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {stats.total} reviews found
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquare
              size={35}
              className="mx-auto text-gray-300 mb-3"
            />
            <p className="font-medium text-gray-600">
              No reviews found
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Customer reviews will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="p-5 hover:bg-gray-50/60 transition"
                >
                  <div className="flex flex-col lg:flex-row gap-5">
                    {/* Product Image */}
                    <div className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                      {review.product?.images?.[0] ? (
                        <img
                          src={getImageUrl(review.product.images[0])}
                          alt={review.product?.name || "Product"}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder.png";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package size={25} />
                        </div>
                      )}
                    </div>

                    {/* Review Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {review.product?.name || "Product unavailable"}
                          </p>

                          <div className="mt-2">
                            {renderStars(review.rating)}
                          </div>

                          {review.title && (
                            <h3 className="font-semibold text-gray-700 mt-3">
                              {review.title}
                            </h3>
                          )}

                          <p className="text-sm text-gray-600 mt-2 leading-6 whitespace-pre-wrap">
                            {review.comment}
                          </p>
                        </div>

                        <span
                          className={`self-start px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusStyle[review.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {review.status}
                        </span>
                      </div>

                      {/* Customer Details */}
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <User size={14} />
                          {review.user?.userName || "Unknown customer"}
                        </span>

                        <span>
                          {review.user?.email || "Email unavailable"}
                        </span>

                        <span>
                          {formatDate(review.createdAt)}
                        </span>
                      </div>

                      {/* Admin Note */}
                      {review.adminNote && (
                        <p className="mt-3 text-xs text-gray-500">
                          Admin note: {review.adminNote}
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 mt-4">
                        {review.status !== "approved" && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(review, "approved")
                            }
                            disabled={updatingId === review._id}
                            className="px-3 py-2 rounded-lg bg-green-50 text-green-700 text-xs font-semibold hover:bg-green-100 disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}

                        {review.status !== "rejected" && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(review, "rejected")
                            }
                            disabled={updatingId === review._id}
                            className="px-3 py-2 rounded-lg bg-orange-50 text-orange-700 text-xs font-semibold hover:bg-orange-100 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(review)}
                          disabled={updatingId === review._id}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="text-sm font-medium text-gray-700">
                  {page}
                </span>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-[#173D2A] mt-2">
          {value}
        </h3>
      </div>

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

export default ReviewList;
