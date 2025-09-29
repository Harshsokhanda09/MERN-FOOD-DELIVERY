import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IoIosArrowBack } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import UserOrderCard from '../components/UserOrderCard';
import OwnerOrderCard from '../components/OwnerOrderCard';
import { setMyOrders, updateRealtimeOrderStatus } from '../redux/userSlice';

function MyOrders() {
  const { userData, myOrders, socket } = useSelector(state => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (data) => {
      if (data.shopOrders?.owner._id === userData._id) {
        dispatch(setMyOrders([data, ...myOrders]));
      }
    };

    const handleUpdateStatus = ({ orderId, shopId, status, userId }) => {
      if (userId === userData._id) {
        dispatch(updateRealtimeOrderStatus({ orderId, shopId, status }));
      }
    };

    socket.on('newOrder', handleNewOrder);
    socket.on('update-status', handleUpdateStatus);

    return () => {
      socket.off('newOrder', handleNewOrder);
      socket.off('update-status', handleUpdateStatus);
    };
  }, [socket, userData, myOrders, dispatch]);

  return (
    <main className="w-full min-h-screen bg-[#fff6f6] flex justify-center px-4" aria-label="My Orders Page">
      <div className="w-full max-w-[800px] p-4">
        <header className="flex items-center gap-5 mb-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Go back"
            className="z-10 text-[#ff4d0d] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4d0d] rounded"
          >
            <IoIosArrowBack size={35} />
          </button>
          <h1 tabIndex={0} className="text-2xl font-bold text-left">My Orders</h1>
        </header>
        <section aria-live="polite" aria-relevant="additions" className="space-y-6">
          {myOrders && myOrders.length > 0 ? (
            myOrders.map((order, index) => (
              userData.role === "user"
                ? <UserOrderCard data={order} key={order._id || index} />
                : userData.role === "owner"
                  ? <OwnerOrderCard data={order} key={order._id || index} />
                  : null
            ))
          ) : (
            <p className="text-center text-gray-500" role="alert">No orders found.</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default MyOrders;
