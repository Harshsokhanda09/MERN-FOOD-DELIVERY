import React, { useEffect, useRef, useState } from "react";
import Nav from "./Nav";
import { categories } from "../category";
import CategoryCard from "./CategoryCard";
import { FaCircleChevronLeft, FaCircleChevronRight } from "react-icons/fa6";
import { useSelector } from "react-redux";
import FoodCard from "./FoodCard";
import { useNavigate } from "react-router-dom";

function UserDashboard() {
  const { currentCity, shopInMyCity, itemsInMyCity, searchItems } = useSelector(
    (state) => state.user
  );

  const cateScrollRef = useRef(null);
  const shopScrollRef = useRef(null);
  const navigate = useNavigate();

  const [showLeftCateButton, setShowLeftCateButton] = useState(false);
  const [showRightCateButton, setShowRightCateButton] = useState(false);
  const [showLeftShopButton, setShowLeftShopButton] = useState(false);
  const [showRightShopButton, setShowRightShopButton] = useState(false);
  const [updatedItemsList, setUpdatedItemsList] = useState([]);

  // Filter items by category
  const handleFilterByCategory = (category) => {
    if (category === "All") {
      setUpdatedItemsList(itemsInMyCity || []);
    } else {
      const filteredList = itemsInMyCity?.filter(
        (item) => item.category === category
      );
      setUpdatedItemsList(filteredList || []);
    }
  };

  // Initialize updatedItemsList on itemsInMyCity change
  useEffect(() => {
    setUpdatedItemsList(itemsInMyCity || []);
  }, [itemsInMyCity]);

  // Update visibility of scroll buttons
  const updateButtonVisibility = (ref, setLeftButton, setRightButton) => {
    const element = ref.current;
    if (element) {
      setLeftButton(element.scrollLeft > 0);
      setRightButton(element.scrollLeft + element.clientWidth < element.scrollWidth);
    }
  };

  // Scroll handler for category and shop sections
  const scrollHandler = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left: direction === "left" ? -200 : 200,
        behavior: "smooth",
      });
    }
  };

  // Add scroll event listeners and update buttons on categories and shops
  useEffect(() => {
    if (!cateScrollRef.current || !shopScrollRef.current) return;

    // Listener callbacks
    const onCateScroll = () =>
      updateButtonVisibility(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
    const onShopScroll = () =>
      updateButtonVisibility(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);

    // Initial button visibility
    updateButtonVisibility(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
    updateButtonVisibility(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);

    // Attach event listeners
    cateScrollRef.current.addEventListener("scroll", onCateScroll);
    shopScrollRef.current.addEventListener("scroll", onShopScroll);

    // Cleanup listeners on unmount
    return () => {
      cateScrollRef.current?.removeEventListener("scroll", onCateScroll);
      shopScrollRef.current?.removeEventListener("scroll", onShopScroll);
    };
  }, [categories]);

  return (
    <div className="w-screen min-h-screen flex flex-col gap-5 items-center bg-[#fff9f6] overflow-y-auto">
      <Nav />

      {/* Search Results */}
      {searchItems && searchItems.length > 0 && (
        <section
          aria-label="Search Results"
          className="w-full max-w-6xl flex flex-col gap-5 items-start p-5 bg-white shadow-md rounded-2xl mt-4"
        >
          <h1 className="text-gray-900 text-2xl sm:text-3xl font-semibold border-b border-gray-200 pb-2">
            Search Results
          </h1>
          <div className="w-full h-auto flex flex-wrap gap-6 justify-center">
            {searchItems.map((item) => (
              <FoodCard data={item} key={item._id} />
            ))}
          </div>
        </section>
      )}

      {/* Inspiration for your first order - Categories */}
      <section className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]" aria-label="Categories">
        <h1 className="text-gray-800 text-2xl sm:text-3xl">Inspiration for your first order</h1>
        <div className="w-full relative">
          {showLeftCateButton && (
            <button
              aria-label="Scroll categories left"
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
              onClick={() => scrollHandler(cateScrollRef, "left")}
              type="button"
            >
              <FaCircleChevronLeft />
            </button>
          )}

          <div
            ref={cateScrollRef}
            className="w-full flex overflow-x-auto gap-4 pb-2 no-scrollbar"
            tabIndex={0}
            aria-live="polite"
          >
            {categories.map((cate, index) => (
              <CategoryCard
                key={cate.category + index}
                name={cate.category}
                image={cate.image}
                onClick={() => handleFilterByCategory(cate.category)}
              />
            ))}
          </div>

          {showRightCateButton && (
            <button
              aria-label="Scroll categories right"
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
              onClick={() => scrollHandler(cateScrollRef, "right")}
              type="button"
            >
              <FaCircleChevronRight />
            </button>
          )}
        </div>
      </section>

      {/* Best Shops in Current City */}
      <section className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]" aria-label={`Best shops in ${currentCity}`}>
        <h1 className="text-gray-800 text-2xl sm:text-3xl">Best Shop in {currentCity}</h1>
        <div className="w-full relative">
          {showLeftShopButton && (
            <button
              aria-label="Scroll shops left"
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
              onClick={() => scrollHandler(shopScrollRef, "left")}
              type="button"
            >
              <FaCircleChevronLeft />
            </button>
          )}

          <div
            ref={shopScrollRef}
            className="w-full flex overflow-x-auto gap-4 pb-2 no-scrollbar"
            tabIndex={0}
            aria-live="polite"
          >
            {shopInMyCity?.map((shop, index) => (
              <CategoryCard
                key={shop._id || index}
                name={shop.name}
                image={shop.image}
                onClick={() => navigate(`/shop/${shop._id}`)}
              />
            ))}
          </div>

          {showRightShopButton && (
            <button
              aria-label="Scroll shops right"
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
              onClick={() => scrollHandler(shopScrollRef, "right")}
              type="button"
            >
              <FaCircleChevronRight />
            </button>
          )}
        </div>
      </section>

      {/* Suggested Food Items */}
      <section className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]" aria-label="Suggested food items">
        <h1 className="text-gray-800 text-2xl sm:text-3xl">Suggested Food Items</h1>
        <div className="w-full h-auto flex flex-wrap gap-[20px] justify-center">
          {updatedItemsList?.map((item, index) => (
            <FoodCard key={item._id || index} data={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default UserDashboard;
