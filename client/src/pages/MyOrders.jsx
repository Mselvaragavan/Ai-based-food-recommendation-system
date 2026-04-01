import { useState, useEffect } from 'react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api from '../services/api';

const MyOrders = () => {
  useDocumentTitle('My Orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/order/my-orders');
      setOrders(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleQuoteResponse = async (orderId, newStatus) => {
    try {
      await api.patch(`/api/order/status/${orderId}`, { status: newStatus });
      fetchOrders(); // Refresh order list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'quoted': return 'bg-orange-100 text-orange-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-purple-100 text-purple-800';
      case 'out_for_delivery': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': 
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">My Kitchen Orders</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <p className="text-red-500 text-center py-4">{error}</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500 mb-2">You haven't placed any Home Kitchen orders yet.</p>
            <p className="text-sm text-gray-400">Head over to your Meal Plan to order your first healthy meal!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <div className="flex flex-col md:flex-row justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{order.foodItem.name}</h3>
                  <div className="mt-2 md:mt-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-gray-600 mb-4">
                  <p><strong>Kitchen:</strong> {order.kitchen?.name || 'Unknown Kitchen'}</p>
                  <p><strong>Delivery To:</strong> {order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                  <p><strong>Contact:</strong> {order.deliveryAddress?.phone}</p>
                  {order.price > 0 && <p className="mt-1 text-green-700 font-bold">Price: ₹{order.price}</p>}
                </div>

                {order.status === 'quoted' && (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mt-4">
                    <h4 className="font-bold text-yellow-800 mb-2">Price Quote Received!</h4>
                    <p className="text-sm text-yellow-700 mb-3">
                      The Home Kitchen has reviewed your dietary limits and quoted <strong>₹{order.price}</strong> for this meal.
                    </p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleQuoteResponse(order._id, 'accepted')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium text-sm transition"
                      >
                        Accept & Pay ₹{order.price}
                      </button>
                      <button 
                        onClick={() => handleQuoteResponse(order._id, 'cancelled')}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded font-medium text-sm transition"
                      >
                        Reject Offer
                      </button>
                    </div>
                  </div>
                )}
                
                {order.status === 'accepted' && (
                  <p className="text-sm font-medium text-blue-600 mt-2">Waiting for kitchen to start preparing...</p>
                )}
                
                {order.status === 'preparing' && (
                  <p className="text-sm font-medium text-purple-600 mt-2">Your food is currently being prepared!</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
