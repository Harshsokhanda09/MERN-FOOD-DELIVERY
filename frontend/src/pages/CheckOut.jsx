import React, { useEffect, useState } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { TbCurrentLocation } from "react-icons/tb";
import { IoLocationSharp } from "react-icons/io5";
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import "leaflet/dist/leaflet.css";
import { setAddress, setLocation } from '../redux/mapSlice';
import { MdDeliveryDining } from "react-icons/md";
import { FaCreditCard } from "react-icons/fa";
import { FaMobileScreenButton } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';
import { addMyOrder } from '../redux/userSlice';
import { ClipLoader } from 'react-spinners';

function RecenterMap({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location.lat && location.lon) {
      map.setView([location.lat, location.lon], 16, { animate: true });
    }
  }, [location, map]);

  return null;
}

function CheckOut() {
  const { location, address } = useSelector((state) => state.map);
  const { cartItems, totalAmount, userData } = useSelector((state) => state.user);
  const [addressInput, setAddressInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(40);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const apiKey = import.meta.env.VITE_GEOAPIKEY;

  const AmountWithDeliveryFee = totalAmount + deliveryFee;

  useEffect(() => {
    // Update delivery fee based on totalAmount threshold
    setDeliveryFee(totalAmount > 500 ? 0 : 40);
  }, [totalAmount]);

  useEffect(() => {
    setAddressInput(address);
  }, [address]);

  const onDragEnd = (e) => {
    const { lat, lng } = e.target.getLatLng();
    dispatch(setLocation({ lat, lon: lng }));
    getAddressByLatLng(lat, lng);
  };

  const getCurrentLocation = () => {
    if (!userData?.location?.coordinates) {
      alert("User location not available.");
      return;
    }
    const latitude = userData.location.coordinates[1];
    const longitude = userData.location.coordinates[0];
    dispatch(setLocation({ lat: latitude, lon: longitude }));
    getAddressByLatLng(latitude, longitude);
  };

  const getAddressByLatLng = async (lat, lng) => {
    try {
      const result = await axios.get(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&format=json&apiKey=${apiKey}`
      );
      const addr = result?.data?.results?.[0]?.address_line2 || result?.data?.results?.[0]?.address_line1 || "";
      dispatch(setAddress(addr));
      setAddressInput(addr);
    } catch (error) {
      console.error("Failed to fetch address:", error);
    }
  };

  const getLatLngByAddress = async () => {
    if (!addressInput.trim()) {
      alert("Please enter an address.");
      return;
    }
    try {
      const result = await axios.get(
        `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(addressInput)}&apiKey=${apiKey}`
      );
      const { lat, lon } = result.data.features[0].properties;
      dispatch(setLocation({ lat, lon }));
    } catch (error) {
      console.error("Failed to fetch lat/lng for address:", error);
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty");
      return;
    }
    if (!addressInput.trim()) {
      alert("Please enter a delivery address");
      return;
    }
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/place-order`,
        {
          paymentMethod,
          deliveryAddress: {
            text: addressInput,
            latitude: location.lat,
            longitude: location.lon,
          },
          totalAmount: AmountWithDeliveryFee,
          cartItems,
        },
        { withCredentials: true }
      );

      if (paymentMethod === "cod") {
        dispatch(addMyOrder(result.data));
        navigate("/order-placed");
      } else {
        openRazorpayWindow(result.data.orderId, result.data.razorOrder);
      }
    } catch (error) {
      console.error("Failed to place order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openRazorpayWindow = (orderId, razorOrder) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: razorOrder.amount,
      currency: 'INR',
      name: "Vingo",
      description: "Food Delivery Website",
      order_id: razorOrder.id,
      handler: async (response) => {
        try {
          const verifyResult = await axios.post(
            `${serverUrl}/api/order/verify-payment`,
            {
              razorpay_payment_id: response.razorpay_payment_id,
              orderId,
            },
            { withCredentials: true }
          );
          dispatch(addMyOrder(verifyResult.data));
          navigate("/order-placed");
        } catch (error) {
          console.error("Payment verification failed:", error);
          alert("Payment verification failed. Please contact support.");
        }
      },
      prefill: {
        email: userData?.email,
        contact: userData?.mobile,
      },
      theme: {
        color: "#ff4d2d",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <div className="min-h-screen bg-[#fff9f6] flex items-center justify-center p-6 relative">
      <button
        type="button"
        className="absolute top-5 left-5 z-10 text-[#ff4d2d] focus:outline-none focus:ring-2 focus:ring-orange-400 rounded"
        onClick={() => navigate("/")}
        aria-label="Go back"
      >
        <IoIosArrowRoundBack size={35} />
      </button>
      <div className="w-full max-w-[900px] bg-white rounded-2xl shadow-xl p-6 space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>

        {/* Delivery Location */}
        <section aria-label="Delivery Location">
          <h2 className="text-lg font-semibold mb-2 flex items-center gap-2 text-gray-800">
            <IoLocationSharp className="text-[#ff4d2d]" aria-hidden="true" /> Delivery Location
          </h2>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              aria-label="Delivery address input"
              placeholder="Enter Your Delivery Address.."
              className="flex-1 border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
            />
            <button
              type="button"
              aria-label="Search address"
              className="bg-[#ff4d2d] hover:bg-[#e64526] text-white px-3 py-2 rounded-lg flex items-center justify-center"
              onClick={getLatLngByAddress}
            >
              <IoSearchOutline size={17} />
            </button>
            <button
              type="button"
              aria-label="Use current location"
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg flex items-center justify-center"
              onClick={getCurrentLocation}
            >
              <TbCurrentLocation size={17} />
            </button>
          </div>
          <div className="rounded-xl border overflow-hidden h-64 w-full">
            <MapContainer
              className="w-full h-full"
              center={[location?.lat || 0, location?.lon || 0]}
              zoom={16}
              scrollWheelZoom={false}
              keyboard={true}
            >
              <TileLayer
                attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap location={location} />
              {location?.lat && location?.lon && (
                <Marker
                  position={[location.lat, location.lon]}
                  draggable={true}
                  eventHandlers={{
                    dragend: onDragEnd,
                  }}
                />
              )}
            </MapContainer>
          </div>
        </section>

        {/* Payment Method */}
        <section aria-label="Payment Method">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">Payment Method</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              role="radio"
              tabIndex={0}
              aria-checked={paymentMethod === "cod"}
              onClick={() => setPaymentMethod("cod")}
              onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod("cod")}
              className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                paymentMethod === "cod"
                  ? "border-[#ff4d2d] bg-orange-50 shadow"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <MdDeliveryDining className="text-green-600 text-xl" aria-hidden="true" />
              </span>
              <div>
                <p className="font-medium text-gray-800">Cash On Delivery</p>
                <p className="text-xs text-gray-500">Pay when your food arrives</p>
              </div>
            </div>

            <div
              role="radio"
              tabIndex={0}
              aria-checked={paymentMethod === "online"}
              onClick={() => setPaymentMethod("online")}
              onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod("online")}
              className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                paymentMethod === "online"
                  ? "border-[#ff4d2d] bg-orange-50 shadow"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <FaMobileScreenButton className="text-purple-700 text-lg" aria-hidden="true" />
              </span>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                <FaCreditCard className="text-blue-700 text-lg" aria-hidden="true" />
              </span>
              <div>
                <p className="font-medium text-gray-800">UPI / Credit / Debit Card</p>
                <p className="text-xs text-gray-500">Pay Securely Online</p>
              </div>
            </div>
          </div>
        </section>

        {/* Order Summary */}
        <section aria-label="Order Summary">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">Order Summary</h2>
          <div className="rounded-xl border bg-gray-50 p-4 space-y-2">
            {cartItems.map((item, index) => (
              <div
                key={item.id || index}
                className="flex justify-between text-sm text-gray-700"
                aria-label={`${item.name} quantity ${item.quantity} price ₹${item.price * item.quantity}`}
              >
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            <hr className="border-gray-200 my-2" />
            <div className="flex justify-between font-medium text-gray-800">
              <span>Subtotal</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#ff4d2d] pt-2">
              <span>Total</span>
              <span>₹{AmountWithDeliveryFee}</span>
            </div>
          </div>
        </section>

        {/* Place Order Button */}
        <button
          type="button"
          className="w-full bg-[#ff4d2d] hover:bg-[#e64526] text-white py-3 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff4d2d] transition-all"
          onClick={handlePlaceOrder}
          disabled={loading}
          aria-busy={loading}
          aria-label={paymentMethod === "cod" ? "Place order with cash on delivery" : "Pay and place order online"}
        >
          {loading ? <ClipLoader size={20} color="white" /> : (paymentMethod === "cod" ? "Place Order" : "Pay & Place Order")}
        </button>
      </div>
    </div>
  );
}

export default CheckOut;
