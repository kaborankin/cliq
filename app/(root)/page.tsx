import HeroSection from '@/components/HeroSection';
import AnnouncementBar from '@/components/AnnouncementBar';
import FeaturedProductsGrid from "@/components/FeaturedProductsGrid";
import TrendingProductsGrid from "@/components/TrendingProductsGrid";
import NewsletterPopup from '@/components/NewsletterPopup';
import { getFeaturedProducts } from "@/actions/getFeaturedProducts";
import { getTrendingProducts } from "@/actions/getTrendingProducts";


export const dynamic = 'force-dynamic'; // Ensure the route is marked as dynamic

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();
  const trendingProducts = await getTrendingProducts();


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
                <div className="text-4xl mb-4 text-white opacity-75"> {/* Changed color to white */}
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
            <TrendingProductsGrid products={trendingProducts}  /> 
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