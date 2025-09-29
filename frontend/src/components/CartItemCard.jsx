import React from 'react';
import { FaMinus, FaPlus } from "react-icons/fa";
import { CiTrash } from "react-icons/ci";
import { useDispatch } from 'react-redux';
import { removeCartItem, updateQuantity } from '../redux/userSlice';

function CartItemCard({ data }) {
  const dispatch = useDispatch();

  const handleIncrease = (id, currentQty) => {
    dispatch(updateQuantity({ id, quantity: currentQty + 1 }));
  };

  const handleDecrease = (id, currentQty) => {
    if (currentQty > 1) {
      dispatch(updateQuantity({ id, quantity: currentQty - 1 }));
    }
  };

  const handleRemove = (id) => {
    dispatch(removeCartItem(id));
  };

  return (
    <article
      className="flex items-center justify-between bg-white p-4 rounded-xl shadow border"
      aria-label={`${data.name} cart item`}
      role="region"
      tabIndex={0}
    >
      <div className="flex items-center gap-4">
        <img
          src={data.image}
          alt={data.name}
          className="w-20 h-20 object-cover rounded-lg border"
          loading="lazy"
          decoding="async"
        />
        <div>
          <h2 className="font-medium text-gray-800" title={data.name}>
            {data.name}
          </h2>
          <p className="text-sm text-gray-500" aria-label={`Unit price ₹${data.price} times quantity ${data.quantity}`}>
            ₹{data.price} x {data.quantity}
          </p>
          <p className="font-bold text-gray-900" aria-live="polite" aria-atomic="true">
            ₹{data.price * data.quantity}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3" role="group" aria-label={`Quantity controls for ${data.name}`}>
        <button
          className="p-2 cursor-pointer bg-gray-100 rounded-full hover:bg-gray-200"
          onClick={() => handleDecrease(data.id, data.quantity)}
          aria-label={`Decrease quantity of ${data.name}`}
          disabled={data.quantity <= 1}
          type="button"
        >
          <FaMinus size={12} aria-hidden="true" />
        </button>
        <span aria-live="polite" aria-atomic="true" aria-label={`Quantity: ${data.quantity}`}>
          {data.quantity}
        </span>
        <button
          className="p-2 cursor-pointer bg-gray-100 rounded-full hover:bg-gray-200"
          onClick={() => handleIncrease(data.id, data.quantity)}
          aria-label={`Increase quantity of ${data.name}`}
          type="button"
        >
          <FaPlus size={12} aria-hidden="true" />
        </button>
        <button
          className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200"
          onClick={() => handleRemove(data.id)}
          aria-label={`Remove ${data.name} from cart`}
          type="button"
        >
          <CiTrash size={18} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default CartItemCard;
