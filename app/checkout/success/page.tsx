'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FaCheckCircle, FaExclamationTriangle, FaSpinner } from 'react-icons/fa';
import { useCart } from '@/context/CartContext'; // Import the cart context

// Define proper types
interface OrderItem {
  name: string;
  quantity: number;
  price?: string | number;
  variant_id?: string | number;
  size?: string;
}

interface OrderDetails {
  id: string;
  orderNumber: string;
  email: string;
  total: number;
  items: OrderItem[];
  createdAt: string;
  status: string;
}

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const { clearCart } = useCart(); // Get the clearCart function
  const [cartCleared, setCartCleared] = useState(false); // Track if cart was cleared
  const [showRecoveryUI, setShowRecoveryUI] = useState(false);

  // Helper function for safe number formatting
  const formatPrice = (price: string | number | undefined): string => {
    if (price === undefined || price === null) return '0.00';
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    return isNaN(numericPrice) ? '0.00' : numericPrice.toFixed(2);
  };

  useEffect(() => {
    // Only clear cart once when the page loads with a valid session ID
    if (sessionId && !cartCleared) {
      console.log('Clearing cart after successful checkout');
      clearCart();
      setCartCleared(true);
      
      // You could also store the sessionId in localStorage to prevent
      // clearing again if user refreshes the page
      if (typeof window !== 'undefined') {
        localStorage.setItem('last_completed_checkout', sessionId);
      }
    }
  }, [sessionId, clearCart, cartCleared]);

  useEffect(() => {
    // Only fetch if we have a session ID
    if (!sessionId) {
      setError('No session ID provided');
      setLoading(false);
      return;
    }

    const fetchOrderDetails = async (attempt = 1, maxAttempts = 3) => {
      try {
        console.log(`Fetching order details (attempt ${attempt}/${maxAttempts})`);
        const response = await fetch(`/api/orders/details?session_id=${sessionId}`);
        
        // More detailed logging for debugging
        console.log(`Response status: ${response.status}`);
        
        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
        
        let data;
        try {
          data = await response.json();
          console.log('Order details received:', data);
        } catch (jsonError) {
          console.error('Failed to parse JSON response:', jsonError);
          throw new Error('Invalid response from server');
        }
        
        // Make sure we have valid data
        if (!data || !data.order) {
          console.error('Missing order data in response:', data);
          throw new Error('Invalid order data received');
        }
        
        // Try to extract email with multiple fallbacks
        let customerEmail = data.order.email;
        if (!customerEmail && sessionId) {
          // If we don't have email in order but have session ID, try a direct Stripe lookup
          try {
            // This is optional and would require client-side Stripe integration
            // For simplicity, we'll just use a fallback like "Not available"
            customerEmail = "Processing - Check your inbox";
          } catch (err) {
            console.error('Failed to get email from Stripe:', err);
          }
        }
        
        // Process and set order details safely
        const orderData = {
          id: data.order.id || data.order._id || 'N/A',
          orderNumber: data.order.orderNumber || data.order.shopifyOrderNumber || 'N/A',
          email: data.order.email && data.order.email !== 'guest@example.com' 
                ? data.order.email 
                : data.order.customer_details?.email || 
                  data.order.customer?.email || 
                  'Processing',
          // Calculate the total properly from items if available
          total: calculateOrderTotal(data.order.items) || 
                 (typeof data.order.total === 'number' ? data.order.total : 
                  typeof data.order.total === 'string' ? parseFloat(data.order.total) : 0),
          items: Array.isArray(data.order.items) ? data.order.items.map((item: OrderItem) => ({
            name: item.name || 'Product',
            quantity: Number(item.quantity) || 1,
            price: formatPrice(item.price),
            variant_id: item.variant_id || 'N/A',
            size: item.size || 'Standard'
          })) : [],
          createdAt: data.order.createdAt || new Date().toISOString(),
          status: data.order.status || 'processing'
        };
        
        setOrderDetails(orderData);
        setLoading(false);
      } catch (err) {
        console.error('Error caught:', err);
        
        // Retry logic for transient errors
        if (attempt < maxAttempts) {
          // Exponential backoff: 2s, 4s, 8s...
          const delay = Math.pow(2, attempt) * 1000;
          setTimeout(() => fetchOrderDetails(attempt + 1, maxAttempts), delay);
        } else {
          // After all retries fail, set recovery UI flag
          setShowRecoveryUI(true);
            setError('Your payment has been received and confirmed. Your order and tracking information will be forwarded to your email. Thanks for shopping with us :).');
          setLoading(false);
        }
      }
    };

    fetchOrderDetails();
  }, [sessionId]);

  // Add a helper function to calculate the total from items
  const calculateOrderTotal = (items: OrderItem[] | undefined): number => {
    if (!items || !Array.isArray(items) || items.length === 0) return 0;
    
    return items.reduce((sum, item) => {
      const price = typeof item.price === 'string' ? parseFloat(item.price) : 
                   (typeof item.price === 'number' ? item.price : 0);
      const quantity = Number(item.quantity) || 1;
      return sum + (price * quantity);
    }, 0);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <FaSpinner className="animate-spin text-6xl mx-auto mb-6 text-primary" />
        <h1 className="text-2xl font-bold mb-4">Processing your order...</h1>
        <p className="text-gray-600 max-w-md mx-auto">
          Please wait while we confirm your payment and process your order.
        </p>
      </div>
    );
  }

  // Enhanced error state with recovery options
  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <FaCheckCircle className="text-6xl mx-auto mb-6 text-green-500" />
          <h1 className="text-3xl font-bold mb-2">Thank You For Your Order!</h1>
          <p className="text-xl text-gray-600 mb-4">
            Your order has been received and is being processed.
          </p>
        </div>

        <div className="bg-white border-4 border-indigo-900 rounded-lg p-8 mb-10 shadow-lg">
          <div className="text-center mb-6">
            <FaExclamationTriangle className="text-4xl mx-auto mb-4 text-yellow-500" />
            <h2 className="text-xl font-bold text-yellow-700">Order Information Unavailable</h2>
          </div>
          
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <p className="text-yellow-700">{error}</p>
          </div>
          
          <p className="text-gray-600 mb-6 text-center">
            Please check your email for the order confirmation with complete details.
          </p>

          {showRecoveryUI && (
            <div className="mt-8 text-center space-y-4">
              <p className="font-medium">Order reference: <span className="text-primary">{sessionId?.substring(0, 12)}...</span></p>
              <p>Save this reference if you need to contact support about your order.</p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4 mt-6">
                <Link 
                  href="/collections" 
                  className="btn-pixel bg-primary text-primary-foreground hover:bg-primary-dark"
                >
                  Continue Shopping
                </Link>
                <Link 
                  href="/" 
                  className="btn-pixel bg-secondary text-secondary-foreground hover:bg-secondary-dark"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 mb-4">
            A confirmation email has been sent to your email address.
          </p>
          <p className="text-gray-600">
            If you have any questions about your order, please contact our 
            <a href="mailto:support@primedep.com" className="text-primary hover:underline"> customer support</a> 
            with your order reference.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-12">
        <FaCheckCircle className="text-6xl mx-auto mb-6 text-green-500" />
        <h1 className="text-3xl font-bold mb-2">Thank You for Your Order!</h1>
        <p className="text-xl text-gray-600">
          Order #{orderDetails?.orderNumber || 'Processing'}
        </p>
      </div>

      <div className="bg-white border-4 border-indigo-900 rounded-lg p-8 mb-10 shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center">Order Summary</h2>
        
        <div className="mb-8">
          <p className="text-gray-700 mb-1">
            <span className="font-semibold">Order Date:</span> {
              new Date(orderDetails?.createdAt || Date.now()).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })
            }
          </p>
          <p className="text-gray-700 mb-1">
            <span className="font-semibold">Email:</span> {
              orderDetails?.email && 
              orderDetails.email !== 'N/A' && 
              orderDetails.email !== 'guest@example.com' && 
              orderDetails.email !== 'Processing'
                ? orderDetails.email 
                : <span className="italic">Processing - Check your inbox for confirmation</span>
            }
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Status:</span> {orderDetails?.status || 'Processing'}
          </p>
        </div>

        <div className="border-t border-b border-gray-200 py-4 mb-6">
          <h3 className="font-semibold text-lg mb-3">Order Items</h3>
          {orderDetails?.items && orderDetails.items.length > 0 ? (
            <div className="space-y-3">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    {item.size && <p className="text-sm text-gray-600">Size: {item.size}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">£{item.price}</p>
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No items found</p>
          )}
        </div>

        <div className="flex justify-between items-center text-xl font-bold mb-8">
          <span>Total</span>
          <span>£{orderDetails?.total ? formatPrice(orderDetails.total) : '0.00'}</span>
        </div>

        <div className="text-center">
          <Link 
            href="/collections" 
            className="btn-pixel bg-primary text-primary-foreground hover:bg-primary-dark"
          >
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <p className="text-gray-600 mb-4">
          A confirmation email has been sent to {
            orderDetails?.email && 
            orderDetails.email !== 'N/A' && 
            orderDetails.email !== 'guest@example.com' && 
            orderDetails.email !== 'Processing'
              ? orderDetails.email
              : 'your email address'
          }.
        </p>
        <p className="text-gray-600">
          If you have any questions about your order, please contact our 
          <a href="mailto:support@primedep.com" className="text-primary hover:underline"> customer support</a>.
        </p>
      </div>
    </div>
  );
}
