import CustomDescription from "@/models/customDescription";
import { fetchPrintfulProducts } from "@/actions/getProducts";
import dbConnect from "@/lib/dbConnect";
import { getCategories } from "./getCategories";
import { Product } from "@/types/Product"; // Added import for Product


export const getAllProducts = async () => {
    await dbConnect();
    const printfulProducts = await fetchPrintfulProducts();

    const customDescriptions = await CustomDescription.find();
    const descriptionsMap = new Map(
        customDescriptions.map((desc) => [desc.product_id, desc.custom_description])
    );

    return printfulProducts.map((product) => ({
        ...product,
        customDescription: descriptionsMap.get(String(product.id)) || "",
    }));
};


export const getProductsByCategory = async (categorySlug?: string) => {
    const products = await getAllProducts();
    if(!categorySlug){
         return products;
    }
    const categories = await getCategories();
    const category = categories.find(cat => cat.slug === categorySlug);
    if (!category) {
       console.error(`Category with slug ${categorySlug} not found.`);
       return [];
    }
    return products.filter((product) => (product as any).printful_category_id === category.id);
};


export const updateCustomDescription = async (
    product_id: string,
    description: string
) => {
    await dbConnect();
    return await CustomDescription.findOneAndUpdate(
        { product_id },
        { custom_description: description },
        { upsert: true, new: true }
    );
};

export const getCustomDescription = async (product_id: string) => {
    await dbConnect();
    return await CustomDescription.findOne({ product_id });
};

export const getProductById = async (id: string): Promise<Product | null> => {
    const products = await getAllProducts();
    return products.find((p) => String(p.id) === id) || null;
};