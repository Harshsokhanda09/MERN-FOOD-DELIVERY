import React, { useState, useEffect } from 'react';
import {
  FaLeaf,
  FaDrumstickBite,
  FaStar,
  FaMinus,
  FaPlus,
  FaShoppingCart,
} from 'react-icons/fa';
import { FaRegStar } from 'react-icons/fa6';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeCartItem } from '../redux/userSlice';

function FoodCard({ data }) {
  const dispatch = useDispatch();
  const { cartItems } = useSelector(state => state.user);
  // Initialize quantity based on cart if item exists
  const existingCartItem = cartItems.find(i => i.id === data._id);
  const [quantity, setQuantity] = useState(existingCartItem ? existingCartItem.quantity : 0);

  // Keep quantity in sync if cart items update externally
  useEffect(() => {
    if (existingCartItem) {
      setQuantity(existingCartItem.quantity);
    } else {
      setQuantity(0);
    }
  }, [existingCartItem]);

  // Renders 5 stars, filled or outlined, based on rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <FaStar key={i} className="text-yellow-500 text-lg" aria-hidden="true" />
        ) : (
          <FaRegStar key={i} className="text-yellow-500 text-lg" aria-hidden="true" />
        )
      );
    }
    return stars;
  };

  const handleIncrease = () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
    dispatch(addToCart({
      id: data._id,
      name: data.name,
      price: data.price,
      image: data.image,
      shop: data.shop,
      quantity: newQty,
      foodType: data.foodType,
    }));
  };

  const handleDecrease = () => {
    if (quantity > 0) {
      const newQty = quantity - 1;
      setQuantity(newQty);
      if (newQty === 0) {
        dispatch(removeCartItem(data._id));
      } else {
        dispatch(addToCart({
          id: data._id,
          name: data.name,
          price: data.price,
          image: data.image,
          shop: data.shop,
          quantity: newQty,
          foodType: data.foodType,
        }));
      }
    }
  };

  const handleAddToCartClick = () => {
    if (quantity > 0) {
      dispatch(addToCart({
        id: data._id,
        name: data.name,
        price: data.price,
        image: data.image,
        shop: data.shop,
        quantity,
        foodType: data.foodType,
      }));
    }
  };

  return (
    <article
      className="w-[250px] rounded-2xl border-2 border-[#ff4d2d] bg-white shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
      aria-label={`${data.name} food item card`}
    >
      <div className="relative w-full h-[170px] flex justify-center items-center bg-white">
        <div className="absolute top-3 right-3 bg-white rounded-full p-1 shadow" aria-hidden="true">
          {data.foodType === 'veg' ? (
            <FaLeaf className="text-green-600 text-lg" />
          ) : (
            <FaDrumstickBite className="text-red-600 text-lg" />
          )}
        </div>
        <img
          src={data.image}
          alt={data.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="flex-1 flex flex-col p-4">
        <h2 className="font-semibold text-gray-900 text-base truncate" title={data.name}>
          {data.name}
        </h2>

        <div className="flex items-center gap-1 mt-1" aria-label={`Rated ${data.rating?.average || 0} out of 5 stars`}>
          {renderStars(data.rating?.average || 0)}
          <span className="text-xs text-gray-500" aria-label={`${data.rating?.count || 0} reviews`}>
            ({data.rating?.count || 0})
          </span>
        </div>
      </div>

      <footer className="flex items-center justify-between mt-auto p-3">
        <span className="font-bold text-gray-900 text-lg" aria-live="polite" aria-atomic="true">
          ₹{data.price}
        </span>

        <div className="flex items-center border rounded-full overflow-hidden shadow-sm" role="group" aria-label="Quantity controls">
          <button
            className="px-2 py-1 hover:bg-gray-100 transition"
            onClick={handleDecrease}
            aria-label={`Decrease quantity. Current quantity ${quantity}`}
            disabled={quantity === 0}
            type="button"
          >
            <FaMinus size={12} />
          </button>
          <span className="w-8 text-center" aria-live="polite" aria-atomic="true">
            {quantity}
          </span>
          <button
            className="px-2 py-1 hover:bg-gray-100 transition"
            onClick={handleIncrease}
            aria-label={`Increase quantity. Current quantity ${quantity}`}
            type="button"
          >
            <FaPlus size={12} />
          </button>
          <button
            className={`text-white px-3 py-2 transition-colors ${
              quantity > 0 ? 'bg-[#ff4d2d] hover:bg-[#e64323]' : 'bg-gray-400 cursor-not-allowed'
            }`}
            onClick={handleAddToCartClick}
            disabled={quantity === 0}
            aria-label="Add to cart"
            type="button"
          >
            <FaShoppingCart size={16} />
          </button>
        </div>
      </footer>
    </article>
  );
}

export default FoodCard;
