
import { ArrowLeft, Mail, ShieldCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

function DeleteAccountPage() {
  const supportEmail = 'info@movoph.com'

  const emailSubject = encodeURIComponent(
    'MOVO Rider Account Deletion Request',
  )

  const emailBody = encodeURIComponent(
    `Hello MOVO Support,

I would like to request the deletion of my MOVO Rider account.

Registered full name:
Registered email address:
Registered mobile number:

I understand that MOVO may need to verify my identity before processing this request.

Thank you.`,
  )

  const requestLink = `mailto:${supportEmail}?subject=${emailSubject}&body=${emailBody}`

  return (
    <main className="min-h-screen bg-[#F5F8FC]">
      <section className="bg-[#102A4C] px-5 py-16 text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-blue-100 transition hover:text-[#FF9F43]"
          >
            <ArrowLeft size={17} />
            Back to MOVO
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <Trash2 size={26} className="text-[#FF9F43]" />
            </div>

            <span className="text-sm font-semibold uppercase tracking-widest text-blue-200">
              Account and Data Management
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">
            Delete Your MOVO Rider Account
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-blue-100/80">
            You may request the deletion of your MOVO Rider account
            and associated personal information by following the
            instructions below.
          </p>
        </div>
      </section>

      <section className="px-5 py-14">
        <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-[#2878E5]" size={24} />
              <h2 className="font-bold text-[#102A4C]">
                Your privacy matters
              </h2>
            </div>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              MOVO respects your right to request the deletion of
              your account and personal information, subject to
              applicable legal requirements and legitimate
              record-retention obligations.
            </p>
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              1. How to Request Account Deletion
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-8 text-slate-600 md:text-base">
              <p>
                You do not need to log in to your MOVO Rider account
                to submit a deletion request.
              </p>

              <p>
                Send an email to our support team using the button
                below. Include the following information:
              </p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Your registered full name</li>
                <li>Your registered email address</li>
                <li>Your registered mobile number</li>
                <li>
                  A clear statement that you want your MOVO Rider
                  account deleted
                </li>
              </ul>

              <p>
                MOVO may contact you to verify your identity and
                confirm that you are the account owner before
                processing your request.
              </p>

              <a
                href={requestLink}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 font-semibold text-white transition hover:bg-[#102A4C]"
              >
                <Mail size={18} />
                Request Account Deletion
              </a>

              <p className="text-sm text-slate-500">
                Or email us directly at{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  {supportEmail}
                </a>
                .
              </p>
            </div>
          </section>

          <div className="my-10 border-t border-slate-200" />

          <section>
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              2. Data That May Be Deleted
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-8 text-slate-600 md:text-base">
              <p>
                After verification and approval of your request,
                MOVO will delete or securely dispose of personal
                information that is no longer required for lawful
                or legitimate purposes, which may include:
              </p>

              <ul className="list-disc space-y-2 pl-6">
                <li>MOVO Rider account and login credentials</li>
                <li>Personal profile and contact information</li>
                <li>
                  Motorcycle and vehicle information associated
                  with your rider profile
                </li>
                <li>
                  Copies of submitted identification and
                  motorcycle documents, where no longer required
                </li>
                <li>
                  Location and device-related information that
                  is no longer necessary to retain
                </li>
              </ul>
            </div>
          </section>

          <div className="my-10 border-t border-slate-200" />

          <section>
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              3. Data That May Be Retained
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-8 text-slate-600 md:text-base">
              <p>
                Certain information may need to be retained even
                after your account is deleted, including:
              </p>

              <ul className="list-disc space-y-2 pl-6">
                <li>
                  Completed delivery and transaction records
                  required for accounting and business documentation
                </li>
                <li>
                  Records necessary to resolve disputes, complaints,
                  fraud investigations, or legal claims
                </li>
                <li>
                  Information that MOVO is legally required to
                  preserve
                </li>
              </ul>

              <p>
                Accounting books and supporting accounting records
                will be preserved for the applicable five-year
                period under Philippine tax law, counted according
                to the legally prescribed filing and record dates.
                Records material to pending tax cases or claims
                may need to be retained longer until final
                resolution.
              </p>

              <p>
                Other retained information will be kept only for
                as long as necessary for the applicable legal,
                security, or legitimate business purpose. When
                that purpose ends, the information will be
                securely deleted or anonymized where appropriate.
              </p>
            </div>
          </section>

          <div className="my-10 border-t border-slate-200" />

          <section>
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              4. Processing Your Request
            </h2>

            <p className="mt-4 text-sm leading-8 text-slate-600 md:text-base">
              MOVO will review your request, verify your identity
              when necessary, and process eligible deletion
              requests in accordance with applicable privacy laws.
              We may explain if certain information cannot be
              deleted because it must be retained by law or for
              another valid legal purpose.
            </p>
          </section>

          <div className="my-10 border-t border-slate-200" />

          <section>
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              5. Contact MOVO
            </h2>

            <p className="mt-4 text-sm leading-8 text-slate-600">
              If you have questions about account deletion or
              personal information, contact:
            </p>

            <div className="mt-5 rounded-xl bg-[#F5F8FC] p-5">
              <p className="font-bold text-[#102A4C]">
                MOVO Delivery Services
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Email: {supportEmail}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Contact Number: 09215453206
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Business Address: Godofredo Reyes Sr., Ragay,
                Camarines Sur, Philippines
              </p>
            </div>
          </section>

          <div className="mt-12 border-t border-slate-200 pt-8 text-center">
            <p className="font-extrabold text-[#102A4C]">MOVO</p>
            <p className="mt-2 text-sm text-slate-500">
              Your Town. Your Favorites. Delivered.
            </p>
          </div>
        </article>
      </section>
    </main>
  )
}

export default DeleteAccountPage
