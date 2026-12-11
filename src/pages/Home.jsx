import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Carousel from "../components/common/Carousel";
import { publicApi } from "../services/public/publicApi";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  SquarePen,
  Clock,
  Calendar,
  Star,
  X,
  Mail,
  Send  
} from "lucide-react";
import BookCard from "../components/products/BookCard";
import SafeImage from "../components/common/SafeImage";
import { BLOG_POSTS } from "./Blogs";
import {
  DEFAULT_EBOOK_BOOKS,
  DEFAULT_EXAM_BOOKS,
  DEFAULT_POPULAR_BOOKS,
  DEFAULT_USED_BOOKS,
} from "../data/featuredBooks";
import {
  FictionIcon,
  NonFictionIcon,
  SelfHelpIcon,
  BusinessIcon,
  KidsIcon,
  BiographyIcon,
  AcademicIcon,
  ComicsIcon,
} from "../components/home/CategoryIcons";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// ─── Utility: map raw book from API ────────────────────────────────────────────
const mapBook = (book) => ({
  id: book.bookId || book.id,
  title: book.bookTitle || book.title,
  author: book.authorName || book.author,
  price: parseFloat(book.price) || 0,
  originalPrice: Math.round((parseFloat(book.price) || 0) * 1.45),
  imageURL: book.imageFileName
    ? `${API_BASE_URL}/public/books/${book.bookId || book.id}/image`
    : book.imageURL || "",
  category: book.category || book.badge || null,
  badge: book.category || book.badge || null,
  isbn: book.isbn,
  description: book.description,
  totalStock: book.totalStock,
  availableStock: book.availableStock,
});

const extractArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.success && Array.isArray(data.data)) return data.data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

