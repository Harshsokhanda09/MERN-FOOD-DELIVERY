import React from 'react';
import Nav from './Nav';
import { useSelector } from 'react-redux';
import { FaUtensils, FaPen } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import OwnerItemCard from './OwnerItemCard';

function OwnerDashboard() {
  const { myShopData } = useSelector(state => state.owner);
  const navigate = useNavigate();

  return (
    <div className="w-full min-h-screen bg-[#fff9f6] flex flex-col items-center">
      <Nav />
      {!myShopData ? (
        <section aria-label="Add your restaurant" className="flex justify-center items-center p-4 sm:p-6 w-full max-w-md">
          <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300 w-full text-center">
            <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4 mx-auto" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Add Your Restaurant</h2>
            <p className="text-gray-600 mb-4 text-sm sm:text-base">
              Join our food delivery platform and reach thousands of hungry customers every day.
            </p>
            <button
              className="bg-[#ff4d2d] text-white px-5 sm:px-6 py-2 rounded-full font-medium shadow-md hover:bg-orange-600 transition-colors duration-200"
              onClick={() => navigate("/create-edit-shop")}
              aria-label="Get started to add restaurant"
              type="button"
            >
              Get Started
            </button>
          </div>
        </section>
      ) : (
        <section className="w-full flex flex-col items-center gap-6 px-4 sm:px-6">
          <h1 className="text-2xl sm:text-3xl text-gray-900 mt-8 flex items-center gap-3 text-center">
            <FaUtensils className="text-[#ff4d2d] w-14 h-14" aria-hidden="true" /> Welcome to {myShopData.name}
          </h1>

          <div
            className="bg-white shadow-lg rounded-xl overflow-hidden border border-orange-100 hover:shadow-2xl transition-all duration-300 w-full max-w-3xl relative"
            aria-label={`Restaurant details for ${myShopData.name}`}
          >
            <button
              onClick={() => navigate("/create-edit-shop")}
              aria-label="Edit shop details"
              className="absolute top-4 right-4 bg-[#ff4d2d] text-white p-2 rounded-full shadow-md hover:bg-orange-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400"
              type="button"
            >
              <FaPen size={20} />
            </button>

            <img
              src={myShopData.image}
              alt={`Image of ${myShopData.name}`}
              className="w-full h-48 sm:h-64 object-cover"
              loading="lazy"
              decoding="async"
            />

            <div className="p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">{myShopData.name}</h2>
              <p className="text-gray-500">
                {myShopData.city}, {myShopData.state}
              </p>
              <p className="text-gray-500 mb-4">{myShopData.address}</p>
            </div>
          </div>

          {myShopData.items.length === 0 ? (
            <section aria-label="Add your food items" className="flex justify-center items-center p-4 sm:p-6 w-full max-w-md">
              <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300 w-full text-center">
                <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4 mx-auto" aria-hidden="true" />
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Add Your Food Item</h2>
                <p className="text-gray-600 mb-4 text-sm sm:text-base">
                  Share your delicious creations with our customers by adding them to the menu.
                </p>
                <button
                  className="bg-[#ff4d2d] text-white px-5 sm:px-6 py-2 rounded-full font-medium shadow-md hover:bg-orange-600 transition-colors duration-200"
                  onClick={() => navigate("/add-item")}
                  aria-label="Add new food item"
                  type="button"
                >
                  Add Food
                </button>
              </div>
            </section>
          ) : (
            <section
              aria-label="List of food items"
              className="flex flex-col items-center gap-4 w-full max-w-3xl"
            >
              {myShopData.items.map((item, index) => (
                <OwnerItemCard data={item} key={item._id || index} />
              ))}
            </section>
          )}
        </section>
      )}
    </div>
  );
}

export default OwnerDashboard;
