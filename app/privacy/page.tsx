export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto px-4 py-8 mt-24">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>

      <div className="space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mb-3">1. Information Collection</h2>
          <p>We collect information that you provide directly to us, including:</p>
          <ul className="list-disc ml-6">
            <li>Personal information (name, email, shipping address)</li>
            <li>Payment information</li>
            <li>Shopping preferences</li>
            <li>Device and usage information</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">2. AI Data Processing</h2>
          <p>Our AI systems process your data to:</p>
          <ul className="list-disc ml-6">
            <li>Personalize your shopping experience</li>
            <li>Improve our services</li>
            <li>Provide customer support</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">3. Cookie Usage</h2>
          <p>We use cookies and similar technologies to:</p>
          <ul className="list-disc ml-6">
            <li>Remember your preferences</li>
            <li>Analyze site traffic</li>
            <li>Personalize content and ads</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">4. Affiliate Marketing Disclosure</h2>
          <p>We may share your data with affiliate partners to:</p>
          <ul className="list-disc ml-6">
            <li>Track referrals and purchases</li>
            <li>Process commission payments</li>
            <li>Improve product recommendations</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
