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

        <section>
          <h2 className="text-2xl font-semibold mb-3">5. GDPR & Data Protection Rights</h2>
          <p>
            We comply with the General Data Protection Regulation (GDPR) and other applicable data protection laws. You have the right to:
          </p>
          <ul className="list-disc ml-6 mt-2">
            <li>Access, correct, or delete your personal data at any time</li>
            <li>Request a copy of the data we hold about you</li>
            <li>Withdraw your consent to data processing at any time</li>
            <li>Object to or restrict certain types of processing</li>
            <li>Request data portability</li>
          </ul>
          <p className="mt-2">
            To exercise your rights, please contact us at <a href="mailto:support@primedep.com" className="text-primary underline">support@primedep.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">6. Data Security</h2>
          <p>
            We use industry-standard security measures to protect your data, including SSL encryption and secure payment processing via trusted third-party providers (e.g., Stripe, Shopify). We do not store your payment details on our servers.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">7. Data Sharing & Third Parties</h2>
          <p>
            We do not sell your personal data. We only share your data with trusted partners for order fulfillment, payment processing, analytics, and marketing (with your consent). All partners are required to comply with GDPR and relevant privacy laws.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">8. Data Retention</h2>
          <p>
            We retain your data only as long as necessary for the purposes described in this policy or as required by law. You may request deletion of your data at any time.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">9. Children&apos;s Privacy</h2>
          <p>
            Our services are not directed to children under 16. We do not knowingly collect personal data from children. If you believe a child has provided us with personal information, please contact us for removal.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">10. Your Rights & Contact</h2>
          <p>
            For any questions about your privacy, to exercise your rights, or to make a complaint, contact us at <a href="mailto:support@primedep.com" className="text-primary underline">support@primedep.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3">11. Updates to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. Updates will be posted on this page and are effective immediately upon posting.
          </p>
        </section>
      </div>
    </div>
  );
}
