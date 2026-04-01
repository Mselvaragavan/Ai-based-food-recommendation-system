import { useState, useEffect } from 'react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api from '../services/api';

const HomeKitchenDashboard = () => {
  useDocumentTitle('Home Kitchen Dashboard');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quotedPrices, setQuotedPrices] = useState({});

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/homekitchen/orders');
      setOrders(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const payload = { status: newStatus };
      
      // If quoting the order, attach the custom price they typed
      if (newStatus === 'quoted') {
        const price = quotedPrices[orderId];
        if (!price || price <= 0) {
          alert('Please enter a valid price to quote for this order.');
          return;
        }
        payload.price = price;
      }

      await api.patch(`/api/homekitchen/order-status/${orderId}`, payload);
      fetchOrders(); // refresh
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handlePriceChange = (orderId, val) => {
    setQuotedPrices(prev => ({ ...prev, [orderId]: val }));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-purple-100 text-purple-800';
      case 'out_for_delivery': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-md">
        <h1 className="text-3xl font-bold text-gray-900">Home Kitchen Dashboard</h1>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Incoming Orders</h2>
        
        {loading ? (
          <p className="text-gray-500">Loading orders...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : orders.length === 0 ? (
          <p className="text-gray-500">No recent orders found.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow bg-gray-50">
                <div className="flex flex-col md:flex-row justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{order.foodItem.name}</h3>
                    {order.foodItem.description && (
                      <p className="text-sm font-medium text-blue-700 italic mt-1 leading-relaxed max-w-2xl">{order.foodItem.description}</p>
                    )}
                    <p className="text-sm text-gray-600 mt-2">Qty: {order.foodItem.quantity}</p>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div>
                    <p><strong>Patient:</strong> {order.patient?.name || 'Unknown'}</p>
                    <p><strong>Notes:</strong> {order.foodItem.cookingNotes?.length > 0 ? order.foodItem.cookingNotes.join(', ') : 'None'}</p>
                  </div>
                  <div>
                    <p><strong>Address:</strong> {order.deliveryAddress?.street || 'No street provided'}, {order.deliveryAddress?.city}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-3 items-center">
                  {order.status === 'pending' && (
                    <>
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 font-medium">Quote Price (₹):</label>
                        <input 
                          type="number" 
                          min="0"
                          value={quotedPrices[order._id] || ''}
                          onChange={(e) => handlePriceChange(order._id, e.target.value)}
                          className="border border-gray-300 rounded px-3 py-1.5 w-24 text-sm focus:outline-none focus:border-blue-500"
                          placeholder="0.00"
                        />
                      </div>
                      <button onClick={() => handleUpdateStatus(order._id, 'quoted')} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 text-sm">Send Price Quote</button>
                      <button onClick={() => handleUpdateStatus(order._id, 'rejected')} className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700 text-sm">Reject Request</button>
                    </>
                  )}
                  {order.status === 'quoted' && (
                    <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded font-medium text-sm flex-1">
                      Quote Sent (₹{order.price}). Awaiting patient approval...
                    </div>
                  )}
                  {order.status === 'accepted' && (
                    <>
                      <span className="text-sm font-bold text-green-700 mr-2">Patient Approved! (₹{order.price})</span>
                      <button onClick={() => handleUpdateStatus(order._id, 'preparing')} className="bg-purple-600 text-white px-4 py-2 rounded shadow hover:bg-purple-700 text-sm">Start Preparing</button>
                    </>
                  )}
                  {order.status === 'preparing' && (
                    <button onClick={() => handleUpdateStatus(order._id, 'out_for_delivery')} className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 text-sm">Out for Delivery</button>
                  )}
                  {order.status === 'out_for_delivery' && (
                    <button onClick={() => handleUpdateStatus(order._id, 'delivered')} className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 text-sm">Mark Delivered</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeKitchenDashboard;
