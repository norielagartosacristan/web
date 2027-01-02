

export default function TermsOfUsePage() {
  return (
    <main className="min-h-screen bg-[#F5F8FC] text-[#102A4C]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <a href="/" className="text-2xl font-extrabold tracking-wide">
            MOVO
          </a>

          <a
            href="/"
            className="text-sm font-semibold text-[#102A4C] hover:text-[#FF9F43]"
          >
            Back to Home
          </a>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-10">
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[#2878E5]">
            MOVO Legal
          </p>

          <h1 className="mb-3 text-3xl font-extrabold sm:text-4xl">
            Terms of Use
          </h1>

          <p className="mb-8 text-sm text-slate-500">
            Effective Date: January 1, 2027
          </p>

          <div className="space-y-7 text-sm leading-7 text-slate-700 sm:text-base">
            <section>
              <p>
                Welcome to MOVO! These Terms of Use govern your access to and
                use of the MOVO website, mobile applications, and related
                services (collectively, the "Platform").
              </p>
              <p className="mt-3">
                By creating an account or using MOVO, you acknowledge that you
                have read and agree to these Terms. If you do not agree, please
                do not use the Platform.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                1. About MOVO
              </h2>
              <p>
                MOVO is a local online marketplace that connects customers
                with participating local stores and facilitates product
                ordering and delivery. MOVO provides the technology platform
                through which customers can browse stores, view products,
                place orders, and arrange deliveries.
              </p>
              <p className="mt-3">
                Participating stores are responsible for their product
                listings, pricing, availability, quality, preparation, and
                compliance with applicable laws.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                2. Customer Accounts
              </h2>
              <p>When creating an account, you agree to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-6">
                <li>Provide accurate and current information.</li>
                <li>Keep your login credentials confidential.</li>
                <li>Use your account only for lawful purposes.</li>
                <li>Notify MOVO if you suspect unauthorized account access.</li>
              </ul>
              <p className="mt-3">
                You are responsible for activities conducted through your
                account, subject to applicable law.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                3. Orders and Product Information
              </h2>
              <p>
                Customers must review their selected products, quantities,
                delivery address, and order total before submitting an order.
                Orders are subject to store confirmation, product availability,
                delivery coverage, and operational capacity.
              </p>
              <p className="mt-3">
                Product information is provided by participating stores.
                Customers should contact MOVO support regarding products that
                are incorrect, incomplete, damaged, or materially different
                from their descriptions.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                4. Prices and Payments
              </h2>
              <p>
                The prices displayed on MOVO are the customer-facing prices
                applicable at the time of ordering. Any applicable delivery
                fee or additional charge will be shown in the order summary
                before confirmation.
              </p>
              <p className="mt-3">
                MOVO's initial payment method is Cash on Delivery (COD).
                Customers must pay the confirmed order total upon delivery.
                Additional payment methods may be introduced and will be
                displayed on the Platform when available.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                5. Delivery
              </h2>
              <p>
                Delivery is available only in areas served by participating
                stores and MOVO's delivery operations. Customers must provide
                a complete delivery address, accurate contact details, and
                reasonable delivery instructions.
              </p>
              <p className="mt-3">
                Delivery estimates are for guidance and may be affected by
                weather, traffic, store preparation, rider availability, or
                other circumstances beyond reasonable control.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                6. Cancellations, Returns, and Refunds
              </h2>
              <p>
                Cancellation requests depend on the order's current status
                and applicable MOVO procedures. Orders that have already been
                prepared or dispatched may no longer be cancellable, subject
                to applicable law.
              </p>
              <p className="mt-3">
                Customers should promptly report incorrect, incomplete,
                damaged, defective, or materially misrepresented orders through
                MOVO's available support channels.
              </p>
              <p className="mt-3">
                Nothing in these Terms removes or limits consumer rights and
                remedies available under Philippine law.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                7. Prohibited Activities
              </h2>
              <p>You agree not to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-6">
                <li>Submit false or fraudulent information or orders.</li>
                <li>Use another person's account without authorization.</li>
                <li>Harass or threaten stores, riders, or MOVO personnel.</li>
                <li>Interfere with the security or operation of MOVO.</li>
                <li>Attempt unauthorized access to MOVO systems.</li>
                <li>Use the Platform for unlawful activities.</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                8. Account Suspension and Deletion
              </h2>
              <p>
                MOVO may investigate, restrict, suspend, or terminate accounts
                when reasonably necessary due to fraud, abuse, security risks,
                unlawful activity, or material violations of these Terms.
              </p>
              <p className="mt-3">
                Customers may request account deletion through the deletion
                process provided by MOVO. Certain records may be retained
                where required or permitted by law, including records related
                to transactions, accounting, and legal obligations.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                9. Participating Stores
              </h2>
              <p>
                Participating stores are independent businesses responsible
                for their products, prices, inventory, preparation, and
                applicable business obligations. MOVO facilitates transactions
                through its Platform and may assist in resolving order
                concerns.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                10. Platform Availability
              </h2>
              <p>
                MOVO may update, modify, or temporarily suspend Platform
                features for maintenance, security, operational, or business
                reasons. MOVO will make reasonable efforts to maintain service
                availability but does not guarantee uninterrupted operation.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                11. Intellectual Property
              </h2>
              <p>
                The MOVO name, logo, branding, software, designs, and Platform
                materials are owned by or licensed to MOVO and are protected
                by applicable intellectual property laws. Unauthorized
                reproduction or commercial use is prohibited except where
                permitted by law.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                12. Limitation of Liability
              </h2>
              <p>
                To the extent permitted by law, MOVO is not responsible for
                interruptions or losses caused by circumstances beyond its
                reasonable control. Nothing in these Terms excludes or limits
                liability that cannot legally be excluded or limited under
                Philippine law.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                13. Privacy
              </h2>
              <p>
                MOVO processes personal information in accordance with its
                Privacy Policy and applicable Philippine data privacy laws,
                including the Data Privacy Act of 2012.
              </p>
              <p className="mt-3">
                Please read our{" "}
                <a
                  href="/privacy"
                  className="font-semibold text-[#2878E5] underline"
                >
                  Privacy Policy
                </a>{" "}
                to understand how your personal information is collected,
                used, stored, and protected.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                14. Changes to These Terms
              </h2>
              <p>
                MOVO may update these Terms to reflect changes in its services,
                operations, or legal requirements. Updated Terms will be
                published on the Platform with a revised date. Where required
                by law, MOVO will provide notice and obtain any necessary
                consent.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                15. Governing Law
              </h2>
              <p>
                These Terms are governed by the laws of the Republic of the
                Philippines, subject to applicable consumer protection laws
                and rules on jurisdiction.
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
                16. Contact Us
              </h2>
              <p>
                For questions, concerns, or complaints about these Terms,
                please contact MOVO through its official support channels.
              </p>
              <p className="mt-3">
                Website:{" "}
                <a
                  href="https://movoph.com"
                  className="font-semibold text-[#2878E5] underline"
                >
                  movoph.com
                </a>
              </p>
              <p>Email: info@movoph.com</p>
              <p>Business Address: Godofredo Reyes Sr., Ragay, Camarines Sur</p>
            </section>

            <section className="border-t border-slate-200 pt-6">
              <p className="font-semibold text-[#102A4C]">
                By creating an account or using MOVO, you acknowledge that
                you have read and understood these Terms of Use.
              </p>
            </section>
          </div>
        </div>
      </article>

      <footer className="border-t border-slate-200 bg-white px-6 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} MOVO. All rights reserved.
      </footer>
    </main>
  );
}
