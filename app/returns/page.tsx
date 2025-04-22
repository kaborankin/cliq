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

        <section>
          <h2 className="text-2xl font-semibold mb-4">Your Right to Cancel</h2>
          <p>
            Under UK and EU law, you have the right to cancel your order within 14 days of receiving your goods for a full refund, no questions asked. To initiate a return, please contact us at <a href="mailto:support@primedep.com" className="text-primary underline">support@primedep.com</a> with your order number.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold mb-4">Return Conditions</h2>
          <ul className="list-disc ml-6">
            <li>Items must be returned in their original condition and packaging.</li>
            <li>Returns must be initiated within 14 days of delivery.</li>
            <li>Refunds are processed within 7 business days of receiving your return.</li>
            <li>Return shipping costs are the responsibility of the customer unless the item is faulty or incorrect.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold mb-4">Faulty or Incorrect Items</h2>
          <p>
            If you receive a faulty or incorrect item, please contact us immediately. We will arrange for a replacement or refund and cover any return shipping costs.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold mb-4">Data Protection</h2>
          <p>
            All personal data provided during the returns process will be handled in accordance with our <a href="/privacy" className="text-primary underline">Privacy Policy</a> and GDPR regulations.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
          <p>
            For any questions about returns, refunds, or your rights as a consumer, please contact us at <a href="mailto:support@primedep.com" className="text-primary underline">support@primedep.com</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
