export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="animate-pulse">
        {/* Breadcrumb placeholder */}
        <div className="h-4 bg-gray-200 rounded w-48 mb-8"></div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product image placeholder */}
          <div className="h-96 bg-gray-200 rounded-lg"></div>
          
          {/* Product details placeholder */}
          <div>
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-8"></div>
            
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
            
            <div className="mt-8 h-12 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
