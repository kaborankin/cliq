export default function ReturnsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-center">Returns & Exchanges</h1>
      
      <div className="space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">Return Policy</h2>
          <p className="text-gray-600 mb-4">
            We accept returns within 30 days of purchase for all unworn items in their original packaging.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">How to Return</h2>
          <ol className="list-decimal pl-6 space-y-2 text-gray-600">
            <li>Send an email to us at support@primedep.com</li>
            <li>Attach the item(s) you wish to return</li>
            <li>Leave a short description of the issues concerning the returned product</li>
            <li>Print your return label</li>
            <li>Pack your items securely</li>
            <li>Drop off at your nearest post office</li>
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Refund Process</h2>
          <p className="text-gray-600 mb-4">
            Refunds will be processed within 5-7 business days of receiving your return.
            The refund will be issued to your original payment method.
          </p>
        </section>
      </div>
    </div>
  );
}
