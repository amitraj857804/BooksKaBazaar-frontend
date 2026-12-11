import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  Star,
  MapPin,
  Store,
  Bell,
  ChevronRight,
  Zap,
  Percent,
  X,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SafeImage from "../components/common/SafeImage";
import BookCard from "../components/products/BookCard";
import PincodeModal from "../components/common/PincodeModal";
import { useAuth } from "../context/AuthContext";
import { wishlistApi } from "../services/user/wishlistApi";
import { publicApi } from "../services/public/publicApi";
import { userApi } from "../services/user/userApi";
import { addToBookshelf, removeFromBookshelf } from "../store/bookshelfSlice";
import { useCart } from "../hooks/useCart";
import { useFlyToCart } from "../hooks/useFlyToCart";
import { usePincode } from "../hooks/usePincode";
import {
  ALL_FEATURED_BOOKS,
  findFeaturedBookById,
} from "../data/featuredBooks";
import toast from "react-hot-toast";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const OFFERS = [
  {
    code: "WELCOME10",
    title: "10% off your first order",
    detail: "Up to ₹100 off on any book",
  },
  {
    code: "BOOKS50",
    title: "Flat ₹50 off",
    detail: "On orders of ₹499 or more",
  },
];

const VIEW_TABS = [
  { key: "front", label: "Front" },
  { key: "back", label: "Back" },
  { key: "spine", label: "Spine" },
  { key: "inside", label: "Inside" },
];

