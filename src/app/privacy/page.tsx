import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  robots: { index: true, follow: true },
}

const UPDATED = '23 December 2026'

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 leading-7">
      <h1 className="text-3xl font-semibold">Privacy Policy</h1>
      <p className="mt-2 text-sm opacity-70">Last updated: {UPDATED}</p>

      <p className="mt-6">
        This page explains how the SolvIn CRM at crm.getsolvin.com (&quot;the CRM&quot;) handles
        personal data. The CRM is operated by SolvIn, a digital marketing and AI automation
        agency run by Gulsher Khan. It is used by SolvIn and its team to manage WhatsApp
        conversations with customers and leads.
      </p>

      <h2 className="mt-8 text-xl font-semibold">What the CRM stores</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>
          WhatsApp messages sent to or from SolvIn&apos;s WhatsApp Business number, including
          text, media, delivery status and timestamps.
        </li>
        <li>
          Contact details: the WhatsApp phone number and the profile name that WhatsApp
          provides, plus notes, tags and pipeline stages that SolvIn staff add.
        </li>
        <li>Account details of SolvIn team members who sign in (name and email address).</li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold">Why we use it</h2>
      <p className="mt-2">
        To reply to enquiries, follow up on services you asked about, and keep a record of the
        conversation. We do not sell personal data and we do not use it for advertising by third
        parties.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Where the data lives</h2>
      <p className="mt-2">
        Data is stored in a Supabase database. The CRM application runs on Hostinger hosting.
        WhatsApp messages travel through Meta&apos;s WhatsApp Business Platform, so Meta also
        processes them under its own terms and privacy policy. Only authorised SolvIn team
        members can sign in and read the data.
      </p>

      <h2 className="mt-8 text-xl font-semibold">How long we keep it</h2>
      <p className="mt-2">
        Conversations are kept while they are useful for the service we provide to you, and
        deleted when you ask us to delete them.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Access, correction and deletion</h2>
      <p className="mt-2">
        You can ask to see, correct or delete the data we hold about you, or ask us to stop
        messaging you, at any time. Send a WhatsApp message to +92 324 8623944 saying
        &quot;Delete my data&quot; from the number you want removed. We will confirm and delete
        the conversation and contact record from the CRM.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Changes</h2>
      <p className="mt-2">
        If we change how the CRM handles data, we will update this page and the date above.
      </p>
    </main>
  )
}
