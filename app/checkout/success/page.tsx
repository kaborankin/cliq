'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

// Define interfaces for type safety
interface OrderItem {
  name: string;
  price: string;
  quantity: number;
  product_id: string | number;
  variant_id?: string | number;
  image?: string;
}

interface OrderDetails {
  id: string;
  orderNumber?: string;
  shopifyOrderNumber?: string;
  printfulOrderId?: string;
  printfulStatus?: string;
  status: string;
  items: OrderItem[];
  customer: {
    email: string;
  };
  shippingAddress?: {
    name: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      postal_code: string;
      country: string;
    };
  };
  total: number;
}

interface ApiResponse {
  success: boolean;
  session_id: string;
  order: OrderDetails;
}

// Define analytics interfaces without extending Window directly
interface AnalyticsFunction {
  (command: string, action: string, params?: Record<string, unknown>): void;
}

interface DataLayerItem {
  event: string;
  [key: string]: unknown;
}

// Define a type that combines Window with our custom analytics properties
type WindowWithAnalytics = Window & {
  gtag?: AnalyticsFunction;
  dataLayer?: Array<DataLayerItem>;
};

export default function CheckoutSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id') || null;
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { clearCart } = useCart();
  const router = useRouter();
  const fetchAttempts = useRef(0);
  const maxAttempts = 3; // Limit retry attempts
  const cartCleared = useRef(false); // Track if cart has been cleared

  // Separate useEffect just for clearing the cart once
  useEffect(() => {
    // Only clear cart once to prevent infinite loop
    if (!cartCleared.current) {
      cartCleared.current = true;
      clearCart();
    }
  }, [clearCart]); // Empty dependency array - run once on mount

  // Separate useEffect for fetching order details
  useEffect(() => {
    // Fetch order details if session ID is present
    if (sessionId) {
      const fetchOrderDetails = async () => {
        try {
          fetchAttempts.current += 1;
          setLoading(true);
          
          console.log(`Fetching order details (attempt ${fetchAttempts.current}/${maxAttempts})`);
          const response = await fetch(`/api/checkout/session?session_id=${sessionId}`);
          
          if (!response.ok) {
            if (response.status === 404) {
              // If not found, delay before retrying in case order is still being processed
              if (fetchAttempts.current < maxAttempts) {
                const retryDelay = 2000 * fetchAttempts.current; // Exponential backoff
                console.log(`Order not found, retrying in ${retryDelay}ms`);
                setTimeout(fetchOrderDetails, retryDelay);
                return;
              }
            }
            
            throw new Error(`Error ${response.status}: ${response.statusText}`);
          }
          
          const data = await response.json() as ApiResponse;
          setOrderDetails(data.order);
          
          // Track purchase conversion using type assertion
          const win = window as WindowWithAnalytics;
          if (win.gtag && data.order) {
            win.gtag('event', 'purchase', {
              transaction_id: data.order.id,
              value: data.order.total,
              currency: 'GBP',
              items: data.order.items.map((item: OrderItem) => ({
                id: item.product_id,
                name: item.name,
                quantity: item.quantity,
                price: item.price
              }))
            });
          }
          
          setLoading(false);
        } catch (err) {
          console.error('Error fetching order details:', err);
          
          // Only set error after we've exceeded max retry attempts
          if (fetchAttempts.current >= maxAttempts) {
            setError('Unable to retrieve your order details. Your order has been processed, but we cannot display the details right now.');
            setLoading(false);
          } else {
            // Retry with exponential backoff
            const retryDelay = 2000 * fetchAttempts.current;
            setTimeout(fetchOrderDetails, retryDelay);
          }
        }
      };

      fetchOrderDetails();
    } else {
      setLoading(false);
      setError('Missing session information. Please contact customer service for assistance.');
    }
  }, [sessionId]); // Only sessionId as dependency, not clearCart

  // Redirect to home if navigating directly to success page without sessionId
  useEffect(() => {
    // Only redirect once loading is done and there's no sessionId
    if (!sessionId && !loading) {
      router.push('/');
    }
  }, [sessionId, loading, router]);

  // Show a fallback success message even if we can't load the order details
  if (!loading && error && !orderDetails) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center bg-green-100 rounded-full p-4 mb-6">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You For Your Order!</h1>
            <p className="text-xl text-gray-600">Your order has been received and is being processed.</p>
            <p className="mt-4 text-gray-500">{error}</p>
          </div>
          
          <div className="flex gap-4 justify-center mt-8">
            <Button asChild variant="outline" className="px-8">
              <Link href="/">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="flex justify-center mb-8">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
        </div>
        <h1 className="text-2xl font-bold mb-4">Processing your order...</h1>
        <p className="text-gray-600">Please wait while we confirm your payment.</p>
      </div>
    );
  }

  if (!orderDetails) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Order Completed</h1>
        <p className="text-gray-600 mb-8">Thank you for your purchase. Your order has been received.</p>
        <Link href="/" className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary-dark transition-colors">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const orderNumber = orderDetails.shopifyOrderNumber || orderDetails.orderNumber || orderDetails.id;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center bg-green-100 rounded-full p-4 mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You For Your Order!</h1>
          <p className="text-xl text-gray-600">Your order has been received and is being processed.</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="border-b pb-4 mb-4">
            <h2 className="text-xl font-bold text-gray-800">Order Information</h2>
            <p className="text-gray-600 mt-1">
              Order Number: <span className="font-semibold">{orderNumber}</span>
            </p>
            <p className="text-gray-600">
              Date: <span className="font-semibold">{new Date().toLocaleDateString('en-GB', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}</span>
            </p>
            <p className="text-gray-600">
              Status: <span className="font-semibold capitalize">{orderDetails.status || 'processing'}</span>
            </p>
            {orderDetails.shopifyOrderNumber && (
              <p className="text-gray-600">
                Shopify Order: <span className="font-semibold">{orderDetails.shopifyOrderNumber}</span>
              </p>
            )}
            {orderDetails.printfulOrderId && (
              <p className="text-gray-600">
                Fulfillment Status: <span className="font-semibold capitalize">{orderDetails.printfulStatus || 'pending'}</span>
              </p>
            )}
            <p className="text-gray-600">
              Email: <span className="font-semibold">{orderDetails.customer?.email}</span>
            </p>
          </div>

          {orderDetails.shippingAddress && (
            <div className="border-b pb-4 mb-4">
              <h3 className="font-semibold text-gray-800 mb-2">Shipping Address</h3>
              <p className="text-gray-600">{orderDetails.shippingAddress.name}</p>
              <p className="text-gray-600">{orderDetails.shippingAddress.address.line1}</p>
              {orderDetails.shippingAddress.address.line2 && <p className="text-gray-600">{orderDetails.shippingAddress.address.line2}</p>}
              <p className="text-gray-600">{orderDetails.shippingAddress.address.city}, {orderDetails.shippingAddress.address.postal_code}</p>
              <p className="text-gray-600">{orderDetails.shippingAddress.address.country}</p>
            </div>
          )}

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Order Summary</h3>
            <div className="space-y-3">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex items-center py-2">
                  {item.image && (
                    <div className="w-16 h-16 flex-shrink-0 mr-4 bg-gray-100 rounded overflow-hidden">
                      <Image src={item.image} alt={item.name} width={64} height={64} className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{item.name}</h4>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">£{Number(item.price).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between">
                <span className="font-semibold">Total</span>
                <span className="font-semibold">£{orderDetails.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-8 text-center">
          <p className="mb-4">A confirmation email has been sent to <strong>{orderDetails.customer?.email}</strong></p>
          <p>You can track your order status in our shipping portal.</p>
        </div>

        <div className="flex gap-4 justify-center">
          <Button asChild variant="outline" className="px-8">
            <Link href="/">Continue Shopping</Link>
          </Button>
          <Button asChild className="px-8">
            <Link href="/account/orders">View My Orders</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
