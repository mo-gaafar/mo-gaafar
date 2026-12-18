import { business } from '../../../lib/business'
import { getPayloadClient } from '../../../lib/payload'
import { pageMetadata } from '../../../lib/seo'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata('Privacy and cookies', 'How this site handles visits, enquiries and newsletter subscriptions.', '/privacy')

export default async function PrivacyPage() {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const email = settings.email || 'mohamed_gaafar@ieee.org'
  const contact = <a href={`mailto:${email}`}>{email}</a>
  return (
    <article className="section privacy-page">
      <a href="/">Back to home</a>
      <h1>Privacy and cookies</h1>
      <p>{settings.registeredName || business.registeredName}, based in Pisa, Italy, is the controller for this website. Contact me at {contact} about your data. I run this site independently. EXODIA receives no visitor, enquiry, review or subscriber data from this site.</p>
      <h2>Visits and device settings</h2>
      <p>Hosting and network providers process your IP address, requested page, browser details and request time to deliver and protect the site. My legitimate interests are keeping the service available and investigating abuse. Security logs are kept for routine incident detection and, when an incident occurs, through investigation and resolution of related claims.</p>
      <p>If you choose a light or dark theme, your browser saves that choice in local storage until you change it or clear site data. The site works without that storage. The separate CMS uses authentication cookies for editors.</p>
      <h2 id="analytics">Optional analytics cookies</h2>
      <p>Only if you accept analytics, I use Google Analytics 4 to understand visits and improve the site. Google processes technical data including IP address, approximate location, browser and device information, cookie identifiers, pages viewed and interactions such as contact clicks. The site’s custom click events use categories and do not include your message. Google may also measure outbound links. Cookie expiry is separate from the retention of reports and event data in Google Analytics.</p>
      <p>Google uses _ga and _ga_* cookies to distinguish visitors and sessions. This site requests a lifetime of 184 days. Advertising personalization and Google signals are disabled in the site tag. See <a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer">how Google processes data</a>.</p>
      <p>Accepting is optional. Rejecting or closing the first prompt keeps analytics off. This browser remembers your choice in local storage for 184 days unless you clear it earlier. When analytics is available you can withdraw consent at any time using Cookie settings in the footer. This stops further measurement on this browser and clears accessible first-party Analytics cookies. Withdrawal does not affect earlier processing.</p>
      <h2>Contact and appointments</h2>
      <p>If you contact me, I use your name, contact details and message to answer questions and take steps you request before a contract. For general and business enquiries, I rely on my legitimate interest in responding to correspondence. Providing details is optional, but I need a reply address to respond.</p>
      <p>My email provider handles email. I handle scheduling directly. Opening WhatsApp or a social profile takes you to another service that receives connection data and handles information you submit under its own privacy terms. Please avoid sending sensitive client data.</p>
      <p>I keep correspondence while handling the request and as needed for follow-up or legal claims. Contract and invoice records are kept for applicable legal obligations.</p>
      <h2>Client reviews</h2>
      <p>I select client feedback from my professional engagements, including public Upwork reviews, and store it in my own CMS. A review may include the reviewer’s name, role, company, location, rating, date and comments. My legitimate interest is to show prospective clients evidence of my work. The reviews are public and may appear in search results. I display relevant reviews while they describe the services I offer. Please contact me to object, correct a detail or request removal.</p>
      <h2 id="newsletter">Newsletter</h2>
      <p>When you subscribe, your email goes directly to <a href="https://buttondown.com/legal/privacy" rel="noreferrer">Buttondown</a>, my newsletter processor. Buttondown receives your IP address and may derive an approximate location. It handles confirmation, delivery, bounce and unsubscribe records. Buttondown uses email confirmation by default. It also offers optional open and link tracking, separate from this site’s cookie settings. I use your consent to send the newsletter until you unsubscribe. Use the link in any issue or email me. Withdrawal does not affect earlier lawful processing. A record of your opt-out may be retained to prevent further mailings.</p>
      <p>Buttondown processes subscriber data in the United States. Its <a href="https://buttondown.com/legal/data-processing-agreement" rel="noreferrer">data processing agreement</a> provides standard contractual clauses for relevant transfers where no adequacy decision applies. Unsubscribing stops delivery. Contact me if you also want your subscriber record erased.</p>
      <h2>Service providers and international transfers</h2>
      <p>I manage hosting and network delivery. Cloudflare provides DNS for this domain. Infrastructure, email and analytics providers may process data outside the European Economic Area, including in the United States. Depending on the provider, transfers may rely on an adequacy decision or standard contractual clauses. Contact me for the safeguards applicable to your data and a copy of them.</p>
      <h2>Your rights</h2>
      <p>Write to {contact} to request access, correction, erasure, restriction or portability where applicable. You may object to processing based on legitimate interests and withdraw consent at any time. I do not make automated decisions with legal or similarly significant effects about visitors. You can complain to the <a href="https://www.garanteprivacy.it/" rel="noreferrer">Italian data protection authority</a> or your local supervisory authority.</p>
    </article>
  )
}
