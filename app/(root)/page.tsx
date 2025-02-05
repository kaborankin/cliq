import HeroSection from '@/components/HeroSection';
import AnnouncementBar from '@/components/AnnouncementBar';
import FeaturedProductsGrid from "@/components/FeaturedProductsGrid";
import TrendingProductsGrid from "@/components/FeaturedProductsGrid";
import NewsletterPopup from '@/components/NewsletterPopup';
import AffiliateLinks from "@/components/AffiliateLinks";
import { getFeaturedProducts } from "@/actions/getFeaturedProducts";
import { getTrendingProducts } from "@/actions/getTrendingProducts";
import Image from 'next/image'; // Import Image component
import CategorySection from '@/components/CategorySection';
import { getCategories } from '@/actions/getCategories';


export const dynamic = 'force-dynamic'; // Ensure the route is marked as dynamic

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();
  const trendingProducts = await getTrendingProducts();
  const categories = await getCategories();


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

        {/* USP Section */}
        <section className="bg-black text-white py-12">
          <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Free Shipping', desc: 'On orders over £50' },
              { title: 'Secure Payment', desc: '100% secure checkout' },
              { title: 'Easy Returns', desc: '30-day return policy' },
            ].map((usp, i) => (
              <div key={i} className="text-center">
                <h3 className="text-xl font-bold mb-2">{usp.title}</h3>
                <p className="text-gray-300">{usp.desc}</p>
              </div>
            ))}
          </div>
        </section>
          {/* Top Picks */}
          <CategorySection categories={categories.slice(0, 4)} />
         
        <section className="white_container relative">
        <Image
          src="/img2.png"
          fill
          style={{ objectFit: "cover" }}
          quality={100}
          priority
          alt="Additional content image"
        />
      </section>
      {/* trending Products */}
      <section className="section_container py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8 text-center">Trending Collection</h2>
            <TrendingProductsGrid products={trendingProducts}  /> 
          </div>
        </section>

        {/* Add Trustpilot widget section on homepage */}
        {/* Remove the following review section:
        // <div className="container mx-auto px-4 my-8">
        //   <ReviewSection />
        // </div>
        */}

        {/* Top Picks */}

        {/* Newsletter Popup */}
        <NewsletterPopup />
        <AffiliateLinks />
         {/* Add newsletter signup and contact section: */}
         <section className="container mx-auto px-4 my-8 py-8 bg-gray-50 rounded-lg shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-3xl font-bold mb-4">Subscribe to our Newsletter</h2>
              <p className="mb-4">Stay up-to-date with our latest news and offers.</p>
              <form className="flex flex-col space-y-4">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="p-3 border rounded"
                />
                <button type="submit" className="bg-primary text-white p-3 rounded">
                  Subscribe
                </button>
              </form>
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-4">Get in Touch</h2>
              <p className="mb-4">Have questions or feedback? Contact us!</p>
              <a href="/about" className="bg-primary text-white p-3 rounded inline-block">
                Contact Us
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}