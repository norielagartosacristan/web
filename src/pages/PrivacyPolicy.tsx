
import { Link } from 'react-router-dom'
import { ShieldCheck, ArrowLeft } from 'lucide-react'

function PrivacyPolicy() {
  const lastUpdated = 'December 14, 2026'

  return (
    <main className="min-h-screen bg-[#F5F8FC]">
      <section className="bg-[#102A4C] px-5 py-16 text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-blue-100 transition hover:text-[#FF9F43]"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <ShieldCheck size={27} className="text-[#FF9F43]" />
            </div>
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-200">
              Your Privacy Matters
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-blue-100/80">
            Learn how BayanDrop collects, uses, protects, and manages
            your personal information when you use our platform.
          </p>

          <p className="mt-5 text-sm text-blue-200">
            Last Updated: {lastUpdated}
          </p>
        </div>
      </section>

      <section className="px-5 py-14">
        <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">

          <p className="leading-8 text-slate-600">
            BayanDrop ("we," "our," or "us") respects your privacy
            and is committed to protecting your personal information.
            This Privacy Policy explains how we collect, use, store,
            process, and share personal information when you access
            our website, create an account, browse participating
            stores, place orders, or use our delivery services.
          </p>

          <p className="mt-5 leading-8 text-slate-600">
            We process personal information in accordance with the
            Philippine Data Privacy Act of 2012 (Republic Act No. 10173),
            its Implementing Rules and Regulations, and applicable
            regulations issued by the National Privacy Commission.
          </p>

          <div className="my-10 border-t border-slate-200" />

          <PolicySection title="1. Personal Information We Collect">
            <h3 className="font-bold text-slate-800">Customer Information</h3>
            <PolicyList items={[
              'Full name',
              'Mobile phone number',
              'Email address, if provided',
              'Account credentials and authentication information',
              'Account and registration details',
            ]} />

            <h3 className="mt-6 font-bold text-slate-800">Delivery Address Information</h3>
            <PolicyList items={[
              'House number, street, and other address details',
              'Barangay, municipality or city, and province',
              'Delivery instructions and landmarks',
              'Saved and default delivery addresses',
            ]} />

            <h3 className="mt-6 font-bold text-slate-800">Order and Transaction Information</h3>
            <PolicyList items={[
              'Products ordered and store information',
              'Order history and order status',
              'Order amounts and delivery fees',
              'Cash on Delivery transaction details',
              'Customer requests and order-related communications',
            ]} />

            <h3 className="mt-6 font-bold text-slate-800">Merchant Information</h3>
            <PolicyList items={[
              'Owner or authorized representative information',
              'Business name, contact information, and address',
              'Store registration and verification information',
            ]} />

            <h3 className="mt-6 font-bold text-slate-800">Rider Information</h3>
            <PolicyList items={[
              'Personal and contact information',
              'Motorcycle information and plate number',
              'Driver’s license details and submitted images',
              'Motorcycle photographs',
              'Rider application and delivery records',
            ]} />

            <h3 className="mt-6 font-bold text-slate-800">Technical Information</h3>
            <PolicyList items={[
              'IP address',
              'Browser and device information',
              'Website access logs',
              'Pages visited and basic usage information',
              'Cookies or similar technologies, where implemented',
            ]} />
          </PolicySection>

          <PolicySection title="2. How We Use Your Information">
            <p>We may use your personal information to:</p>
            <PolicyList items={[
              'Create, verify, and manage customer, merchant, and rider accounts.',
              'Display participating stores and products available in your delivery area.',
              'Process orders and coordinate deliveries.',
              'Share necessary order and delivery details with assigned stores and riders.',
              'Calculate delivery fees and determine service availability.',
              'Facilitate Cash on Delivery transactions.',
              'Send order confirmations and delivery updates.',
              'Review merchant and rider applications.',
              'Prevent fraud, unauthorized access, and misuse.',
              'Provide customer support and resolve complaints.',
              'Maintain platform security and improve our services.',
              'Comply with applicable laws and lawful government requests.',
            ]} />
          </PolicySection>

          <PolicySection title="3. Lawful Basis for Processing">
            <p>We process personal information only when a lawful basis exists under applicable privacy laws. These may include:</p>
            <PolicyList items={[
              'Contractual necessity – to fulfill orders and provide requested services.',
              'Legal obligation – to comply with applicable laws and regulations.',
              'Legitimate interests – to protect platform security and manage operations, subject to your rights.',
              'Consent – when consent is the appropriate legal basis for a specific activity.',
            ]} />
          </PolicySection>

          <PolicySection title="4. Sharing and Disclosure of Information">
            <p>BayanDrop does not sell personal information to third parties. We may share necessary information with:</p>
            <PolicyList items={[
              'Participating merchants – to prepare and fulfill customer orders.',
              'Assigned riders – to complete deliveries.',
              'Authorized administrators and personnel – to manage platform operations and customer support.',
              'Technology and service providers – to host, maintain, and secure the platform.',
              'Government authorities – when disclosure is required by applicable law or lawful order.',
            ]} />
            <p className="mt-4">We limit disclosures to information reasonably necessary for the relevant purpose.</p>
          </PolicySection>

          <PolicySection title="5. Delivery Address and Location Information">
            <p>
              Your delivery address helps determine whether a store serves
              your selected delivery area and allows us to coordinate
              order fulfillment.
            </p>
            <p>
              When you place an order, relevant address information may
              be shared with the participating merchant and assigned rider.
              Municipality information may also be used to determine
              store availability and delivery coverage.
            </p>
            <p>
              We do not represent that your precise device location is
              collected continuously. Additional location-based features
              will be subject to applicable permissions and disclosures.
            </p>
          </PolicySection>

          <PolicySection title="6. Payment Information">
            <p>
              During the initial phase of BayanDrop, the available payment
              method is Cash on Delivery (COD). Customers pay the applicable
              amount upon delivery.
            </p>
            <p>
              BayanDrop does not require customers to submit online payment
              card details for COD transactions. If additional payment
              methods are introduced, this policy will be updated as needed.
            </p>
          </PolicySection>

          <PolicySection title="7. Data Retention">
            <p>We retain personal information only for as long as reasonably necessary for:</p>
            <PolicyList items={[
              'Maintaining customer, merchant, and rider accounts.',
              'Processing and documenting orders and deliveries.',
              'Handling complaints, disputes, and investigations.',
              'Maintaining business and transaction records.',
              'Complying with legal and regulatory requirements.',
              'Establishing, exercising, or defending legal claims.',
            ]} />
            <p>
              When information is no longer necessary and there is no
              legal or legitimate reason to retain it, we will take
              appropriate steps to securely delete, destroy, or anonymize it.
            </p>
          </PolicySection>

          <PolicySection title="8. Data Security">
            <p>
              BayanDrop takes reasonable and appropriate organizational,
              physical, and technical measures designed to protect personal
              information against unauthorized access, disclosure,
              alteration, loss, misuse, and destruction.
            </p>
            <p>
              These measures may include access restrictions,
              authentication controls, system monitoring, and appropriate
              safeguards for information handled by authorized personnel
              and service providers.
            </p>
            <p>
              However, no website, application, or electronic transmission
              can be guaranteed to be completely secure.
            </p>
          </PolicySection>

          <PolicySection title="9. Your Privacy Rights">
            <p>Under the Data Privacy Act of 2012, you may exercise applicable rights, including:</p>
            <PolicyList items={[
              'Right to be informed about how your information is processed.',
              'Right to access your personal information.',
              'Right to request correction of inaccurate or incomplete information.',
              'Right to object to certain types of processing.',
              'Right to request erasure or blocking when legally justified.',
              'Right to data portability, where applicable.',
              'Right to seek damages when legally warranted.',
              'Right to lodge a complaint with the National Privacy Commission.',
            ]} />
            <p>
              These rights are subject to applicable legal conditions,
              limitations, and exceptions.
            </p>
          </PolicySection>

          <PolicySection title="10. Cookies and Similar Technologies">
            <p>
              BayanDrop may use cookies or similar technologies where
              implemented to support website functionality, maintain
              sessions, improve user experience, and understand website usage.
            </p>
            <p>
              You may manage or disable cookies through your browser
              settings. Disabling certain cookies may affect website features.
            </p>
          </PolicySection>

          <PolicySection title="11. Children's Privacy">
            <p>
              BayanDrop is not intended to be used independently by
              children who are not legally able to enter into the
              applicable transactions.
            </p>
            <p>
              We do not knowingly collect personal information from
              children in circumstances where parental or guardian
              authorization is required and has not been obtained.
            </p>
          </PolicySection>

          <PolicySection title="12. Changes to This Privacy Policy">
            <p>
              We may update this Privacy Policy to reflect changes in
              our services, business operations, technology, or applicable
              laws. Revised versions will be published on this page
              with an updated revision date.
            </p>
          </PolicySection>

          <PolicySection title="13. Contact Us and Privacy Concerns">
            <p>
              For questions, privacy requests, or concerns about how
              your personal information is processed, please contact us:
            </p>

            <div className="mt-5 rounded-xl bg-[#F5F8FC] p-5">
              <p className="font-bold text-[#102A4C]">BayanDrop</p>
              <p className="mt-2 text-sm text-slate-600">
                Business / Legal Entity: MOVO Delivery Services
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Privacy Email: info@movoph.com
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Contact Number: 09215453206
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Business Address: Godofredo Reyes Sr., Ragay, Camarines Sur
              </p>
            </div>

            <p className="mt-5">
              You may also contact the National Privacy Commission through:
            </p>
            <a
              href="https://privacy.gov.ph/"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block font-semibold text-blue-700 hover:underline"
            >
              National Privacy Commission – privacy.gov.ph
            </a>
          </PolicySection>

          <div className="mt-12 border-t border-slate-200 pt-8 text-center">
            <p className="font-extrabold text-[#102A4C]">
              BayanDrop
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Your Town. Your Favorites. Delivered.
            </p>
          </div>

        </article>
      </section>
    </main>
  )
}

function PolicySection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-extrabold text-[#102A4C] md:text-2xl">
        {title}
      </h2>
      <div className="space-y-4 text-sm leading-8 text-slate-600 md:text-base">
        {children}
      </div>
    </section>
  )
}

function PolicyList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

export default PrivacyPolicy
