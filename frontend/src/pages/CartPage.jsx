import React from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CartItemCard from '../components/CartItemCard';

function CartPage() {
  const navigate = useNavigate();
  const { cartItems, totalAmount } = useSelector((state) => state.user);

  return (
    <main className="min-h-screen bg-[#fff9f6] flex justify-center p-6" aria-label="Shopping cart page">
      <div className="w-full max-w-[800px]">
        <header className="flex items-center gap-5 mb-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Go back to home"
            className="z-10 text-[#ff4d2d] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4d2d] rounded"
          >
            <IoIosArrowRoundBack size={35} />
          </button>
          <h1 className="text-2xl font-bold text-start" tabIndex={0}>
            Your Cart
          </h1>
        </header>

        {cartItems?.length === 0 ? (
          <p className="text-gray-500 text-lg text-center" role="alert" aria-live="polite">
            Your Cart is Empty
          </p>
        ) : (
          <>
            <section className="space-y-4" aria-label="Cart items list">
              {cartItems.map((item, index) => (
                <CartItemCard data={item} key={item.id || index} />
              ))}
            </section>

            <section
              className="mt-6 bg-white p-4 rounded-xl shadow flex justify-between items-center border"
              aria-label="Total amount"
              tabIndex={0}
            >
              <h2 className="text-lg font-semibold">Total Amount</h2>
              <span className="text-xl font-bold text-[#ff4d2d]" aria-live="polite" aria-atomic="true">
                ₹{totalAmount}
              </span>
            </section>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="bg-[#ff4d2d] text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-[#e64526] transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4d2d]"
                aria-label="Proceed to checkout"
              >
                Proceed to CheckOut
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default CartPage;
