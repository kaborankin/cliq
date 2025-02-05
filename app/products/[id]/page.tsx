import { notFound } from 'next/navigation';
import ProductPage from '../../../components/product/ProductPage';
import { getAllProducts } from "@/actions/getAllProducts";
import { Metadata } from 'next';

export interface PageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function Page({ params }: PageProps) {
  try {
    const { id } = await params;
    if (!id) return notFound();

    const allProducts = await getAllProducts();

    const product = allProducts.find(
      p =>
        String(p.id) === id ||
        String(p.external_id) === id
    );

    if (!product) {
      console.error(`Product with id ${id} not found in any provider`);
      return notFound();
    }
    console.log('Fetched product:', product);

    return (
      <div>
        <ProductPage product={product} />
      </div>
    );
  } catch (error) {
    console.error('[ProductPage]', error);
    return (
      <div className="error-container p-4 text-center">
        <h2 className="text-xl font-semibold text-red-600">Error loading product</h2>
        <p className="text-gray-600">Please try again later</p>
      </div>
    );
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Product ${id}`,
    description: 'Product details page',
  };
}