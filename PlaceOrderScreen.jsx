import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const PlaceOrderScreen = () => {
  const cart = useSelector((state) => state.cart);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleRazorpayPayment = async () => {
    setLoading(true);
    try {
      const amount = cart.totalPrice;

      const { data: razorpayOrder } = await axios.post('/api/orders/create-razorpay-order', { amount });

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Home Decor',
        description: 'Order Payment',
        order_id: razorpayOrder.id,
        handler: async function (response) {
          toast.success('✅ Payment successful! Razorpay ID: ' + response.razorpay_payment_id);

          await axios.put(`/api/orders/${razorpayOrder.orderRef}/pay`, {
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
          });

          navigate(`/order/${razorpayOrder.orderRef}`);
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
        },
        theme: {
          color: '#3399cc',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error('❌ Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">🛒 Place Your Order</h2>

        <div className="text-sm text-gray-700 mb-4 space-y-2">
          <p><span className="font-semibold">Items:</span> {cart.cartItems.length}</p>
          <p><span className="font-semibold">Subtotal:</span> ₹{cart.itemsPrice}</p>
          <p><span className="font-semibold">Shipping:</span> ₹{cart.shippingPrice}</p>
          <p><span className="font-semibold">Tax:</span> ₹{cart.taxPrice}</p>
          <p className="text-lg font-bold text-gray-900 border-t pt-2">Total: ₹{cart.totalPrice}</p>
        </div>

        <button
          onClick={handleRazorpayPayment}
          className={`w-full py-2 px-4 rounded-md text-white font-semibold transition ${
            loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'
          }`}
          disabled={loading}
        >
          {loading ? 'Processing Payment...' : 'Pay with Razorpay'}
        </button>

        <ToastContainer />
      </div>
    </div>
  );
};

export default PlaceOrderScreen;
