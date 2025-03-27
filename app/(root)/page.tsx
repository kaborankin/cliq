import HeroSection from '@/components/HeroSection';
import AnnouncementBar from '@/components/AnnouncementBar';
import FeaturedProductsGrid from "@/components/FeaturedProductsGrid";
import TrendingProductsGrid from "@/components/TrendingProductsGrid";
import NewsletterPopup from '@/components/NewsletterPopup';
import { getFeaturedProducts } from "@/actions/getFeaturedProducts";
import { getTrendingProducts } from "@/actions/getTrendingProducts";
import FallbackImage from '@/components/FallbackImage';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();
  const trendingProducts = await getTrendingProducts();

  // Define the sale product with a more reliable image URL
  const saleProduct = {
    name: "Doorway Pull Up Bar",
    imageUrl: "/images/pullup-bar.jpg", // Changed to a local image path
    fallbackImage: "https://placehold.co/500x500/e2e8f0/1e293b?text=Pull+Up+Bar", // Fallback placeholder
    description:
      "Transform your doorway into a personal fitness station with our versatile pull-up bar! Strengthen and tone your muscles from the comfort of your home. Easy to install and built to last.",
    price: "49.29",
    salePrice: "39.43",
    discountPercent: "20",
    link: "/products/indoor-door-frame-pull-up-bar",
  };

  return (
    <>
      <AnnouncementBar />
      <main>
        <HeroSection />
        
        {/* Featured Products */}
        <section className="section_container py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-center">Featured Collection</h2>
            <FeaturedProductsGrid products={featuredProducts} /> 
          </div>
        </section>

        {/* Enhanced USP Section */}
        <section className="bg-primary text-white py-16">
          <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { title: 'Free Shipping', desc: 'On orders over £50', icon: 'truck' },
              { title: 'Secure Payment', desc: '100% secure checkout', icon: 'lock' },
              { title: 'Easy Returns', desc: '30-day return policy', icon: 'rotate-left' },
            ].map((usp, i) => (
              <div key={i} className="p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                {/* Icon Placeholder - Replace with actual icon components */}
                <div className="text-4xl mb-4 text-white opacity-75">
                  {usp.icon === 'truck' && '🚚'}
                  {usp.icon === 'lock' && '🔒'}
                  {usp.icon === 'rotate-left' && '🔄'}
                </div>
                <h3 className="text-xl font-bold mb-2">{usp.title}</h3>
                <p className="text-gray-100">{usp.desc}</p>
              </div>
            ))}
          </div>
        </section>
          
        {/* trending Products */}
        <section className="section_container py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-center">Trending Collection</h2>
            <TrendingProductsGrid products={trendingProducts} /> 
          </div>
        </section>

        {/* Sale Offer Section - Updated with banner */}
        <section className="bg-gray-50 py-16 relative">
          {/* Red banner across the top */}
          <div className="absolute top-0 left-0 w-full bg-red-600 text-white py-3 text-center">
            <div className="container mx-auto flex items-center justify-center">
              <div className="transform -rotate-12 bg-yellow-400 text-red-600 font-bold py-1 px-4 rounded-full ml-4 absolute">
                {saleProduct.discountPercent}% OFF
              </div>
              <h2 className="text-2xl font-bold">FLASH SALE TODAY!</h2>
              <div className="ml-2 bg-white text-red-600 text-sm font-bold py-1 px-3 rounded-full animate-pulse">
                Limited Time Only
              </div>
            </div>
          </div>

          <div className="container mx-auto px-4 pt-16">
            {/* Sale content card */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-red-100">
              <div className="md:flex">
                {/* Image Section with error handling */}
                <div className="md:w-1/2 p-6">
                  <div className="relative">
                    <FallbackImage
                      src={saleProduct.imageUrl}
                      fallbackSrc={saleProduct.fallbackImage}
                      alt={saleProduct.name}
                      width={500}
                      height={500}
                      className="rounded-lg shadow-md object-cover mx-auto"
                    />
                    <div className="absolute top-4 right-4 bg-red-600 text-white text-xl font-bold p-3 rounded-full shadow-lg transform rotate-12">
                      SAVE<br />£{(parseFloat(saleProduct.price) - parseFloat(saleProduct.salePrice)).toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Text Section */}
                <div className="md:w-1/2 p-6 flex flex-col justify-center">
                  <h2 className="text-3xl font-bold mb-4">{saleProduct.name}</h2>
                  <p className="text-gray-700 mb-6">{saleProduct.description}</p>
                  <div className="flex items-center mb-4">
                    <span className="text-gray-500 line-through mr-3">£{saleProduct.price}</span>
                    <span className="text-red-600 text-3xl font-bold">£{saleProduct.salePrice}</span>
                  </div>
                  <a
                    href={saleProduct.link}
                    className="bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-md transition-colors duration-300 inline-block text-center font-bold"
                  >
                    Shop Now - Limited Stock!
                  </a>
                  <p className="text-sm text-gray-500 mt-2">* Free shipping on this product</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter and Contact section */}
        <section className="container mx-auto px-4 my-16">
          <div className="bg-gray-100 rounded-lg shadow-xl overflow-hidden">
            <div className="md:flex">
              <div className="md:w-1/2 p-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Stay Connected
                </h2>
                <p className="text-gray-700 mb-6">
                  Subscribe to our newsletter for exclusive deals and the
                  latest updates.
                </p>
                <form className="flex flex-col sm:flex-row">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="p-3 rounded-l-md focus:outline-none text-gray-700 flex-grow"
                  />
                  <button
                    type="submit"
                    className="bg-primary text-white p-3 rounded-r-md hover:bg-primary-dark focus:outline-none"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
              <div className="md:w-1/2 p-8 bg-primary text-white">
                <h2 className="text-3xl font-bold mb-4">Contact Us</h2>
                <p className="mb-6">
                  We&apos;re here to help! Reach out with any questions or
                  feedback.
                </p>
                <a
                  href="/about"
                  className="inline-block bg-white text-primary font-semibold py-3 px-6 rounded-md hover:bg-gray-100 transition-colors duration-300"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </section>
        
        <NewsletterPopup />
      </main>
    </>
  );
}