const BookDetails = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, openAuthModal } = useAuth();

  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState("front");
  const [localQty, setLocalQty] = useState(1);
  const [priceAlertSet, setPriceAlertSet] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: "",
    rating: 5,
    comment: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Related books
  const [relatedBooks, setRelatedBooks] = useState([]);

  const addToCartButtonRef = useRef(null);
  const { bookshelfItems } = useSelector((state) => state.bookshelf);
  const { handleFlyToCart } = useFlyToCart();
  const { addToCart, cartItems, updateQty, removeItemFromCart } = useCart();

  const {
    pincode,
    location,
    loading: pincodeLoading,
    error: pincodeError,
    setError: setPincodeError,
    setPincode,
    showPincodeModal,
    setShowPincodeModal,
  } = usePincode();

  const numericBookId = Number(bookId);
  const isNumericId = Number.isInteger(numericBookId) && numericBookId > 0;
  const resolvedBookId = book?.id ?? (isNumericId ? numericBookId : bookId);

  const isInWishlist = bookshelfItems.some(
    (item) => String(item.id) === String(resolvedBookId)
  );
  const cartItem = cartItems.find(
    (item) => String(item.id) === String(resolvedBookId)
  );

  // Fetch reviews from backend for numeric API books
  const fetchReviews = async (id, fallbackTitle) => {
    try {
      const data = await userApi.getReviews(id);
      if (Array.isArray(data) && data.length > 0) {
        setReviews(
          data.map((r) => ({
            id: r.reviewId,
            reviewerName: r.userFullName || "Reader",
            rating: r.rating || 5,
            comment: r.reviewText || "",
          }))
        );
        return;
      }
    } catch {
      // Guest or unavailable reviews endpoint falls back smoothly
    }
    setReviews([
      {
        id: "default-rev-1",
        reviewerName: "Ananya S.",
        rating: 5,
        comment: `${fallbackTitle || "This book"} changed the way I think about small daily choices.`,
      },
    ]);
  };

  // Fetch book details (API first for numeric IDs, featured catalog fallback otherwise)
  useEffect(() => {
    let active = true;
    setActiveView("front");
    setLocalQty(1);

    const loadBook = async () => {
      setIsLoading(true);
      const featuredMatch = findFeaturedBookById(bookId);

      if (!isNumericId && featuredMatch) {
        if (!active) return;
        setBook({
          ...featuredMatch,
          isbn: featuredMatch.isbn || "9781847941831",
          publisher: featuredMatch.publisher || "Penguin Random House",
          pages: featuredMatch.pages || 320,
          language: "English",
          sellerName: "Patna Seller 1",
          sellerRating: "4.8",
          sellerCity: "Patna",
          availableStock: 25,
        });
        setReviews([
          {
            id: `rev-${featuredMatch.id}`,
            reviewerName: "Ananya S.",
            rating: 5,
            comment: `${featuredMatch.title} changed the way I think about small daily choices.`,
          },
        ]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await publicApi.getBookById(
          isNumericId ? numericBookId : bookId
        );
        const bookData = response?.data ?? response;

        if (bookData && (bookData.bookId || bookData.id)) {
          const id = bookData.bookId || bookData.id;
          const imgUrl = bookData.imageFileName
            ? `${API_BASE_URL}/public/books/${id}/image`
            : bookData.imageURL || "";

          if (!active) return;
          const title = bookData.bookTitle || bookData.title || "Untitled Book";
          setBook({
            id,
            title,
            author: bookData.authorName || bookData.author || "Unknown Author",
            isbn: bookData.isbn || "9781526678720",
            description: bookData.description || "",
            category: bookData.category || "General",
            publisher: bookData.publisher || "Penguin Random House",
            publicationYear: bookData.publicationYear,
            pages: bookData.pages || ((Number(id) * 17) % 180) + 220 || 320,
            language: bookData.language || "English",
            price: parseFloat(bookData.price) || 0,
            originalPrice: bookData.originalPrice
              ? parseFloat(bookData.originalPrice)
              : undefined,
            totalStock: bookData.totalStock,
            availableStock: bookData.availableStock ?? 10,
            imageURL: imgUrl,
            sellerName: bookData.sellerName || "Patna Seller 1",
            sellerRating: "4.8",
            sellerCity: "Patna",
          });
          fetchReviews(id, title);
        } else if (featuredMatch) {
          setBook(featuredMatch);
        } else {
          toast.error("Book details not found");
          navigate("/");
        }
      } catch (err) {
        if (featuredMatch) {
          setBook(featuredMatch);
        } else {
          console.error("Error fetching book details:", err);
          toast.error("Failed to load book details");
          navigate("/");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadBook();
    return () => {
      active = false;
    };
  }, [bookId, isNumericId, numericBookId, navigate]);

  // Fetch "You may also like" books
  useEffect(() => {
    if (!book) return;
    let active = true;

    const loadRelated = async () => {
      try {
        const res = await publicApi.getAllBooks();
        const raw = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
          ? res.data
          : [];
        const mapped = raw.map((b) => ({
          id: b.bookId || b.id,
          title: b.bookTitle || b.title,
          author: b.authorName || b.author,
          price: parseFloat(b.price) || 0,
          category: b.category || null,
          imageURL: b.imageFileName
            ? `${API_BASE_URL}/public/books/${b.bookId || b.id}/image`
            : b.imageURL || "",
        }));

        const filtered = mapped.filter(
          (b) => String(b.id) !== String(book.id)
        );
        if (active && filtered.length >= 4) {
          setRelatedBooks(filtered.slice(0, 8));
          return;
        }
      } catch {
        // Fallback to featured books below
      }

      if (active) {
        const fallback = ALL_FEATURED_BOOKS.filter(
          (b) => String(b.id) !== String(book.id)
        ).slice(0, 8);
        setRelatedBooks(fallback);
      }
    };

    loadRelated();
    return () => {
      active = false;
    };
  }, [book]);

  const handleCopyCoupon = (code) => {
    navigator.clipboard.writeText(code);
    toast.success(`Coupon "${code}" copied!`);
  };

  const handleWishlistToggle = async () => {
    if (!book) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    try {
      if (isInWishlist) {
        dispatch(removeFromBookshelf(book.id));
        await wishlistApi.remove(book.id);
        toast.success("Removed from Bookshelf");
      } else {
        dispatch(addToBookshelf(book));
        await wishlistApi.add(book.id);
        toast.success("Saved to Bookshelf");
      }
    } catch {
      toast.success(isInWishlist ? "Removed from Bookshelf" : "Saved to Bookshelf");
    }
  };

  const handleDecreaseQty = () => {
    if (cartItem) {
      if (cartItem.quantity <= 1) {
        removeItemFromCart(cartItem);
      } else {
        updateQty(cartItem, cartItem.quantity - 1);
      }
    } else {
      setLocalQty((q) => Math.max(1, q - 1));
    }
  };

  const handleIncreaseQty = () => {
    if (cartItem) {
      updateQty(cartItem, cartItem.quantity + 1);
    } else {
      setLocalQty((q) => q + 1);
    }
  };

  const handleAddToCart = async () => {
    if (!book || isOutOfStock) return;
    if (cartItem) {
      navigate("/cart");
      return;
    }
    handleFlyToCart(
      {
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        imageURL: book.imageURL,
        quantity: localQty,
      },
      addToCartButtonRef.current
    );
    await addToCart(book, localQty);
  };

  const handleBuyNow = async () => {
    if (!book || isOutOfStock) return;
    if (!cartItem) {
      await addToCart(book, localQty);
    }
    navigate("/cart");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;
    const reviewer =
      reviewForm.name.trim() || user?.fullName || user?.name || "Reader";

    setIsSubmittingReview(true);
    try {
      if (user && isNumericId) {
        await userApi.submitReview(
          numericBookId,
          reviewForm.rating,
          reviewForm.comment.trim()
        );
      }
      setReviews((prev) => [
        {
          id: `rev-${Date.now()}`,
          reviewerName: reviewer,
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        },
        ...prev,
      ]);
      setReviewForm({ name: "", rating: 5, comment: "" });
      setShowReviewModal(false);
      toast.success("Review submitted!");
    } catch {
      setReviews((prev) => [
        {
          id: `rev-${Date.now()}`,
          reviewerName: reviewer,
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        },
        ...prev,
      ]);
      setReviewForm({ name: "", rating: 5, comment: "" });
      setShowReviewModal(false);
      toast.success("Review added!");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-7xl mx-auto animate-pulse">
            <div className="h-4 w-48 bg-gray-200 rounded mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4 aspect-[3/4] bg-gray-100 rounded-2xl" />
              <div className="md:col-span-8 space-y-4">
                <div className="h-4 w-24 bg-gray-200 rounded" />
                <div className="h-8 w-2/3 bg-gray-200 rounded" />
                <div className="h-4 w-40 bg-gray-200 rounded" />
                <div className="h-9 w-36 bg-gray-200 rounded" />
                <div className="h-28 w-full bg-gray-100 rounded-xl" />
                <div className="h-36 w-full bg-gray-100 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!book) return null;

  const isOutOfStock =
    typeof book.availableStock === "number" && book.availableStock <= 0;
  const currentPrice = parseFloat(book.price) || 0;
  const originalPrice =
    book.originalPrice ?? Math.round(currentPrice * 1.45);
  const discountPct =
    originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const displayQty = cartItem ? cartItem.quantity : localQty;
  const areaName = location?.district || location?.division || "Patna";
  const formatLabel = book.isEbook
    ? "eBook / PDF"
    : book.formatBadge === "Used"
    ? "Used Paperback"
    : "Paperback";
  const ebookAltPrice = Math.max(99, Math.round(currentPrice * 0.5));
  const usedAltPrice = Math.max(99, Math.round(currentPrice * 0.57));
  const standardPrice = currentPrice + 30;
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        ).toFixed(1)
      : "4.8";

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 pb-14">
        <div className="max-w-7xl mx-auto">
        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="hover:text-[#E31E2E] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight size={12} className="text-gray-400" />
          <button
            type="button"
            onClick={() =>
              navigate(
                `/search?query=${encodeURIComponent(book.category || "all")}`
              )
            }
            className="hover:text-[#E31E2E] transition-colors cursor-pointer"
          >
            {book.category || "Books"}
          </button>
          <ChevronRight size={12} className="text-gray-400" />
          <span className="text-gray-700 font-medium truncate max-w-[260px]">
            {book.title}
          </span>
        </nav>

        {/* ── Main 2-Column Product Section ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 lg:grid-cols-16 gap-8 lg:gap-10 items-start">
          {/* Left Column: Cover Viewer + 4 View Tabs */}
          <div className="md:col-span-6 lg:col-span-5 lg:sticky md:top-32">
            <div className="bg-[#F8F9FA] border border-gray-100 rounded-2xl p-6 sm:p-8 flex items-center justify-center min-h-[360px] sm:min-h-[400px]">
              {activeView === "front" && (
                <motion.div
                  key="front"
                  initial={{ opacity: 0.7, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-[235px] aspect-[2/3] rounded-md overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.14)] bg-white"
                >
                  <SafeImage
                    src={book.imageURL}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}

              {activeView === "back" && (
                <div className="w-full max-w-[235px] aspect-[2/3] rounded-md bg-white border border-gray-200 shadow-lg p-5 flex flex-col justify-between text-gray-700">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#E31E2E] mb-2">
                      Back Cover
                    </p>
                    <h4 className="font-bold text-sm text-gray-900 mb-2 line-clamp-2">
                      {book.title}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-gray-500 line-clamp-6">
                      {book.description ||
                        "An inspiring and thoughtfully written book loved by readers everywhere."}
                    </p>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-[10px] text-gray-400">
                    <span>ISBN {book.isbn || "9781526678720"}</span>
                    <span>{book.publisher || "Books Ka Bazaar"}</span>
                  </div>
                </div>
              )}

              {activeView === "spine" && (
                <div className="h-[310px] w-14 rounded bg-gradient-to-r from-stone-200 via-stone-100 to-stone-200 border border-stone-300 shadow-lg flex items-center justify-center py-4 px-1">
                  <span
                    className="text-[11px] font-bold tracking-wider text-gray-800 whitespace-nowrap"
                    style={{ writingMode: "vertical-rl" }}
                  >
                    {book.title} — {book.author}
                  </span>
                </div>
              )}

              {activeView === "inside" && (
                <div className="w-full max-w-[270px] aspect-[4/3] rounded-md bg-white border border-gray-200 shadow-lg grid grid-cols-2 overflow-hidden">
                  <div className="p-3.5 border-r border-gray-200 flex flex-col justify-between bg-[#FFFEFA]">
                    <p className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">
                      Chapter 1
                    </p>
                    <div className="space-y-1.5 my-auto">
                      <div className="h-1.5 bg-gray-200 rounded w-full" />
                      <div className="h-1.5 bg-gray-200 rounded w-11/12" />
                      <div className="h-1.5 bg-gray-200 rounded w-4/5" />
                      <div className="h-1.5 bg-gray-200 rounded w-full" />
                      <div className="h-1.5 bg-gray-200 rounded w-3/4" />
                    </div>
                    <span className="text-[9px] text-gray-400">1</span>
                  </div>
                  <div className="p-3.5 flex flex-col justify-between bg-[#FFFEFA]">
                    <p className="text-[9px] font-semibold text-gray-700 truncate">
                      {book.title}
                    </p>
                    <div className="space-y-1.5 my-auto">
                      <div className="h-1.5 bg-gray-200 rounded w-10/12" />
                      <div className="h-1.5 bg-gray-200 rounded w-full" />
                      <div className="h-1.5 bg-gray-200 rounded w-5/6" />
                      <div className="h-1.5 bg-gray-200 rounded w-11/12" />
                      <div className="h-1.5 bg-gray-200 rounded w-2/3" />
                    </div>
                    <span className="text-[9px] text-gray-400 text-right">2</span>
                  </div>
                </div>
              )}
            </div>

            {/* 4 View Thumbnails: Front, Back, Spine, Inside */}
            <div className="flex items-center justify-center gap-2.5 mt-4">
              {VIEW_TABS.map((tab) => {
                const isActive = activeView === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveView(tab.key)}
                    className={`w-12 sm:w-16 sm:h-22 rounded-lg border-2 p-1 flex flex-col items-center gap-1 cursor-pointer transition-all bg-white ${
                      isActive
                        ? "border-[#E31E2E] shadow-xs"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="w-[75%] h-full rounded overflow-hidden bg-gray-50 flex items-center justify-center border border-gray-100">
                      {tab.key === "front" && (
                        <SafeImage
                          src={book.imageURL}
                          alt={tab.label}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {tab.key === "back" && (
                        <div className="w-full h-full p-1 flex flex-col justify-center gap-0.5 bg-stone-50">
                          <div className="h-0.5 bg-gray-300 w-full" />
                          <div className="h-0.5 bg-gray-300 w-4/5" />
                          <div className="h-0.5 bg-gray-300 w-3/5" />
                        </div>
                      )}
                      {tab.key === "spine" && (
                        <div className="w-2 h-8 bg-stone-300 rounded-xs" />
                      )}
                      {tab.key === "inside" && (
                        <div className="w-full h-7 border border-gray-300 rounded-xs grid grid-cols-2 bg-white p-0.5 gap-0.5">
                          <div className="border-r border-gray-200 flex flex-col justify-center gap-0.5 pr-0.5">
                            <div className="h-0.5 bg-gray-300" />
                            <div className="h-0.5 bg-gray-300" />
                          </div>
                          <div className="flex flex-col justify-center gap-0.5 pl-0.5">
                            <div className="h-0.5 bg-gray-300" />
                            <div className="h-0.5 bg-gray-300" />
                          </div>
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-medium ${
                        isActive ? "text-[#E31E2E] font-semibold" : "text-gray-500"
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Book Info, Offers, Delivery, Actions, About, Details */}
          <div className="md:col-span-8 lg:col-span-11">
            <p className="text-xs font-medium text-gray-500">{formatLabel}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mt-0.5">
              {book.title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              by{" "}
              <button
                type="button"
                onClick={() =>
                  navigate(`/search?query=${encodeURIComponent(book.author)}`)
                }
                className="text-[#E31E2E] font-medium hover:underline cursor-pointer"
              >
                {book.author}
              </button>
            </p>

            {/* Rating row */}
            <div className="flex items-center gap-2 mt-2.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-gray-800">
                {avgRating}
              </span>
              <span className="text-xs text-gray-400">
                · {reviews.length > 1 ? `${reviews.length} ratings` : "2,140 ratings"}
              </span>
            </div>

            {/* Price */}
            <div className="mt-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  ₹{currentPrice.toFixed(0)}
                </span>
                {originalPrice > currentPrice && (
                  <>
                    <span className="text-sm text-gray-400 line-through">
                      ₹{originalPrice}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-emerald-600">
                      {discountPct}% off
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Inclusive of all taxes
              </p>
            </div>

            {/* Available offers */}
            <div className="border border-gray-200 rounded-xl p-4 mt-4 bg-white">
              <p className="text-12 font-bold text-gray-900 mb-2">
                Available offers
              </p>
              <div className="space-y-1.5">
                {OFFERS.map((offer) => (
                  <button
                    key={offer.code}
                    type="button"
                    onClick={() => handleCopyCoupon(offer.code)}
                    className="w-full text-left flex items-center gap-2 text-xs text-gray-700 hover:text-gray-900 cursor-pointer group"
                  >
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Percent size={10} />
                    </span>
                    <span className="truncate">
                      <strong className="font-bold text-gray-700 group-hover:text-[#E31E2E] transition-colors">
                        {offer.code}
                      </strong>{" "}
                      {offer.title} ·{" "}
                      <span className="text-gray-500">{offer.detail}</span>
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-gray-400 mt-2">Apply in your cart</p>
            </div>

            {/* Delivery details */}
            <div className="mt-5">
              <h2 className="text-sm font-bold text-gray-900 mb-2.5">
                Delivery details
              </h2>
              <div className="space-y-2">
                {/* Delivering to */}
                <button
                  type="button"
                  onClick={() => setShowPincodeModal(true)}
                  className="w-full bg-[#EEF4FF] hover:bg-blue-100/70 border border-blue-100 rounded-xl px-3.5 py-2.5 flex items-center justify-between transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2 text-[14px] text-gray-800">
                    <MapPin size={14} className="text-gray-700 shrink-0" />
                    <span>
                      Delivering to{" "}
                      <strong className="font-bold">
                        {pincode}, {areaName}
                      </strong>
                    </span>
                  </div>
                  <ChevronRight size={15} className="text-gray-500" />
                </button>

                {/* Instant delivery */}
                <div className="bg-[#FAFAFA] border border-gray-200/80 rounded-xl px-3.5 py-2.5 flex items-start gap-2.5">
                  <Zap
                    size={16}
                    className="text-gray-700 fill-gray-700 shrink-0 mt-0.5"
                  />
                  <div className="text-[14px]">
                    <p className="text-gray-900 font-bold">
                      <strong className="text-[#e26670]">Instant delivery</strong>{" "}
                      within 24 hours
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        toast("Standard delivery available at checkout")
                      }
                      className="text-blue-500 hover:underline font-medium mt-0.5 cursor-pointer"
                    >
                      Standard delivery for ₹{standardPrice} &rsaquo;
                    </button>
                  </div>
                </div>

                {/* Seller */}
                <div className="bg-[#FAFAFA] border border-gray-200/80 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5 text-[14px]">
                    <Store size={18} className="text-gray-600 shrink-0 mt-3" />
                    <div>
                      <p className="text-gray-800">
                        Seller:{" "}
                        <strong className="font-bold text-gray-900">
                          {book.sellerName || "Patna Seller 1"}
                        </strong>
                      </p>
                      <p className="text-[13px] text-gray-400 ">
                        {book.sellerRating || "4.8"} ★ ·{" "}
                        {book.sellerCity || areaName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toast("Best price seller automatically selected for your pincode")
                    }
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer shrink-0"
                  >
                    See other sellers
                  </button>
                </div>
              </div>

              {/* Also available */}
              <div className="flex items-center flex-wrap gap-3 mt-3 p-2.5 border border-gray-200 rounded-xl text-[14px]">
                <span className=" font-bold uppercase tracking-wider text-gray-500">
                  ALSO AVAILABLE
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/reading-room")}
                  className="text-gray-600 hover:text-[#E31E2E] transition-colors cursor-pointer"
                >
                  eBook / PDF{" "}
                  <strong className="text-gray-900">₹{ebookAltPrice}</strong>{" "}
                  &rsaquo;
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/search?query=${encodeURIComponent(book.title)}`
                    )
                  }
                  className="text-gray-600 hover:text-[#E31E2E] transition-colors cursor-pointer"
                >
                  Used book{" "}
                  <strong className="text-gray-900">₹{usedAltPrice}</strong>{" "}
                  &rsaquo;
                </button>
              </div>
            </div>

            {/* Quantity + Add to Cart + Buy Now */}
            <div className="mt-5 max-w-md">
              <div className="flex items-center gap-3 mb-3.5">
                <span className="text-[14px] font-medium text-gray-600">
                  Quantity
                </span>
                <div className="inline-flex px-1 py-1.5 items-center border border-gray-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={handleDecreaseQty}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer font-bold"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-gray-900 select-none">
                    {displayQty}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncreaseQty}
                    aria-label="Increase quantity"
                    className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-sm ">
                <motion.button
                  ref={addToCartButtonRef}
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  whileTap={isOutOfStock ? {} : { scale: 0.98 }}
                  className={`flex-1 h-11 rounded-lg font-bold text-sm text-white flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs ${
                    isOutOfStock
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-[#E31E2E] hover:bg-red-700"
                  }`}
                >
                  <ShoppingCart size={16} />
                  <span>
                    {cartItem
                      ? "Go to Cart"
                      : isOutOfStock
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  whileTap={isOutOfStock ? {} : { scale: 0.98 }}
                  className={`flex-1 h-11 rounded-lg font-bold text-sm border flex items-center justify-center transition-colors cursor-pointer ${
                    isOutOfStock
                      ? "border-gray-200 text-gray-400 cursor-not-allowed bg-gray-50"
                      : "border-[#E31E2E] text-[#E31E2E] bg-white hover:bg-red-50/50"
                  }`}
                >
                  Buy Now
                </motion.button>
              </div>

              {/* Save to Bookshelf + Set price alert */}
              <div className="flex items-center gap-5 mt-3.5 text-[16px] font-medium text-gray-600">
                <button
                  type="button"
                  onClick={handleWishlistToggle}
                  className="flex items-center gap-1.5 hover:text-[#E31E2E] transition-colors cursor-pointer"
                >
                  <Heart
                    size={16}
                    className={
                      isInWishlist
                        ? "fill-[#E31E2E] text-[#E31E2E]"
                        : "text-gray-500"
                    }
                  />
                  <span>
                    {isInWishlist ? "Saved to Bookshelf" : "Save to Bookshelf"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPriceAlertSet((prev) => !prev);
                    toast.success(
                      priceAlertSet
                        ? "Price alert removed"
                        : "Price drop alert set for this book!"
                    );
                  }}
                  className={`flex items-center gap-1.5 hover:text-[#E31E2E] transition-colors cursor-pointer ${
                    priceAlertSet ? "text-[#E31E2E]" : ""
                  }`}
                >
                  <Bell size={16} />
                  <span>
                    {priceAlertSet ? "Price alert set" : "Set price alert"}
                  </span>
                </button>
              </div>
            </div>

            {/* About this book */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-[3px] h-4 rounded-full bg-[#E31E2E]" />
                <h2 className="text-lg font-bold text-gray-900">
                  About this book
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {book.description ||
                  `${book.title} by ${book.author} is a widely acclaimed title offering practical insights, memorable storytelling, and timeless lessons for readers.`}
              </p>
            </div>

            {/* Details table */}
            <div className="mt-7 pt-6 border-t border-gray-100 max-w-md">
              <div className="flex items-center gap-2 mb-3.5">
                <div className="w-[3px] h-4 rounded-full bg-[#E31E2E]" />
                <h2 className="text-lg font-bold text-gray-900">Details</h2>
              </div>
              <dl className="space-y-2.5 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Format</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {formatLabel}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Category</dt>
                  <dd className="col-span-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/search?query=${encodeURIComponent(
                            book.category || "all"
                          )}`
                        )
                      }
                      className="text-[#E31E2E] font-medium hover:underline cursor-pointer"
                    >
                      {book.category || "General"}
                    </button>
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Language</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {book.language || "English"}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Pages</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {book.pages || 320}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">ISBN</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {book.isbn || "9781526678720"}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Publisher</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {book.publisher || "Penguin Random House"}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-gray-400">Sold by</dt>
                  <dd className="col-span-2 text-gray-800 font-medium">
                    {book.sellerName || "Patna Seller 1"} (
                    {book.sellerCity || areaName})
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* ── Customer Reviews Section ── */}
        <section className="mt-12 pt-8 border-t border-gray-100">
          <div className="flex items-start justify-between mb-5 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-[3.5px] h-5 rounded-full bg-[#E31E2E]" />
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Customer Reviews
                </h2>
              </div>
              <p className="text-sm text-gray-400 ml-3">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="px-4 py-3 rounded-lg bg-[#6D4AFF] hover:bg-[#5B38EB] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              Write a Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#E31E2E] text-white font-bold text-lg flex items-center justify-center shrink-0">
                      {(rev.reviewerName || "R").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-md font-bold text-gray-900 truncate">
                        {rev.reviewerName}
                      </p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={11}
                            className={
                              i < rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-200"
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 leading-snug mt-3 line-clamp-3">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <p className="text-[12px] text-gray-400 mt-2.5 truncate">
                    on {book.title}
                  </p>
                </div>

                <div className="w-18 h-30 rounded-md overflow-hidden border border-gray-100 shadow-xs shrink-0 bg-gray-100">
                  <SafeImage
                    src={book.imageURL}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── You may also like ── */}
        {relatedBooks.length > 0 && (
          <section className="mt-12 pt-8 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-[3.5px] h-5 rounded-full bg-[#E31E2E]" />
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                You may also like
              </h2>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
              {relatedBooks.map((item) => (
                <BookCard key={item.id} book={item} />
              ))}
            </div>
          </section>
        )}
        </div>
      </main>

      {/* Pincode Modal */}
      <PincodeModal
        isOpen={showPincodeModal}
        onClose={() => setShowPincodeModal(false)}
        pincode={pincode}
        location={location}
        loading={pincodeLoading}
        error={pincodeError}
        setError={setPincodeError}
        onSubmit={setPincode}
      />

      {/* Write a Review Modal */}
      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowReviewModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">
                Write a Review for {book.title}
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-3.5">
              {!user && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.name}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, name: e.target.value })
                    }
                    placeholder="e.g. Ananya S."
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#E31E2E]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() =>
                        setReviewForm({ ...reviewForm, rating: num })
                      }
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        size={20}
                        className={
                          num <= reviewForm.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comment: e.target.value })
                  }
                  placeholder="Share what you liked about this book..."
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#E31E2E] resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5B38EB] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default BookDetails;
