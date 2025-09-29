import axios from 'axios';
import React from 'react';
import { FaPen, FaTrashAlt } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { useDispatch } from 'react-redux';
import { setMyShopData } from '../redux/ownerSlice';

function OwnerItemCard({ data }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${data.name}"?`)) {
      return;
    }
    try {
      const result = await axios.get(`${serverUrl}/api/item/delete/${data._id}`, { withCredentials: true });
      dispatch(setMyShopData(result.data));
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  return (
    <article
      className="flex bg-white rounded-lg shadow-md overflow-hidden border border-[#ff4d2d] w-full max-w-2xl"
      aria-label={`Food item: ${data.name}`}
      tabIndex={0}
    >
      <div className="w-36 flex-shrink-0 bg-gray-50">
        <img
          src={data.image}
          alt={`Image of ${data.name}`}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="flex flex-col justify-between p-3 flex-1">
        <div>
          <h2 className="text-base font-semibold text-[#ff4d2d]" title={data.name}>
            {data.name}
          </h2>
          <p>
            <span className="font-medium text-gray-700">Category:</span> {data.category}
          </p>
          <p>
            <span className="font-medium text-gray-700">Food Type:</span> {data.foodType}
          </p>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="text-[#ff4d2d] font-bold" aria-label={`Price ₹${data.price}`}>
            ₹{data.price}
          </div>
          <div className="flex items-center gap-4">
            <button
              className="p-2 cursor-pointer rounded-full hover:bg-[#ff4d2d]/10 text-[#ff4d2d] focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
              onClick={() => navigate(`/edit-item/${data._id}`)}
              aria-label={`Edit item ${data.name}`}
              type="button"
            >
              <FaPen size={16} aria-hidden="true" />
            </button>
            <button
              className="p-2 cursor-pointer rounded-full hover:bg-[#ff4d2d]/10 text-[#ff4d2d] focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
              onClick={handleDelete}
              aria-label={`Delete item ${data.name}`}
              type="button"
            >
              <FaTrashAlt size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default OwnerItemCard;
