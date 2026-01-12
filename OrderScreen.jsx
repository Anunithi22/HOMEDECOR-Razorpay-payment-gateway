import { useParams } from "react-router-dom";
import {
  useDeliverOrderMutation,
  useGetOrderDetailsQuery,
  usePayOrderMutation,
} from "../slices/ordersApiSlice";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const OrderScreen = () => {
  const { id: orderId } = useParams();

  const {
    data: order,
    refetch,
    isLoading,
    error,
  } = useGetOrderDetailsQuery(orderId);

  const [payOrder, { isLoading: loadingPay }] = usePayOrderMutation();
  const [deliverOrder, { isLoading: loadingDeliver }] = useDeliverOrderMutation();
  const { userInfo } = useSelector((state) => state.auth);

  const [loadingRazorpay, setLoadingRazorpay] = useState(false);

  const handleRazorpayPayment = async () => {
    setLoadingRazorpay(true);
    try {
      const amount = order.totalPrice;

      const { data: razorpayOrder } = await axios.post('/api/orders/create-razorpay-order', { amount });

      const options = {
        key: 'rzp_test_RXHToAKCcIrmzG', // Replace with your actual key
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Home Decor',
        description: 'Order Payment',
        order_id: razorpayOrder.id,
        handler: async function (response) {
          await axios.put(`/api/orders/${razorpayOrder.orderRef}/pay`, {
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
          });
          refetch();
          toast.success("Payment successful");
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
      toast.error("Payment failed");
    } finally {
      setLoadingRazorpay(false);
    }
  };

  const deliverOrderHandler = async () => {
    try {
      await deliverOrder(orderId);
      refetch();
      toast.success("Order delivered");
    } catch (error) {
      toast.error(error?.data?.message || error.message);
    }
  };

  return isLoading ? (
    <Spinner />
  ) : error ? (
    <Alert color="red" content={error?.data?.message || error.error} />
  ) : (
    <div className="px-8">
      <h1 className="mb-4">
        <span className="font-bold">Order:</span> {order._id}
      </h1>

      <div className="md:grid md:grid-cols-5">
        <div className="md:col-span-3">
          {/* SHIPPING */}
          <div className="border-b mb-4">
            <h2 className="font-bold">Shipping</h2>
            <div className="text-sm mt-2">
              <p><span className="font-bold">Name: </span> {order.user.name}</p>
              <p><span className="font-bold">Email: </span> {order.user.email}</p>
              <p><span className="font-bold">Address: </span>
                {order.shippingAddress.address}, {order.shippingAddress.city}{" "}
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
            </div>
            <div className="mx-4">
              {order.isDelivered ? (
                <Alert color="blue" content={`Delivered on ${order.deliveredAt}`} />
              ) : (
                <Alert color="red" content="Not Delivered" />
              )}
            </div>
          </div>

          {/* PAYMENT METHOD */}
          <div className="border-b mb-4">
            <h2 className="font-bold">Payment Method</h2>
            <div className="mt-2 text-sm">
              <p><span className="font-bold">Method: </span> {order.paymentMethod}</p>
            </div>
            <div className="mx-4">
              {order.isPaid ? (
                <Alert color="blue" content={`Paid on ${order.paidAt}`} />
              ) : (
                <Alert color="red" content="Not Paid" />
              )}
            </div>
          </div>

          {/* ORDER ITEMS */}
          <div className="mt-4">
            <h2 className="font-bold">Order Items</h2>
            <div className="m-4 border">
              {order.orderItems.map((item, index) => (
                <div key={index} className="grid grid-cols-5 gap-4 p-4 rounded-md items-center text-sm">
                  <div className="col-span-1">
                    <img src={item.image} alt={item.name} className="h-10 w-10" />
                  </div>
                  <div className="col-span-2">
                    <p>{item.name}</p>
                  </div>
                  <div className="col-span-2">
                    <p>
                      {item.qty} x ₹{item.price} = ₹{item.qty * item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div className="md:col-span-2 md:mx-8 mt-8">
          <div className="border rounded shadow p-4 overflow-hidden">
            <div className="border-b">
              <h2 className="font-bold m-4">Order Summary</h2>
            </div>
            <div className="border-b py-4 text-sm text-gray-900">
              <div className="px-6 flex justify-between">
                <p>Items:</p>
                <p>₹{order.itemsPrice}</p>
              </div>
              <div className="px-6 flex justify-between">
                <p>Shipping:</p>
                <p>₹{order.shippingPrice}</p>
              </div>
              <div className="px-6 flex justify-between">
                <p>Tax:</p>
                <p>₹{order.taxPrice}</p>
              </div>
              <div className="px-6 flex justify-between">
                <p>Total:</p>
                <p>₹{order.totalPrice}</p>
              </div>
            </div>

            {/* PAY ORDER */}
            <div className="overflow-hidden p-6">
              {!order.isPaid && (
                <div>
                  {loadingPay || loadingRazorpay ? (
                    <Spinner />
                  ) : (
                    <button
                      onClick={handleRazorpayPayment}
                      className="btn btn-primary w-full"
                    >
                      Pay with Razorpay
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* MARK AS DELIVERED */}
            {loadingDeliver && <Spinner />}
            {userInfo && userInfo.isAdmin && order.isPaid && !order.isDelivered && (
              <div className="p-6 border-t">
                <button
                  type="button"
                  onClick={deliverOrderHandler}
                  className="p-3 rounded bg-gray-700 text-white hover:bg-gray-600 transition duration-150 ease-linear"
                >
                  Mark As Delivered
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderScreen;
