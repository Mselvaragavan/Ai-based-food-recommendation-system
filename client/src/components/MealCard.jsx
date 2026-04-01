import { useState } from 'react';
import api from '../services/api';

const MealCard = ({ mealType, mealData, dayNumber = null }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalItem, setModalItem] = useState(null);
  const [kitchens, setKitchens] = useState([]);
  const [loadingKitchens, setLoadingKitchens] = useState(false);
  const [orderStatus, setOrderStatus] = useState('');
  
  // New state for Address
  const [address, setAddress] = useState({
    street: '',
    city: '',
    zipCode: '',
    phone: ''
  });

  const mealIcons = {
    breakfast: '🌅',
    lunch: '☀️',
    snacks: '🍎',
    dinner: '🌙'
  };

  if (!mealData) {
    return (
      <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-3">{mealIcons[mealType] || '🍽️'}</span>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 capitalize">
              {mealType}
            </h3>
            {dayNumber && (
              <span className="text-sm text-gray-500">Day {dayNumber}</span>
            )}
          </div>
        </div>
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">📭</div>
          <p className="text-gray-500">No meal data available</p>
        </div>
      </div>
    );
  }

  const {
    items,
    carbs_g,
    protein_g,
    fat_g,
    fiber_g,
    calories_kcal
  } = mealData;

  const parseItemsForSearch = (itemsString) => {
    return itemsString
      .split(/,|\band\b/i)
      .map(item => {
        let cleaned = item.replace(/^[0-9\/\s]+(cup[s]?|bowl[s]?|glass[es]?|pieces?|slices?|tbsp|tsp)\s*/i, '');
        cleaned = cleaned.replace(/^[0-9\s]+/, '');
        return cleaned.trim();
      })
      .filter(item => item.length > 2);
  };

  const parsedItems = parseItemsForSearch(items);

  const fetchNearbyKitchensAndProfile = async () => {
    setLoadingKitchens(true);
    setOrderStatus('');
    
    try {
      // Fetch Patient Profile to populate the city automatically
      try {
        const profileRes = await api.get('/api/profile/me');
        if (profileRes.data?.data?.location?.city) {
          setAddress(prev => ({ ...prev, city: profileRes.data.data.location.city }));
        }
      } catch (profileErr) {
        console.log("No profile found or error fetching profile city.");
      }

      // Fetch all kitchens instantly
      const res = await api.get(`/api/homekitchen/nearby`);
      setKitchens(res.data.data);
    } catch (error) {
      console.error("Error fetching kitchens", error);
      setOrderStatus("Failed to fetch kitchens.");
    } finally {
      setLoadingKitchens(false);
    }
  };

  const openKitchenModal = (item) => {
    setModalItem(item);
    setIsModalOpen(true);
    fetchNearbyKitchensAndProfile();
  };

  const placeOrder = async (kitchenId) => {
    // Basic validation
    if (!address.street.trim() || !address.city.trim() || !address.phone.trim()) {
      setOrderStatus('Please fill out your street, city, and phone details before ordering.');
      return;
    }

    try {
      setOrderStatus('Placing order...');
      const payload = {
        kitchenId,
        foodItem: {
          name: modalItem,
          description: items, // Pass the ENTIRE meal description string!
          quantity: 1,
          nutrition: {
            calories: calories_kcal,
            protein: protein_g,
            carbs: carbs_g,
            fats: fat_g
          },
          cookingNotes: ["Please follow recommended diet"]
        },
        deliveryAddress: {
          street: address.street,
          city: address.city,
          zipCode: address.zipCode || 'Not provided',
          phone: address.phone
        }
      };

      await api.post('/api/order', payload);
      setOrderStatus('Order placed successfully! The Kitchen has received it.');
      setTimeout(() => {
        setIsModalOpen(false);
        setOrderStatus('');
      }, 3000);
    } catch (error) {
      setOrderStatus(error.response?.data?.message || 'Failed to place order.');
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 relative">
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-3">{mealIcons[mealType] || '🍽️'}</span>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 capitalize">
              {mealType}
            </h3>
            {dayNumber && (
              <span className="text-sm text-gray-500">Day {dayNumber}</span>
            )}
          </div>
        </div>
        
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <span className="mr-2">🍽️</span>
            Food Items:
          </h4>
          <p className="text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg mb-4">
            {items}
          </p>

          <h4 className="text-sm font-semibold text-gray-700 mb-2 mt-4 flex items-center">
            <span className="mr-2">🛒</span>
            Order Individual Items:
          </h4>
          <div className="flex flex-col gap-2">
            {parsedItems.map((item, index) => (
              <div key={index} className="flex flex-col 2xl:flex-row items-start 2xl:items-center justify-between bg-white border border-gray-100 p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <span className="text-sm font-medium text-gray-800 mb-2 2xl:mb-0 capitalize flex-1 pr-2 truncate" title={item}>
                  {item}
                </span>
                <div className="flex flex-wrap gap-2 w-full 2xl:w-auto mt-2 2xl:mt-0">
                  <a
                    href={`https://www.swiggy.com/search?query=${encodeURIComponent(item)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-3 py-1.5 bg-[#FC8019] text-white text-xs font-medium rounded-md hover:bg-[#e07014] transition-colors text-center shadow-sm whitespace-nowrap"
                  >
                    Swiggy
                  </a>
                  <a
                    href={`https://www.zomato.com/search?keyword=${encodeURIComponent(item)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-3 py-1.5 bg-[#E23744] text-white text-xs font-medium rounded-md hover:bg-[#c9303c] transition-colors text-center shadow-sm whitespace-nowrap"
                  >
                    Zomato
                  </a>
                  <button
                    onClick={() => openKitchenModal(item)}
                    className="flex-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors text-center shadow-sm whitespace-nowrap"
                  >
                    Home Kitchen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
            <span className="mr-2">📊</span>
            Nutritional Information:
          </h4>
          
          <div className="bg-blue-50 rounded-lg p-3 mb-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-blue-700">Total Calories:</span>
              <span className="text-lg font-bold text-blue-900">{calories_kcal} kcal</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-xs text-green-600 font-medium mb-1">Protein</div>
              <div className="text-lg font-bold text-green-800">{protein_g}g</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-xs text-yellow-600 font-medium mb-1">Carbs</div>
              <div className="text-lg font-bold text-yellow-800">{carbs_g}g</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-xs text-red-600 font-medium mb-1">Fat</div>
              <div className="text-lg font-bold text-red-800">{fat_g}g</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <div className="text-xs text-purple-600 font-medium mb-1">Fiber</div>
              <div className="text-lg font-bold text-purple-800">{fiber_g}g</div>
            </div>
          </div>
        </div>
      </div>

      {/* Home Kitchen Modal - Updated to include Address Input */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-xl font-bold text-gray-900">Order from Health Kitchens</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-800">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <p className="text-md text-gray-800 font-medium mb-4">You are ordering: <strong>{modalItem}</strong></p>

            {/* Delivery Address Form */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">1. Enter Delivery Address</h4>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="Street Address (e.g., 123 Main St, Apt 4B)" 
                  value={address.street}
                  onChange={e => setAddress({...address, street: e.target.value})}
                  className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    placeholder="City" 
                    value={address.city}
                    onChange={e => setAddress({...address, city: e.target.value})}
                    className="w-full p-2.5 border border-gray-300 rounded-md text-sm flex-1 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <input 
                    type="text" 
                    placeholder="Zip/PIN (Optional)" 
                    value={address.zipCode}
                    onChange={e => setAddress({...address, zipCode: e.target.value})}
                    className="w-full p-2.5 border border-gray-300 rounded-md text-sm w-1/3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <input 
                  type="text" 
                  placeholder="Mobile/Phone Number" 
                  value={address.phone}
                  onChange={e => setAddress({...address, phone: e.target.value})}
                  className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">2. Choose a Kitchen</h4>
            {loadingKitchens ? (
              <div className="text-center py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-gray-500">Locating all healthy kitchens...</p>
              </div>
            ) : kitchens.length === 0 && !orderStatus ? (
              <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                <span className="text-3xl mb-2 block">🍳</span>
                No home kitchens are currently registered.
              </div>
            ) : (
              <div className="space-y-3">
                {kitchens.map((kitchen) => (
                  <div key={kitchen._id} className="border border-gray-200 p-4 rounded-lg flex justify-between items-center hover:bg-blue-50 transition-colors shadow-sm">
                    <div>
                      <h4 className="font-bold text-gray-800 text-md">{kitchen.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Verified Health Kitchen</p>
                    </div>
                    <button 
                      onClick={() => placeOrder(kitchen._id)}
                      className="bg-blue-600 text-white font-medium text-sm px-5 py-2 rounded-md hover:bg-blue-700 transition"
                    >
                      Place Order
                    </button>
                  </div>
                ))}
              </div>
            )}

            {orderStatus && (
              <div className={`mt-5 p-3 rounded-md text-sm font-medium text-center ${orderStatus.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {orderStatus}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MealCard;