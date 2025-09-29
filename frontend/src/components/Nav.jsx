import React, { useEffect, useState, useRef } from 'react';
import { FaLocationDot, FaPlus } from "react-icons/fa6";
import { IoIosSearch } from "react-icons/io";
import { FiShoppingCart } from "react-icons/fi";
import { useDispatch, useSelector } from 'react-redux';
import { RxCross2 } from "react-icons/rx";
import axios from 'axios';
import { serverUrl } from '../App';
import { setSearchItems, setUserData } from '../redux/userSlice';
import { TbReceipt2 } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';

function Nav() {
  const { userData, currentCity, cartItems } = useSelector(state => state.user);
  const { myShopData } = useSelector(state => state.owner);
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Ref for detecting clicks outside avatar menu to close it
  const infoRef = useRef(null);

  // Close the user info menu if click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (infoRef.current && !infoRef.current.contains(event.target)) {
        setShowInfo(false);
      }
    }
    if (showInfo) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showInfo]);

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/signout`, { withCredentials: true });
      dispatch(setUserData(null));
      setShowInfo(false);
      navigate("/signin");
    } catch (error) {
      console.error(error);
    }
  };

  // Debounce search input to reduce API calls
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query && userData.role === "user") {
        handleSearchItems();
      } else {
        dispatch(setSearchItems(null));
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [query, userData.role]);

  const handleSearchItems = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/item/search-items?query=${encodeURIComponent(query)}&city=${encodeURIComponent(currentCity)}`,
        { withCredentials: true }
      );
      dispatch(setSearchItems(result.data));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <nav
      role="navigation"
      aria-label="Main Navigation"
      className="fixed top-0 left-0 w-full h-[80px] flex items-center justify-between md:justify-center gap-6 px-5 bg-[#fff9f6] z-[9999]"
    >
      {/* Mobile search bar */}
      {showSearch && userData.role === "user" && (
        <div className="fixed top-[80px] left-1/2 transform -translate-x-1/2 w-[90%] h-[70px] bg-white shadow-xl rounded-lg flex items-center gap-5 px-5 md:hidden z-50">
          <div className="flex items-center w-1/3 overflow-hidden gap-3 border-r-2 border-gray-400 text-gray-600 truncate">
            <FaLocationDot size={25} className="text-[#ff4d2d]" aria-hidden="true" />
            <span title={currentCity} className="truncate">{currentCity}</span>
          </div>
          <div className="flex items-center w-2/3 gap-3">
            <IoIosSearch size={25} className="text-[#ff4d2d]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search delicious food"
              placeholder="Search delicious food..."
              className="w-full px-3 py-2 text-gray-700 outline-none"
              onChange={(e) => setQuery(e.target.value)}
              value={query}
              autoComplete="off"
              autoFocus
            />
          </div>
          <button
            onClick={() => setShowSearch(false)}
            aria-label="Close Search"
            className="text-[#ff4d2d]"
          >
            <RxCross2 size={25} />
          </button>
        </div>
      )}

      {/* Logo */}
      <h1 className="text-3xl font-bold text-[#ff4d2d] cursor-pointer select-none" onClick={() => navigate("/")}>
        Vingo
      </h1>

      {/* Desktop Search Bar for users */}
      {userData.role === "user" && (
        <div className="hidden md:flex md:w-2/5 lg:w-1/3 h-[70px] bg-white shadow-xl rounded-lg items-center gap-5 px-5">
          <div className="flex items-center w-1/3 overflow-hidden gap-3 border-r-2 border-gray-400 text-gray-600 truncate cursor-default" title={currentCity}>
            <FaLocationDot size={25} className="text-[#ff4d2d]" aria-hidden="true" />
            <span aria-live="polite">{currentCity}</span>
          </div>
          <div className="flex items-center w-2/3 gap-3">
            <IoIosSearch size={25} className="text-[#ff4d2d]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search delicious food"
              placeholder="Search delicious food..."
              className="w-full px-3 py-2 text-gray-700 outline-none"
              onChange={(e) => setQuery(e.target.value)}
              value={query}
              autoComplete="off"
            />
          </div>
        </div>
      )}

      {/* Right side icons and avatar */}
      <div className="flex items-center gap-4">
        {/* Mobile search toggle icon */}
        {userData.role === "user" && (
          <>
            {!showSearch ? (
              <button
                onClick={() => setShowSearch(true)}
                aria-label="Open Search"
                className="text-[#ff4d2d] md:hidden"
              >
                <IoIosSearch size={25} />
              </button>
            ) : (
              <button
                onClick={() => setShowSearch(false)}
                aria-label="Close Search"
                className="text-[#ff4d2d] md:hidden"
              >
                <RxCross2 size={25} />
              </button>
            )}
          </>
        )}

        {/* Owner Controls */}
        {userData.role === "owner" ? (
          <>
            {myShopData && (
              <>
                <button
                  onClick={() => navigate("/add-item")}
                  className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-[#ff4d2d]/10 text-[#ff4d2d] font-medium hover:bg-[#ff4d2d]/20 transition"
                  aria-label="Add Food Item"
                >
                  <FaPlus size={20} />
                  <span>Add Food Item</span>
                </button>
                <button
                  onClick={() => navigate("/add-item")}
                  className="md:hidden flex items-center p-2 rounded-full bg-[#ff4d2d]/10 text-[#ff4d2d] hover:bg-[#ff4d2d]/20 transition"
                  aria-label="Add Food Item"
                >
                  <FaPlus size={20} />
                </button>
              </>
            )}
            <button
              onClick={() => navigate("/my-orders")}
              aria-label="My Orders"
              className="hidden md:flex items-center gap-2 px-4 py-1 rounded-lg bg-[#ff4d2d]/10 text-[#ff4d2d] font-medium hover:bg-[#ff4d2d]/20 transition"
            >
              <TbReceipt2 size={20} />
              <span>My Orders</span>
            </button>
            <button
              onClick={() => navigate("/my-orders")}
              aria-label="My Orders"
              className="md:hidden flex items-center px-3 py-1 rounded-lg bg-[#ff4d2d]/10 text-[#ff4d2d] font-medium hover:bg-[#ff4d2d]/20 transition"
            >
              <TbReceipt2 size={20} />
            </button>
          </>
        ) : (
          <>
            {/* User Controls */}
            {userData.role === "user" && (
              <button
                aria-label={`Cart with ${cartItems.length} items`}
                className="relative"
                onClick={() => navigate("/cart")}
              >
                <FiShoppingCart size={25} className="text-[#ff4d2d]" aria-hidden="true" />
                {cartItems.length > 0 && (
                  <span
                    aria-live="polite"
                    aria-atomic="true"
                    className="absolute -top-3 -right-3 rounded-full bg-[#ff4d2d] text-white text-xs px-2 py-0.5 font-bold shadow-md"
                  >
                    {cartItems.length}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => navigate("/my-orders")}
              className="hidden md:block px-4 py-1 rounded-lg bg-[#ff4d2d]/10 text-[#ff4d2d] font-medium hover:bg-[#ff4d2d]/20 transition"
              aria-label="My Orders"
            >
              My Orders
            </button>
          </>
        )}

        {/* User Avatar & Menu */}
        <div ref={infoRef} className="relative">
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={showInfo}
            aria-controls="user-menu"
            onClick={() => setShowInfo((prev) => !prev)}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#ff4d2d] text-white text-lg font-semibold shadow-lg select-none"
            title={userData?.fullName || "User"}
          >
            {userData?.fullName?.charAt(0).toUpperCase()}
          </button>
          {showInfo && (
            <div
              id="user-menu"
              role="menu"
              tabIndex={-1}
              className={`absolute top-[calc(100%_+_10px)] right-0 w-44 bg-white rounded-xl shadow-2xl p-4 flex flex-col gap-3 z-[9999] focus:outline-none`}
            >
              {/* User name */}
              <div className="font-semibold text-lg truncate" tabIndex={0} aria-label={`Logged in as ${userData.fullName}`}>
                {userData.fullName}
              </div>
              {/* My Orders (mobile only for user role) */}
              {userData.role === "user" && (
                <button
                  onClick={() => {
                    navigate("/my-orders");
                    setShowInfo(false);
                  }}
                  role="menuitem"
                  className="py-2 px-3 text-[#ff4d2d] text-left font-semibold rounded-lg hover:bg-[#ff4d2d]/10 transition"
                >
                  My Orders
                </button>
              )}
              {/* Log Out */}
              <button
                onClick={handleLogOut}
                role="menuitem"
                className="py-2 px-3 text-[#ff4d2d] text-left font-semibold rounded-lg hover:bg-[#ff4d2d]/10 transition"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Nav;