// ─── Horizontal scrolling book strip ──────────────────────────────────────────
const HorizontalBookStrip = ({ books, isLoading, badge, badgeColor = "#E31E2E" }) => {
  const stripRef = useRef(null);
  // Scroll by ~2 card widths (190px each)
  const scroll = (dir) => {
    stripRef.current?.scrollBy({ left: dir * 380, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden py-2">
        {Array(7).fill(null).map((_, i) => (
          <div key={i} className="flex-shrink-0 w-[160px] sm:w-[175px] bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
            <div className="w-full h-[200px] sm:h-[220px] bg-gray-100 animate-pulse" />
            <div className="px-2.5 pt-2.5 pb-2.5 flex flex-col gap-1.5">
              <div className="h-2.5 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-2.5 w-3/4 bg-gray-100 rounded animate-pulse" />
              <div className="h-2 w-1/2 bg-gray-100 rounded animate-pulse" />
              <div className="h-2 w-2/3 bg-gray-100 rounded animate-pulse" />
              <div className="flex gap-1.5 mt-1.5">
                <div className="h-7 w-7 rounded-full bg-gray-100 animate-pulse" />
                <div className="h-7 flex-1 rounded-lg bg-gray-100 animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => scroll(-1)}
        className="absolute -left-4 top-[125px] z-10 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center hover:bg-gray-50 transition-all cursor-pointer"
        aria-label="Scroll left"
      >
        <ChevronLeft size={16} className="text-gray-600" />
      </button>

      <div ref={stripRef} className="flex gap-2 overflow-x-auto scrollbar-hide pb-3">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            badge={badge}
            badgeColor={badgeColor}
          />
        ))}
      </div>

      <button
        onClick={() => scroll(1)}
        className="absolute -right-4 top-[125px] z-10 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center hover:bg-gray-50 transition-all cursor-pointer"
        aria-label="Scroll right"
      >
        <ChevronRight size={16} className="text-gray-600" />
      </button>
    </div>
  );
};



// ─── Categories Section ──────────────────────────────────────────────────────
const CATEGORIES = [
  { name: "Fiction", color: "#FFF2E5", Icon: FictionIcon, query: "fiction" },
  { name: "Non-Fiction", color: "#EBF8F2", Icon: NonFictionIcon, query: "non-fiction" },
  { name: "Self Help", color: "#EAF7FD", Icon: SelfHelpIcon, query: "self help" },
  { name: "Business", color: "#F0EEFC", Icon: BusinessIcon, query: "business" },
  { name: "Kids", color: "#FEEBF0", Icon: KidsIcon, query: "kids" },
  { name: "Biography", color: "#FFF9DC", Icon: BiographyIcon, query: "biography" },
  { name: "Academic", color: "#E8F6F4", Icon: AcademicIcon, query: "academic" },
  { name: "Comics", color: "#FDECF0", Icon: ComicsIcon, query: "comics" },
];

const CategoriesSection = () => {
  const navigate = useNavigate();
  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
              <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                Explore Books by Categories
              </h2>
            </div>
            <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
              Find your next read across every genre and subject.
            </p>
          </div>
          <button
            onClick={() => navigate("/search?query=all")}
            className="flex items-center gap-1 text-[13px] sm:text-[14px] font-semibold text-gray-800 hover:text-[#E31E2E] transition-colors cursor-pointer self-start sm:self-auto"
          >
            View All Categories <ChevronRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-3.5">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.Icon;
            return (
              <motion.button
                key={cat.name}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/search?query=${encodeURIComponent(cat.query)}`)}
                className="flex flex-col items-center justify-center gap-1.5 py-4 sm:py-5 px-2 rounded-2xl cursor-pointer border border-transparent hover:border-black/[0.04] shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-all duration-200"
                style={{ background: cat.color }}
              >
                <div className="flex items-center justify-center w-11 h-11 sm:w-18 sm:h-18">
                  <IconComponent className="w-full h-full" />
                </div>
                <p className="text-[12px] sm:text-[13px] lg:text-[14px] font-semibold text-gray-800 tracking-tight text-center leading-tight">
                  {cat.name}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ─── Reading Room Section ────────────────────────────────────────────────────
const READING_ROOM_TABS = [
  "News", "Views & Analysis", "Current Affairs", "General Studies", "Business", "Science & Tech", "Books & Culture",
];

const READING_ROOM_ARTICLES = [
  {
    id: 1, category: "Current Affairs",
    title: "India's Digital Leap: Transforming Lives and Livelihoods",
    date: "10 May 2024", readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=400&fit=crop",
  },
  {
    id: 2, category: "Views & Analysis",
    title: "Global Economy 2024: Challenges and Opportunities Ahead",
    date: "08 May 2024", readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop",
  },
  {
    id: 3, category: "General Studies",
    title: "Understanding the Constitution: Rights and Duties",
    date: "06 May 2024", readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&h=400&fit=crop",
  },
  {
    id: 4, category: "News",
    title: "Space Exploration: India's Journey to the Stars",
    date: "04 May 2024", readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=600&h=400&fit=crop",
  },
];

const ReadingRoomSection = () => {
  const [activeTab, setActiveTab] = useState("News");
  const navigate = useNavigate();

  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-0.5">
          <div className="flex items-center gap-2">
            <span className="text-lg">🗞️</span>
            <h2 className="font-bold text-[16px] sm:text-[18px] text-gray-900 tracking-tight">Reading Room</h2>
          </div>
          <button
            onClick={() => navigate("/reading-room")}
            className="flex items-center gap-1 text-[13px] font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer"
          >
            Explore All <ChevronRight size={14} />
          </button>
        </div>
        <p className="text-[11px] text-gray-400 mb-4 ml-7">Read News, Views &amp; Analysis on a wide range of topics.</p>

      

        {/* Articles grid */}
        <div className="relative">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {READING_ROOM_ARTICLES.map((article) => (
              <motion.div
                key={article.id}
                whileHover={{ y: -3 }}
                onClick={() => navigate("/reading-room")}
                className="group cursor-pointer"
              >
                <div className="rounded-xl overflow-hidden h-[130px] sm:h-[150px] mb-2.5 border border-gray-100">
                  <SafeImage
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="text-[10px] font-bold text-emerald-600 mb-1">{article.category}</p>
                <p className="text-[12px] font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-[#E31E2E] transition-colors">
                  {article.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1"><Calendar size={9} />{article.date}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock size={9} />{article.readTime}</span>
                </div>
              </motion.div>
            ))}
          </div>
          <button
            onClick={() => navigate("/reading-room")}
            className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center hover:bg-gray-50 transition-all cursor-pointer"
          >
            <ChevronRight size={14} className="text-gray-500" />
          </button>
        </div>
      </div>
    </section>
  );
};

// ─── Blog Section ────────────────────────────────────────────────────────────
const BlogSection = () => {
  const navigate = useNavigate();
  const displayPosts = BLOG_POSTS.slice(0, 4);

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
              <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                From Our Blog
              </h2>
            </div>
            <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
              Reading tips, book lists and author conversations.
            </p>
          </div>
          <button
            onClick={() => {
              navigate("/blogs");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-1 text-[13px]  font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer self-start sm:self-auto"
          >
            Explore All <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch">
          {/* 4 Blog cards */}
          {displayPosts.map((post) => (
            <motion.div
              key={post.id}
              whileHover={{ y: -3 }}
              onClick={() => {
                navigate(`/blogs/${post.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group cursor-pointer flex flex-col"
            >
              <div className="rounded-xl overflow-hidden aspect-[16/10] w-full mb-3.5 bg-gray-200">
                <SafeImage
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-serif font-semibold text-[15px] text-gray-900 line-clamp-2 leading-snug group-hover:text-[#E31E2E] transition-colors mb-2.5">
                {post.title}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-800 group-hover:text-[#E31E2E] transition-colors uppercase tracking-wider mt-auto">
                READ MORE <ArrowRight size={12} />
              </span>
            </motion.div>
          ))}

          {/* Write your own blog CTA */}
          <motion.div
            whileHover={{ y: -3 }}
            onClick={() => {
              navigate("/blogs");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="sm:col-span-2 lg:col-span-1 rounded-2xl bg-[#FFF2F2] border border-red-100/80 p-5 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-white border border-red-100/80 shadow-xs flex items-center justify-center mb-4">
                <SquarePen size={18} className="text-[#E31E2E]" />
              </div>
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#E31E2E] mb-1">
                HAVE SOMETHING TO SAY?
              </p>
              <h3 className="text-[18px] font-bold text-gray-900 leading-tight mb-2">
                Write your own blog
              </h3>
              <p className="text-[12.5px] text-gray-500 leading-relaxed">
                Share your knowledge, stories and ideas with fellow readers.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/blogs");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#EF3338] hover:bg-[#E31E2E] text-white text-[13px] font-bold transition-colors cursor-pointer shadow-xs"
            >
              Start writing
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// ─── EBooks Section ──────────────────────────────────────────────────────────
const EBooksSection = ({ isLoading = false }) => {
  const navigate = useNavigate();
  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
              <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                eBooks &amp; PDFs
              </h2>
            </div>
            <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
              Read Anywhere, Anytime. Instant downloads on any device.
            </p>
          </div>
          <button
            onClick={() => {
              navigate("/reading-room");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-[13px] sm:text-[14px] font-semibold text-gray-800 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
          >
            View All <ChevronRight size={15} />
          </button>
        </div>
        <HorizontalBookStrip books={DEFAULT_EBOOK_BOOKS} isLoading={isLoading} />
      </div>
    </section>
  );
};

// ─── Customer Reviews Section ────────────────────────────────────────────────
const DEFAULT_CUSTOMER_REVIEWS = [
  {
    id: "rev-1",
    name: "Ananya S.",
    initial: "A",
    avatarColor: "#E31E2E",
    rating: 5,
    quote: "Atomic Habits changed the way I think about small daily choices.",
    bookTitle: "Atomic Habits",
    bookImage: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg?default=false",
  },
  {
    id: "rev-2",
    name: "Rohit M.",
    initial: "R",
    avatarColor: "#1E293B",
    rating: 5,
    quote: "The Midnight Library is a masterpiece. Absolutely loved it!",
    bookTitle: "The Midnight Library",
    bookImage: "https://covers.openlibrary.org/b/isbn/9780525559474-L.jpg?default=false",
  },
  {
    id: "rev-3",
    name: "Priya K.",
    initial: "P",
    avatarColor: "#6366F1",
    rating: 5,
    quote: "Couldn't put it down! Powerful, emotional and beautifully written.",
    bookTitle: "It Ends with Us",
    bookImage: "https://covers.openlibrary.org/b/isbn/9781501110368-L.jpg?default=false",
  },
  {
    id: "rev-4",
    name: "Siddharth V.",
    initial: "S",
    avatarColor: "#059669",
    rating: 5,
    quote: "Clear lessons on wealth and mindset. A quick, memorable read.",
    bookTitle: "The Psychology of Money",
    bookImage: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg?default=false",
  },
];

const CustomerReviewsSection = () => {
  const stripRef = useRef(null);
  const [reviews, setReviews] = useState(DEFAULT_CUSTOMER_REVIEWS);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", bookTitle: "", rating: 5, quote: "" });

  const scroll = (dir) => {
    stripRef.current?.scrollBy({ left: dir * 400, behavior: "smooth" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.bookTitle.trim() || !form.quote.trim()) return;
    const newReview = {
      id: `rev-${Date.now()}`,
      name: form.name.trim(),
      initial: form.name.trim().charAt(0).toUpperCase(),
      avatarColor: "#E31E2E",
      rating: form.rating,
      quote: form.quote.trim(),
      bookTitle: form.bookTitle.trim(),
      bookImage: "",
    };
    setReviews((prev) => [newReview, ...prev]);
    setForm({ name: "", bookTitle: "", rating: 5, quote: "" });
    setShowModal(false);
  };

  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
              <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                Customer Reviews
              </h2>
            </div>
            <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
              What readers say about the books they bought.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-lg bg-[#E31E2E] hover:bg-red-700 text-white text-[12px] sm:text-[13px] font-bold transition-colors cursor-pointer shadow-xs flex-shrink-0"
          >
            Write a Review
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll reviews left"
            className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center hover:bg-gray-50 transition-all cursor-pointer"
          >
            <ChevronLeft size={16} className="text-gray-600" />
          </button>

          <div ref={stripRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex-shrink-0 w-[300px] sm:w-[385px] bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-full text-white font-bold text-sm flex items-center justify-center flex-shrink-0"
                        style={{ background: rev.avatarColor }}
                      >
                        {rev.initial}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-gray-900 truncate">
                          {rev.name}
                        </p>
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              size={12}
                              className={
                                idx < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-gray-200"
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <p className="text-[13px] text-gray-700 leading-snug mt-3 line-clamp-3">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <p className="text-[11.5px] text-gray-400 font-medium mt-3 truncate">
                    on {rev.bookTitle}
                  </p>
                </div>

                <div className="w-[64px] h-[94px] rounded-md overflow-hidden border border-gray-100 shadow-sm shrink-0 bg-gray-100">
                  <SafeImage
                    src={rev.bookImage}
                    alt={rev.bookTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll reviews right"
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center hover:bg-gray-50 transition-all cursor-pointer"
          >
            <ChevronRight size={16} className="text-gray-600" />
          </button>
        </div>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Write a Review</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Ananya S."
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#E31E2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Book Title</label>
                <input
                  type="text"
                  required
                  value={form.bookTitle}
                  onChange={(e) => setForm({ ...form, bookTitle: e.target.value })}
                  placeholder="e.g. Atomic Habits"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#E31E2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setForm({ ...form, rating: num })}
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        size={20}
                        className={
                          num <= form.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Review</label>
                <textarea
                  rows={3}
                  required
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  placeholder="Share what you liked about this book..."
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#E31E2E] resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#E31E2E] hover:bg-red-700 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

/* ─── Newsletter widget ──────────────────────────────────── */
const NewsletterSubscribe = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    await new Promise((r) => setTimeout(r, 1200));
    setStatus("success");
    setEmail("");
    setTimeout(() => setStatus("idle"), 3000);
  };

  if (status === "success") {
    return (
      <div className="flex items-center gap-2 text-green-700 text-sm font-semibold bg-green-50 border border-green-200 rounded-lg px-4 py-3 max-w-lg">
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        You&apos;re subscribed!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className="w-full max-w-">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
            placeholder="Enter your email address"
            className={`w-full bg-white border ${status === "error" ? "border-red-400" : "border-slate-200"} text-slate-700 placeholder-slate-400 text-sm rounded-lg pl-9 pr-3 py-2.5 outline-none focus:border-[#E31E2E]/60 focus:ring-2 focus:ring-[#E31E2E]/20 transition-all duration-200 shadow-sm`}
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="relative overflow-hidden flex items-center justify-center gap-2 sm:px-8 px-6 py-2.5 text-white font-semibold text-sm rounded-lg cursor-pointer bg-gradient-to-r from-[#dc2626] via-[#c2410c] to-[#991b1b] shadow-[0_8px_16px_-4px_rgba(185,28,28,0.5)] transition-all duration-300 hover:shadow-[0_12px_20px_-4px_rgba(185,28,28,0.65)] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none whitespace-nowrap group"
        >
          {/* Sweeping Bended Silver Line */}
          <span className="absolute top-0 -left-[100%] w-full h-full bg-gradient-to-r from-transparent via-white/80 to-transparent -skew-x-12 group-hover:left-[100%] transition-all duration-1000 ease-in-out pointer-events-none" />

          {/* Button Content */}
          <span className="relative z-10 flex items-center justify-center gap-2">
            {status === "loading" ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : (
              <>
                Subscribe
                <Send size={18} className="transform group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </>
            )}
          </span>
        </button>
      </div>
      {status === "error" && (
        <p className="text-red-500 text-xs mt-1.5 pl-1">Please enter a valid email address.</p>
      )}
    </form>
  );
};

// ─── Main Home Component ─────────────────────────────────────────────────────
const Home = () => {
  const navigate = useNavigate();
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [examBooks, setExamBooks] = useState(DEFAULT_EXAM_BOOKS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Safety timeout — always clear loading within 6s even if backend is slow
    const safetyTimer = setTimeout(() => setIsLoading(false), 6000);

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const data = await publicApi.getAllBooks();
        const arr = extractArray(data).map(mapBook);

        // Use different slices/shuffles so each section feels distinct
        const mid = Math.floor(arr.length / 2);
        const shuffled = [...arr].sort(() => Math.random() - 0.5);

        setTrendingBooks(arr.slice(0, 12));       // first 12
        setNewArrivals(shuffled.slice(0, 10));    // random 10
        setBestsellers(arr.slice(mid, mid + 10)); // middle 10

        // Filter books matching competitive exam / academic keywords
        const apiExamBooks = arr.filter((b) => {
          const text = `${b.title} ${b.category || ""} ${b.description || ""}`.toLowerCase();
          return /exam|upsc|ssc|banking|railway|civil|ias|aptitude|academic|reasoning/i.test(text);
        });

        if (apiExamBooks.length >= 6) {
          setExamBooks(apiExamBooks);
        } else if (apiExamBooks.length > 0) {
          setExamBooks([
            ...apiExamBooks,
            ...DEFAULT_EXAM_BOOKS.filter(
              (d) => !apiExamBooks.some((a) => a.title.toLowerCase() === d.title.toLowerCase())
            ),
          ]);
        } else {
          setExamBooks(DEFAULT_EXAM_BOOKS);
        }
      } catch (error) {
        console.error("❌ Failed to fetch books:", error);
      } finally {
        clearTimeout(safetyTimer);
        setIsLoading(false);
      }
    };

    fetchData();
    return () => clearTimeout(safetyTimer);
  }, []);

  const pageVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen flex flex-col bg-gray-50"
    >
      <Navbar />

      <div className="flex-grow">
        {/* 1. Hero Carousel */}
        <Carousel isLoading={isLoading} />

        {/* 2. Trending This Week */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-1 h-6 rounded-sm bg-[#E31E2E] flex-shrink-0" />
                  <h2 className="font-bold text-[17px] sm:text-[19px] text-gray-900 tracking-tight">Trending This Week</h2>
                </div>
                <p className="text-[13px] text-gray-500 ml-3.5">Books readers are picking up the most this week.</p>
              </div>
              <button
                onClick={() => { window.location.href = "/bestsellers"; window.scrollTo({ top: 0 }); }}
                className="text-[13px] font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>
            <HorizontalBookStrip books={trendingBooks} isLoading={isLoading}  badgeColor="#E31E2E" />
          </div>
        </section>

        {/* 3. New Arrivals */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-1 h-6 rounded-sm bg-[#22c55e] flex-shrink-0" />
                  <h2 className="font-bold text-[17px] sm:text-[19px] text-gray-900 tracking-tight">New Arrivals</h2>
                </div>
                <p className="text-[13px] text-gray-500 ml-3.5">Fresh titles added recently — be the first to read them.</p>
              </div>
              <button
                onClick={() => { window.location.href = "/new-arrivals"; window.scrollTo({ top: 0 }); }}
                className="text-[12px] font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>
            <HorizontalBookStrip books={newArrivals} isLoading={isLoading}  />
          </div>
        </section>

        {/* 4. Categories */}
        <CategoriesSection />

        {/* 5. Exam Corner */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
                  <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                    Exam Corner
                  </h2>
                </div>
                <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
                  Books for UPSC, SSC, Banking, Railways and State exams.
                </p>
              </div>
              <button
                onClick={() => {
                  navigate("/search?query=exam");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-[13px] font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>
            <HorizontalBookStrip books={examBooks} isLoading={isLoading} />
          </div>
        </section>

        {/* 6. Best Sellers */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-1 h-6 rounded-sm bg-[#E31E2E] flex-shrink-0" />
                  <h2 className="font-bold text-[17px] sm:text-[19px] text-gray-900 tracking-tight">Best Sellers</h2>
                </div>
                <p className="text-[13px] text-gray-500 ml-3.5">Top-rated books loved by thousands of readers.</p>
              </div>
              <button
                onClick={() => { window.location.href = "/bestsellers"; window.scrollTo({ top: 0 }); }}
                className="text-[12px] font-bold text-gray-500 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>
            <HorizontalBookStrip books={bestsellers} isLoading={isLoading} badge={null} />
          </div>
        </section>


        {/* 8. Reading Room */}
        <ReadingRoomSection />

        {/* 7. From Our Blog */}
        <BlogSection />

        {/* 8. EBooks & PDFs */}
        <EBooksSection isLoading={isLoading} />
        
        {/* 7. Popular & Favourite */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
                  <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                    Popular &amp; Favourite
                  </h2>
                </div>
                <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
                  Readers&apos; all-time favourites.
                </p>
              </div>
              <button
                onClick={() => {
                  navigate("/bestsellers");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-[13px] sm:text-[14px] font-semibold text-gray-800 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={15} />
              </button>
            </div>
            <HorizontalBookStrip books={DEFAULT_POPULAR_BOOKS} isLoading={isLoading} badge={null} />
          </div>
        </section>

        {/* Old / Used Books */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-[3.5px] h-6 rounded-full bg-[#E31E2E] flex-shrink-0" />
                  <h2 className="font-bold text-[18px] sm:text-[20px] text-gray-900 tracking-tight">
                    Old / Used Books
                  </h2>
                </div>
                <p className="text-[13px] sm:text-[14px] text-gray-500 ml-3.5">
                  Great Reads. Smarter Choice.
                </p>
              </div>
              <button
                onClick={() => {
                  navigate("/search?query=used");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-[13px] sm:text-[14px] font-semibold text-gray-800 hover:text-[#E31E2E] transition-colors cursor-pointer flex items-center gap-0.5 flex-shrink-0 mt-1"
              >
                View All <ChevronRight size={15} />
              </button>
            </div>
            <HorizontalBookStrip books={DEFAULT_USED_BOOKS} isLoading={isLoading} badge={null} />
          </div>
        </section>

        {/* Customer Reviews */}
        <CustomerReviewsSection />
      </div>
 {/* ══ 1. NEWSLETTER STRIP ══ */}
      <div className="border-b bg-[#f5f0e8b9] border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-0 py-2 flex flex-col md:flex-row sm:justify-between items-start md:items-center gap-6 md:gap-24">
          <div className="flex-shrink-0 max-w-lg">
            <div>
              <h3 className="text-black font-bold text-[18px] mb-1">Stay Updated</h3>
              <div className="bg-[#E31E2E] w-8 h-[2.5px] mt-1.5" />
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              Get Reading Room picks, new blog posts, new arrivals and{" "}
              <span className="font-semibold text-slate-700">exclusive offers</span>, straight to your{" "}
              <span className="text-[#E31E2E] font-semibold underline underline-offset-2">inbox</span>.
            </p>
          </div>
          <div className="flex-1 max-w-lg">
            <NewsletterSubscribe />
          </div>
        </div>
      </div>
      <Footer />
    </motion.div>
  );
};

export default Home;
