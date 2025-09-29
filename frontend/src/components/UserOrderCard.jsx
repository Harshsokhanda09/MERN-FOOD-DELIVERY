import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';

function UserOrderCard({ data }) {
  const navigate = useNavigate();
  const [selectedRating, setSelectedRating] = useState({}); // { itemId: rating }

  // Format ISO date string to `dd MMM yyyy`
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Handle rating submission and update local UI state
  const handleRating = async (itemId, rating) => {
    try {
      await axios.post(
        `${serverUrl}/api/item/rating`,
        { itemId, rating },
        { withCredentials: true }
      );
      setSelectedRating((prev) => ({
        ...prev,
        [itemId]: rating,
      }));
    } catch (error) {
      console.error('Failed to submit rating:', error);
    }
  };

  return (
    <article className="bg-white rounded-lg shadow p-4 space-y-4" aria-label={`Order ${data._id.slice(-6)}`}>
      {/* Order Header */}
      <header className="flex justify-between border-b pb-2">
        <div>
          <p className="font-semibold">order #{data._id.slice(-6)}</p>
          <p className="text-sm text-gray-500">Date: {formatDate(data.createdAt)}</p>
        </div>
        <div className="text-right">
          {data.paymentMethod === "cod" ? (
            <p className="text-sm text-gray-500">{data.paymentMethod?.toUpperCase()}</p>
          ) : (
            <p className="text-sm text-gray-500 font-semibold" aria-label="Payment status">
              Payment: {data.payment ? 'Completed' : 'Pending'}
            </p>
          )}
          <p className="font-medium text-blue-600 capitalize" aria-label="Order status">
            {data.shopOrders?.[0]?.status}
          </p>
        </div>
      </header>

      {/* Shop Orders */}
      {data.shopOrders.map((shopOrder, sIndex) => (
        <section
          key={shopOrder._id || sIndex}
          className="border rounded-lg p-3 bg-[#fffaf7] space-y-3"
          aria-label={`Shop order from ${shopOrder.shop.name}`}
        >
          <h3 className="font-semibold">{shopOrder.shop.name}</h3>

          <div
            className="flex space-x-4 overflow-x-auto pb-2"
            tabIndex={0}
            aria-label="Ordered items"
          >
            {shopOrder.shopOrderItems.map((item, iIndex) => (
              <article
                key={item.item._id || iIndex}
                className="flex-shrink-0 w-40 border rounded-lg p-2 bg-white"
                aria-label={`${item.name}, quantity ${item.quantity}, price ${item.price} rupees`}
              >
                <img
                  src={item.item.image}
                  alt={`Image of ${item.name}`}
                  className="w-full h-24 object-cover rounded"
                  loading="lazy"
                  decoding="async"
                />
                <p className="text-sm font-semibold mt-1 truncate" title={item.name}>
                  {item.name}
                </p>
                <p className="text-xs text-gray-500" aria-label={`Quantity: ${item.quantity} times price ₹${item.price}`}>
                  Qty: {item.quantity} x ₹{item.price}
                </p>

                {shopOrder.status === "delivered" && (
                  <div className="flex space-x-1 mt-2" role="radiogroup" aria-label={`Rate the item ${item.name}`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        className={`text-lg focus:outline-none ${
                          selectedRating[item.item._id] >= star ? 'text-yellow-400' : 'text-gray-400'
                        }`}
                        onClick={() => handleRating(item.item._id, star)}
                        aria-pressed={selectedRating[item.item._id] === star}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        type="button"
                      >
                        ★
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="flex justify-between items-center border-t pt-2">
            <p className="font-semibold" aria-label="Subtotal amount">
              Subtotal: ₹{shopOrder.subtotal}
            </p>
            <span className="text-sm font-medium text-blue-600 capitalize">{shopOrder.status}</span>
          </div>
        </section>
      ))}

      {/* Footer with total and tracking button */}
      <footer className="flex justify-between items-center border-t pt-2">
        <p className="font-semibold" aria-label="Order total amount">
          Total: ₹{data.totalAmount}
        </p>
        <button
          className="bg-[#ff4d2d] hover:bg-[#e64526] text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4d2d]"
          onClick={() => navigate(`/track-order/${data._id}`)}
          aria-label="Track this order"
          type="button"
        >
          Track Order
        </button>
      </footer>
    </article>
  );
}

export default UserOrderCard;
