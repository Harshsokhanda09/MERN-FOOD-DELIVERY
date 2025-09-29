import React, { useState, useEffect } from 'react';
import { IoIosArrowBack } from "react-icons/io";
import { FaUtensils } from "react-icons/fa";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';
import { setMyShopData } from '../redux/ownerSlice';
import { ClipLoader } from 'react-spinners';

function EditItem() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { itemId } = useParams();
  const { myShopData } = useSelector(state => state.owner);

  const categories = [
    "Snacks",
    "Main Course",
    "Desserts",
    "Pizza",
    "Burgers",
    "Sandwiches",
    "South Indian",
    "North Indian",
    "Chinese",
    "Fast Food",
    "Others"
  ];

  const [currentItem, setCurrentItem] = useState(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [frontendImage, setFrontendImage] = useState("");
  const [backendImage, setBackendImage] = useState(null);
  const [category, setCategory] = useState("");
  const [foodType, setFoodType] = useState("veg");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchItem() {
      try {
        const result = await axios.get(`${serverUrl}/api/item/get-by-id/${itemId}`, { withCredentials: true });
        setCurrentItem(result.data);
      } catch (error) {
        console.error('Failed to fetch item:', error);
      }
    }
    if(itemId) {
      fetchItem();
    }
  }, [itemId]);

  useEffect(() => {
    if (currentItem) {
      setName(currentItem.name || "");
      setPrice(currentItem.price || "");
      setCategory(currentItem.category || "");
      setFoodType(currentItem.foodType || "veg");
      setFrontendImage(currentItem.image || "");
      setBackendImage(null);
    }
  }, [currentItem]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBackendImage(file);
      setFrontendImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter the item name.");
      return;
    }
    if (!category.trim()) {
      alert("Please select a category.");
      return;
    }
    if (!price || price <= 0) {
      alert("Please enter a valid price.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category", category);
      formData.append("foodType", foodType);
      formData.append("price", price);
      if (backendImage) {
        formData.append("image", backendImage);
      }
      const response = await axios.post(`${serverUrl}/api/item/edit-by-id/${itemId}`, formData, { withCredentials: true });
      dispatch(setMyShopData(response.data));
      navigate("/");
    } catch (error) {
      console.error('Failed to update item:', error);
      alert("Failed to update item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-br from-orange-50 to-white p-6 relative">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="absolute top-5 left-5 z-10 text-[#ff4d0d] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 rounded"
        aria-label="Go back"
      >
        <IoIosArrowBack size={35} />
      </button>

      <div className="max-w-lg w-full bg-white shadow-xl rounded-2xl p-8 border border-orange-100">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-orange-100 p-4 rounded-full mb-4">
            <FaUtensils className="text-[#ff4d0d] w-16 h-16" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Edit Food
          </h1>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="itemName" className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              id="itemName"
              type="text"
              placeholder="Enter Item Name"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              aria-required="true"
            />
          </div>

          <div>
            <label htmlFor="itemImage" className="block text-sm font-medium text-gray-700 mb-1">
              Food Image
            </label>
            <input
              id="itemImage"
              type="file"
              accept="image/*"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={handleImage}
              aria-describedby="itemImageDesc"
            />
            {frontendImage && (
              <div className="mt-4">
                <img
                  src={frontendImage}
                  alt={name ? `${name} Preview` : "Food Preview"}
                  className="w-full h-48 object-cover rounded-lg border"
                  loading="lazy"
                />
              </div>
            )}
            <p id="itemImageDesc" className="sr-only">
              Preview of the upload item image.
            </p>
          </div>

          <div>
            <label htmlFor="itemPrice" className="block text-sm font-medium text-gray-700 mb-1">
              Price
            </label>
            <input
              id="itemPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={price}
              onChange={e => setPrice(e.target.value)}
              required
              aria-required="true"
              inputMode="decimal"
            />
          </div>

          <div>
            <label htmlFor="itemCategory" className="block text-sm font-medium text-gray-700 mb-1">
              Select Category
            </label>
            <select
              id="itemCategory"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={category}
              onChange={e => setCategory(e.target.value)}
              required
              aria-required="true"
            >
              <option value="" disabled>
                Select Category
              </option>
              {categories.map((cate, idx) => (
                <option key={cate + idx} value={cate}>
                  {cate}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="itemFoodType" className="block text-sm font-medium text-gray-700 mb-1">
              Select Food Type
            </label>
            <select
              id="itemFoodType"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={foodType}
              onChange={e => setFoodType(e.target.value)}
              required
              aria-required="true"
            >
              <option value="" disabled>
                Select Food Type
              </option>
              <option value="veg">Veg</option>
              <option value="non veg">Non Veg</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#ff4d0d] text-white px-6 py-3 rounded-lg shadow-md hover:bg-[#e64526] transition-colors disabled:opacity-50 cursor-pointer"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? <ClipLoader size={20} color="white" /> : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditItem;
