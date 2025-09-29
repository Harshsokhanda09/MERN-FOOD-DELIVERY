import axios from 'axios';
import React, { useState } from 'react';
import { MdPhone } from "react-icons/md";
import { serverUrl } from '../App';
import { useDispatch } from 'react-redux';
import { updateOrderStatus } from '../redux/userSlice';

function OwnerOrderCard({ data }) {
  const [availableBoys, setAvailableBoys] = useState([]);
  const dispatch = useDispatch();

  const handleUpdateStatus = async (orderId, shopId, status) => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/update-status/${orderId}/${shopId}`,
        { status },
        { withCredentials: true }
      );
      dispatch(updateOrderStatus({ orderId, shopId, status }));
      setAvailableBoys(result.data.availableBoys || []);
      console.log(result.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <article className="bg-white rounded-lg shadow p-4 space-y-4" aria-label={`Order details for ${data.user.fullName}`}>
      {/* User Info */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800">{data.user.fullName}</h2>
        <p className="text-sm text-gray-500">{data.user.email}</p>
        <p className="flex items-center gap-2 text-sm text-gray-600 mt-1">
          <MdPhone aria-hidden="true" />
          <span>{data.user.mobile}</span>
        </p>
        {data.paymentMethod === "online" ? (
          <p className="gap-2 text-sm text-gray-600" aria-label="Payment status">
            Payment: {data.payment ? "Paid" : "Unpaid"}
          </p>
        ) : (
          <p className="gap-2 text-sm text-gray-600" aria-label="Payment method">
            Payment Method: {data.paymentMethod}
          </p>
        )}
      </section>

      {/* Delivery Address */}
      <section className="flex flex-col gap-1 text-gray-600 text-sm">
        <p>{data?.deliveryAddress?.text}</p>
        <p className="text-xs text-gray-500" aria-label={`Latitude ${data?.deliveryAddress.latitude}, Longitude ${data?.deliveryAddress.longitude}`}>
          Lat: {data?.deliveryAddress.latitude} , Lon: {data?.deliveryAddress.longitude}
        </p>
      </section>

      {/* Ordered Items */}
      <section className="flex space-x-4 overflow-x-auto pb-2" aria-label="Order items">
        {data.shopOrders.shopOrderItems.map((item, index) => (
          <div key={item._id || index} className="flex-shrink-0 w-40 border rounded-lg p-2 bg-white" role="group" aria-label={`${item.name} item`}>
            <img
              src={item.item.image}
              alt={`Image of ${item.name}`}
              className="w-full h-24 object-cover rounded"
              loading="lazy"
              decoding="async"
            />
            <p className="text-sm font-semibold mt-1 truncate" title={item.name}>{item.name}</p>
            <p className="text-xs text-gray-500" aria-label={`Quantity ${item.quantity} times price ₹${item.price}`}>
              Qty: {item.quantity} x ₹{item.price}
            </p>
          </div>
        ))}
      </section>

      {/* Status and Update */}
      <section className="flex justify-between items-center mt-auto pt-3 border-t border-gray-100" aria-label="Order status and update">
        <span className="text-sm" aria-live="polite">
          Status:{' '}
          <span className="font-semibold capitalize text-[#ff4d2d]">
            {data.shopOrders.status}
          </span>
        </span>

        <select
          className="rounded-md border px-3 py-1 text-sm focus:outline-none focus:ring-2 border-[#ff4d2d] text-[#ff4d2d]"
          onChange={(e) => handleUpdateStatus(data._id, data.shopOrders.shop._id, e.target.value)}
          aria-label="Change order status"
          defaultValue=""
        >
          <option value="" disabled>Change</option>
          <option value="pending">Pending</option>
          <option value="preparing">Preparing</option>
          <option value="out of delivery">Out Of Delivery</option>
        </select>
      </section>

      {/* Delivery Boys Info (visible only when status is 'out of delivery') */}
      {data.shopOrders.status === "out of delivery" && (
        <section
          className="mt-3 p-2 border rounded-lg text-sm bg-orange-50 gap-4"
          aria-label="Delivery boys information"
        >
          {data.shopOrders.assignedDeliveryBoy ? (
            <>
              <p>Assigned Delivery Boy:</p>
              <div className="text-gray-800" aria-label={`Assigned delivery boy ${data.shopOrders.assignedDeliveryBoy.fullName}, phone ${data.shopOrders.assignedDeliveryBoy.mobile}`}>
                {data.shopOrders.assignedDeliveryBoy.fullName} - {data.shopOrders.assignedDeliveryBoy.mobile}
              </div>
            </>
          ) : availableBoys.length > 0 ? (
            <>
              <p>Available Delivery Boys:</p>
              {availableBoys.map((b, index) => (
                <div key={b._id || index} className="text-gray-800" aria-label={`Available delivery boy ${b.fullName}, phone ${b.mobile}`}>
                  {b.fullName} - {b.mobile}
                </div>
              ))}
            </>
          ) : (
            <div>Waiting for delivery boy to accept</div>
          )}
        </section>
      )}

      {/* Order Total */}
      <section className="text-right font-bold text-gray-800 text-sm" aria-label={`Order total ₹${data.shopOrders.subtotal}`}>
        Total: ₹{data.shopOrders.subtotal}
      </section>
    </article>
  );
}

export default OwnerOrderCard;
