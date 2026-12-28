// Fires on inserts into notification-worthy tables (marketplace_preorders,
// and more as they're added) via a database trigger
// that calls net.http_post — see supabase/schema.sql. Not called from any
// client-side code; only the database itself calls this, authenticated by
// the shared WEBHOOK_SECRET header rather than a user JWT.

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;
const WEBHOOK_SECRET = Deno.env.get('WEBHOOK_SECRET')!;
// Auto-injected into every Edge Function's env by Supabase -- used only to
// fetch the signed PDF back out of the private security-guard-contracts
// Storage bucket (see fetchStorageObjectAsBase64 below), which bypasses RLS.
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const NOTIFY_TO = 'selassiefest@gmail.com';
// Bongo Beach PAC (bbpac/) is a Ras Tafari Inc. community initiative, not
// the festival itself -- its forms go to Stephen directly rather than the
// shared festival inbox above.
const BBPAC_NOTIFY_TO = 'stephen@selassiefest.com';
// C. L. Rainford Welding & Fabrication (clrwf/) is an unrelated business,
// same shared-Supabase-project pattern as bbpac/ above. Routed to Stephen
// for now, same reasoning as BBPAC_NOTIFY_TO -- update to Rainford's own
// inbox once he's onboarded to receive leads directly.
const CLRWF_NOTIFY_TO = 'stephen@selassiefest.com';
// Everything addressed to Stephen is copied to Paksipras too (10/7/2026),
// except C. L. Rainford's leads (another business's customers) and the
// *_login_links tables, whose emails carry a sign-in link meant for one person.
const STEPHEN_CC = ['paksipras@gmail.com'];
function ccFor(table: string, to: string): string[] | undefined {
  if (String(to).toLowerCase() !== 'stephen@selassiefest.com') return undefined;
  if (table.startsWith('clrwf_') || table.endsWith('_login_links')) return undefined;
  // DJ Lab registrations carry children's details (age, accommodations,
  // guardian contacts): Stephen only until he decides otherwise (10/8/2026).
  if (table === 'djlab_registrations' || table === 'djlab_incidents') return undefined;
  return STEPHEN_CC;
}
// selassiefest.com is verified with Resend, so mail now sends from a real
// address instead of the onboarding@resend.dev sandbox (which could only
// ever deliver to the account's own inbox). reply_to keeps replies landing
// in the org's actual inbox rather than an address nobody checks.
const FROM = 'SelassieFest <hello@selassiefest.com>';
const REPLY_TO = 'selassiefest@gmail.com';
// "SelassieFest Newsletter" Resend Audience — lets staff compose and send
// campaigns to subscribers directly from the Resend dashboard (Broadcasts)
// without any code here. Every newsletter_subscribers insert gets synced
// into it below, in addition to the subscriber's own confirmation email.
const NEWSLETTER_AUDIENCE_ID = '6561e97b-31be-45c8-a069-e8d8ae29711e';
const NEWSLETTER_AUDIENCE_SYNC = false;
const STORAGE_PUBLIC_BASE = 'https://xdjbgcqaynnzykrglgnf.supabase.co/storage/v1/object/public/game-submissions';
const VENDOR_APPLICATIONS_PUBLIC_BASE = 'https://xdjbgcqaynnzykrglgnf.supabase.co/storage/v1/object/public/vendor-applications';

// Downloads a private Storage object (service-role, bypasses RLS) and
// base64-encodes it for Resend's `attachments[].content` field. Contract
// PDFs here are a few pages/KB at most, so the char-by-char binary-string
// conversion (btoa needs a binary string, not a raw byte array) is cheap.
async function fetchStorageObjectAsBase64(bucket: string, path: string): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: SUPABASE_SERVICE_ROLE_KEY,
    },
  });
  if (!res.ok) {
    throw new Error(`Storage fetch failed (${bucket}/${path}): ${res.status} ${await res.text()}`);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function escapeHtml(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]
  );
}

function formatMarketplacePreorder(record: Record<string, any>) {
  const items = Array.isArray(record.items) ? record.items : [];
  const itemsList = items
    .map((i: any) => `${escapeHtml(i.name)}${i.variant ? ' (' + escapeHtml(i.variant) + ')' : ''} x${escapeHtml(i.qty)}`)
    .join('<br>');
  return {
    subject: `New Marketplace Pre-Order — ${record.customer_name}`,
    html: `
      <h2>New Marketplace Pre-Order</h2>
      <p><strong>Customer:</strong> ${escapeHtml(record.customer_name)} (${escapeHtml(record.customer_email)}, ${escapeHtml(record.customer_phone)})</p>
      <p><strong>Pickup:</strong> ${escapeHtml(record.pickup_time)}</p>
      <p><strong>Guests:</strong> ${escapeHtml(record.guest_count)}</p>
      <p><strong>Items:</strong><br>${itemsList}</p>
      <p><strong>Total:</strong> $${escapeHtml(record.total_amount)}</p>
    `,
  };
}

function formatVolunteerSignup(record: Record<string, any>) {
  return {
    subject: `New Volunteer Application — ${record.full_name}`,
    html: `
      <h2>New Volunteer Application</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)}, ${escapeHtml(record.phone)})</p>
      <p><strong>Age:</strong> ${escapeHtml(record.age)}</p>
      <p><strong>Preferred Role:</strong> ${escapeHtml(record.role_choice)}</p>
      <p><strong>Shift:</strong> ${escapeHtml(record.shift_preference)}</p>
      <p><strong>T-Shirt:</strong> ${escapeHtml(record.tshirt_size)}</p>
      <p><strong>Emergency Contact:</strong> ${escapeHtml(record.emergency_contact)}</p>
      <p><strong>Accommodations:</strong> ${escapeHtml(record.accommodations)}</p>
      <p><strong>Referral:</strong> ${escapeHtml(record.referral_source)}</p>
      <p><strong>Waiver Accepted:</strong> ${record.waiver_accepted ? 'Yes' : 'No'}</p>
    `,
  };
}

function formatSponsorInquiry(record: Record<string, any>) {
  const fields = Array.isArray(record.fields) ? record.fields : [];
  const fieldsList = fields.map((f: any) => `<p><strong>${escapeHtml(f.label)}:</strong> ${escapeHtml(f.value)}</p>`).join('');
  return {
    subject: `New Sponsor Inquiry — ${record.source_page || 'sponsors'}`,
    html: `
      <h2>New Sponsor Inquiry</h2>
      <p><strong>From page:</strong> ${escapeHtml(record.source_page)}</p>
      ${fieldsList}
    `,
  };
}

function formatCampRegistration(record: Record<string, any>) {
  const data = record.registration_data || {};
  const weeks = Object.keys(data)
    .filter((k) => /^week\d+$/.test(k) && data[k])
    .map((k) => k.replace('week', 'Week '));
  return {
    subject: `New Camp Registration — ${record.camper_name}`,
    html: `
      <h2>New Camp Registration</h2>
      <p><strong>Camper:</strong> ${escapeHtml(record.camper_name)}</p>
      <p><strong>Guardian:</strong> ${escapeHtml(record.guardian_name)} (${escapeHtml(record.guardian_email)}, ${escapeHtml(record.guardian_phone)})</p>
      <p><strong>Weeks Selected:</strong> ${weeks.length ? escapeHtml(weeks.join(', ')) : 'None selected'}</p>
      <p><strong>Full details:</strong> see the camp_registrations table in Supabase (registration_data column) for allergies, medical info, consents, and everything else submitted.</p>
    `,
  };
}

function formatDonation(record: Record<string, any>) {
  const fundLabel = record.fund === 'scholarship' ? 'Youth Scholarship Fund' : record.fund === 'full-spectrum' ? 'Full Spectrum Founding Circle' : 'General Fund';
  return {
    subject: `New Donation — $${escapeHtml(record.amount)}${record.recurring === 'true' ? '/mo' : ''} (${fundLabel})`,
    html: `
      <h2>New Donation</h2>
      <p><strong>Fund:</strong> ${escapeHtml(fundLabel)}</p>
      <p><strong>Amount:</strong> $${escapeHtml(record.amount)} ${escapeHtml((record.currency || 'usd').toUpperCase())}${record.recurring === 'true' ? ' / month (recurring)' : ' (one-time)'}</p>
      <p><strong>Donor Email:</strong> ${escapeHtml(record.email)}</p>
      <p><strong>Stripe Payment Intent:</strong> ${escapeHtml(record.payment_intent_id)}</p>
    `,
  };
}

function formatGameSubmission(record: Record<string, any>) {
  const photoUrl = record.photo_path ? `${STORAGE_PUBLIC_BASE}/${record.photo_path}` : null;
  const videoUrl = record.video_path ? `${STORAGE_PUBLIC_BASE}/${record.video_path}` : null;
  return {
    subject: `New Games Archive Submission — ${record.game_name}`,
    html: `
      <h2>New Games Archive Submission</h2>
      <p><strong>Game:</strong> ${escapeHtml(record.game_name)} (${escapeHtml(record.game_slug)})</p>
      <p><strong>Submitted by:</strong> ${escapeHtml(record.submitter_name)}${record.submitter_email ? ' (' + escapeHtml(record.submitter_email) + ')' : ''}</p>
      ${record.story_text ? `<p><strong>Story:</strong><br>${escapeHtml(record.story_text)}</p>` : ''}
      ${photoUrl ? `<p><strong>Photo:</strong> <a href="${photoUrl}">${photoUrl}</a></p>` : ''}
      ${videoUrl ? `<p><strong>Video (temporary — move to YouTube, then update video_path and delete from Storage):</strong> <a href="${videoUrl}">${videoUrl}</a></p>` : ''}
      <p><strong>Status:</strong> ${escapeHtml(record.status)}</p>
    `,
  };
}

function formatGameSubmissionConfirmation(record: Record<string, any>) {
  return {
    subject: `Thanks for sharing your ${record.game_name} story!`,
    html: `
      <h2>Thank you, ${escapeHtml(record.submitter_name)}!</h2>
      <p>We got your ${escapeHtml(record.game_name)} story${record.photo_path ? ', photo' : ''}${record.video_path ? ', video' : ''} for the Pickney Time Games Archive.</p>
      <p>Our team reviews every submission by hand — if yours is featured, we'll credit you right on the game's page.</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">Thank you for helping preserve this piece of culture for the next generation.</p>
    `,
  };
}

// Most tables' triggers exist to notify staff of a new submission; a couple
// (newsletter signups, game story submissions) ALSO/instead send a
// confirmation back to the person who submitted — see TABLE_CONFIG below.
function formatDh101Signup(record: Record<string, any>) {
  return {
    subject: `New Dancehall 101 signup — ${record.full_name}`,
    html: `
      <h2>New Dancehall 101 Free Ticket Signup</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.edu_email)})</p>
      <p><strong>School ID:</strong> ${escapeHtml(record.school_id)}</p>
      <p><strong>Segment:</strong> ${escapeHtml(record.student_segment)}</p>
      ${record.ambassador_id ? `<p><strong>Ambassador ID:</strong> ${escapeHtml(record.ambassador_id)}</p>` : ''}
      <p>Verification email has been sent to the student.</p>
    `,
  };
}

function formatDh101VerificationEmail(record: Record<string, any>) {
  const verifyUrl = `https://selassiefest.com/dancehall101/ticket.html?token=${encodeURIComponent(record.verification_token)}`;
  return {
    subject: `Confirm your free Dancehall 101 ticket`,
    html: `
      <h2>You're almost in — Dancehall 101</h2>
      <p>Hi ${escapeHtml(record.full_name)}, click below to verify your .edu email and get your free ticket:</p>
      <p style="margin:20px 0;"><a href="${verifyUrl}" style="background:#0E5E36;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;">Verify &amp; view my ticket</a></p>
      <p>Bring your ticket (this same link) and a physical photo ID (21+) to the door on Wednesday night at Uptown Lounge.</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">Dancehall 101 — presented by TRC Events. If you didn't sign up for this, you can safely ignore this email.</p>
    `,
  };
}

function formatNewsletterConfirmation(record: Record<string, any>) {
  return {
    subject: `You're on the list — SelassieFest`,
    html: `
      <h2>Welcome to SelassieFest!</h2>
      <p>You're signed up for festival dates, camp registration, and community updates.</p>
      <p>We'll only email you when there's something worth sharing.</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't sign up for this, you can safely ignore this email.</p>
    `,
  };
}

function formatVendorApplication(record: Record<string, any>) {
  const photos: string[] = Array.isArray(record.photo_paths) ? record.photo_paths : [];
  const photoUrls = photos.map((p) => `${VENDOR_APPLICATIONS_PUBLIC_BASE}/${p}`);
  const logoUrl = record.logo_path ? `${VENDOR_APPLICATIONS_PUBLIC_BASE}/${record.logo_path}` : null;
  return {
    subject: `New Vendor Application — ${record.business_name}`,
    html: `
      <h2>New Heritage Village Vendor Application</h2>
      <p><strong>Business:</strong> ${escapeHtml(record.business_name)} (${escapeHtml(record.contact_email)})</p>
      <p><strong>Items sold:</strong><br>${escapeHtml(record.product_description)}</p>
      ${record.webpage_highlight ? `<p><strong>Webpage should highlight:</strong><br>${escapeHtml(record.webpage_highlight)}</p>` : ''}
      <p><strong>Marketing plan:</strong><br>${escapeHtml(record.marketing_plan)}</p>
      ${record.preferred_space ? `<p><strong>Preferred space:</strong> ${escapeHtml(record.preferred_space)}</p>` : ''}
      ${logoUrl ? `<p><strong>Logo:</strong> <a href="${logoUrl}">${logoUrl}</a></p>` : ''}
      ${photoUrls.length ? `<p><strong>Product photos:</strong><br>${photoUrls.map((u) => `<a href="${u}">${u}</a>`).join('<br>')}</p>` : ''}
      <p><strong>Status:</strong> ${escapeHtml(record.status)}</p>
    `,
  };
}

function formatPlatesForPurposeResponse(record: Record<string, any>) {
  const decisionLabel =
    { yes: "YES — they're in", no: 'No / declined', maybe: 'Maybe / needs follow-up' }[record.decision] || record.decision;
  return {
    subject: `Plates for Purpose — ${record.business_name}: ${decisionLabel}`,
    html: `
      <h2>Plates for Purpose — Restaurant Decision</h2>
      <p><strong>Restaurant:</strong> ${escapeHtml(record.business_name)} (${escapeHtml(record.restaurant_slug)})</p>
      <p><strong>Decision:</strong> ${escapeHtml(decisionLabel)}</p>
      ${record.offer_details ? `<p><strong>What they're offering:</strong><br>${escapeHtml(record.offer_details)}</p>` : ''}
      ${record.respondent_name ? `<p><strong>Respondent:</strong> ${escapeHtml(record.respondent_name)}${record.respondent_title ? ', ' + escapeHtml(record.respondent_title) : ''}</p>` : ''}
      ${record.email ? `<p><strong>Email:</strong> ${escapeHtml(record.email)}</p>` : ''}
      ${record.contact_info ? `<p><strong>Other contact info:</strong> ${escapeHtml(record.contact_info)}</p>` : ''}
      ${record.message ? `<p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>` : ''}
    `,
  };
}

// Confirmation sent back to the restaurant itself, only on a "yes" decision
// (a maybe/no doesn't have an auction item to prepare) -- see the
// conditional `to` in TABLE_CONFIG below, which is what actually gates this
// to decision === 'yes'.
function formatPlatesForPurposeConfirmation(record: Record<string, any>) {
  return {
    subject: `You're in! Your Plates for Purpose auction item is being prepared`,
    html: `
      <h2>Thank you, ${escapeHtml(record.business_name)}!</h2>
      <p>We've got your "yes" for Plates for Purpose${record.offer_details ? ` — <strong>${escapeHtml(record.offer_details)}</strong>` : ''}.</p>
      <p>Your auction item is being prepared now. Someone from the SelassieFest team will follow up shortly to confirm the details and next steps.</p>
      <p>If you have a logo on file with us, you'll find your official "Proud Plates for Purpose Partner" badge attached — feel free to share it on your own social media!</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">Ras Tafari Inc — the 501(c)(3) nonprofit behind SelassieFest. Questions in the meantime? Reply to this email or call (872) 255-9333.</p>
    `,
  };
}

// Looks up the restaurant's badge_path by slug (service-role, bypasses RLS
// on the otherwise anon-unreachable plates_for_purpose_restaurants table).
async function fetchRestaurantBadgePath(slug: string): Promise<string | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/plates_for_purpose_restaurants?slug=eq.${encodeURIComponent(slug)}&select=badge_path`,
    { headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` } },
  );
  if (!res.ok) return null;
  const rows = await res.json();
  return rows[0]?.badge_path ?? null;
}

function formatEventNotifySignup(record: Record<string, any>) {
  return {
    subject: `New "notify me" signup — ${record.event_name}`,
    html: `
      <h2>New Notify-Me Signup</h2>
      <p><strong>Event:</strong> ${escapeHtml(record.event_name)} (${escapeHtml(record.event_slug)})</p>
      <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
    `,
  };
}

function formatSecurityGuardContract(record: Record<string, any>) {
  return {
    subject: `Signed Security Guard Contract — ${record.vendor_company_name}`,
    html: `
      <h2>Signed Security Guard Services Agreement</h2>
      <p><strong>Event:</strong> SelassieFest, July 25, 2026, 6:00 PM – 10:00 PM gate check-in shift</p>
      <p><strong>Vendor:</strong> ${escapeHtml(record.vendor_company_name)}</p>
      ${record.vendor_address ? `<p><strong>Vendor Address:</strong> ${escapeHtml(record.vendor_address)}</p>` : ''}
      ${record.vendor_contact ? `<p><strong>Vendor Contact:</strong> ${escapeHtml(record.vendor_contact)}</p>` : ''}
      ${record.guard_names ? `<p><strong>Guards Assigned:</strong> ${escapeHtml(record.guard_names)}</p>` : ''}
      <p><strong>Signed by:</strong> ${escapeHtml(record.signer_name)}${record.signer_title ? ', ' + escapeHtml(record.signer_title) : ''}</p>
      <p>Signed PDF is attached.</p>
    `,
  };
}

function formatEventNotifyConfirmation(record: Record<string, any>) {
  return {
    subject: `You're on the list — ${record.event_name}`,
    html: `
      <h2>You're on the list!</h2>
      <p>We'll email you the moment tickets for <strong>${escapeHtml(record.event_name)}</strong> go live.</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't sign up for this, you can safely ignore this email.</p>
    `,
  };
}

// 63rd Street Bongo Beach Park Advisory Council (bbpac/) formatters -- six
// simple low-stakes forms, all notifying BBPAC_NOTIFY_TO only (no submitter
// confirmation), same pattern as sponsor_inquiries/vendor_applications above.
function formatBbpacMeetingNotify(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC meeting notify signup`,
    html: `
      <h2>New Meeting Notification Signup</h2>
      <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
    `,
  };
}

function formatAppearanceReleaseStaff(record: Record<string, any>) {
  const minor = record.release_type === 'minor';
  return {
    subject: `Appearance release signed \u2014 ${record.subject_name}${minor ? ' (minor)' : ''}`,
    html: `
      <h2>Appearance Release \u2014 Anatomy of a Shoreline</h2>
      <p><strong>Appearing:</strong> ${escapeHtml(record.subject_name)}${minor ? ' <em>(minor)</em>' : ''}</p>
      <p><strong>Signed by:</strong> ${escapeHtml(record.signer_name)}${record.signer_relationship ? ' \u2014 ' + escapeHtml(record.signer_relationship) : ''}</p>
      <p><strong>Contact:</strong> ${escapeHtml(record.signer_email)}${record.signer_phone ? ', ' + escapeHtml(record.signer_phone) : ''}</p>
      ${record.filmed_location ? `<p><strong>Filmed at:</strong> ${escapeHtml(record.filmed_location)}</p>` : ''}
      ${record.filmed_date ? `<p><strong>Filmed on:</strong> ${escapeHtml(record.filmed_date)}</p>` : ''}
      <hr>
      <p><strong>Typed signature:</strong> ${escapeHtml(record.signature_typed_name)}</p>
      <p><strong>Signed at:</strong> ${escapeHtml(record.signed_at)}</p>
      <p><strong>Release version:</strong> ${escapeHtml(record.release_version)}</p>
      <p style="color:#666;font-size:12px;"><strong>User agent:</strong> ${escapeHtml(record.user_agent || '\u2014')}</p>
      <p style="color:#666;font-size:12px;">Record id: ${escapeHtml(record.id)}</p>
    `,
  };
}

function formatAppearanceReleaseSignerCopy(record: Record<string, any>) {
  const minor = record.release_type === 'minor';
  return {
    subject: 'Your copy \u2014 appearance release for "Anatomy of a Shoreline"',
    html: `
      <p>Thank you \u2014 this is your copy of the appearance release you signed for the documentary <em>Anatomy of a Shoreline</em>, produced by Ras Tafari Inc.</p>
      <p><strong>Appearing:</strong> ${escapeHtml(record.subject_name)}${minor ? ' (minor)' : ''}<br>
      <strong>Signed by:</strong> ${escapeHtml(record.signer_name)}${record.signer_relationship ? ' (' + escapeHtml(record.signer_relationship) + ')' : ''}<br>
      <strong>Signature:</strong> ${escapeHtml(record.signature_typed_name)}<br>
      <strong>Date:</strong> ${escapeHtml(record.signed_at)}<br>
      <strong>Release version:</strong> ${escapeHtml(record.release_version)}</p>
      <p>You gave Ras Tafari Inc. permission to use your name, likeness, image, voice and performance in the film and in connection with it, worldwide and for the life of the copyright, without payment. The full text you agreed to is at
      <a href="https://selassiefest.com/night-out/release.html">selassiefest.com/night-out/release.html</a>.</p>
      <p>Changed your mind? Reply to this email, or write to selassiefest@gmail.com, and we will take you out of the film. No explanation needed.</p>
      <p style="color:#666;font-size:12px;">Ras Tafari Inc. \u00b7 6227 S. Prairie Ave., Chicago, IL 60637 \u00b7 872-255-9333</p>
    `,
  };
}

// Yawd Dry Goods (/yawd-dry-goods/) early-access list. Yawd is its own
// business, not a festival feature, so this goes to Stephen directly rather
// than the festival inbox.
const YAWD_TYPE_LABELS: Record<string, string> = {
  household: 'Household',
  restaurant: 'Restaurant / kitchen',
  maker: 'Jamaican maker (supplier)',
  other: 'Other',
};

function formatYawdWaitlist(record: Record<string, any>) {
  const type = YAWD_TYPE_LABELS[record.customer_type] || record.customer_type;
  const interests = Array.isArray(record.interests) ? record.interests.join(', ') : record.interests;
  return {
    subject: `Yawd list — ${record.full_name} (${type})`,
    html: `
      <h2>New Yawd Dry Goods sign-up</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(record.email)}${record.phone ? ' · ' + escapeHtml(record.phone) : ''}</p>
      <p><strong>Type:</strong> ${escapeHtml(type)}${record.business_name ? ' — ' + escapeHtml(record.business_name) : ''}</p>
      ${record.zip ? `<p><strong>ZIP:</strong> ${escapeHtml(record.zip)}</p>` : ''}
      ${interests ? `<p><strong>Interested in:</strong> ${escapeHtml(interests)}</p>` : ''}
      ${record.message ? `<p><strong>Can't find in Chicago:</strong><br>${escapeHtml(record.message)}</p>` : ''}
      <p style="color:#666;font-size:12px;">Source: ${escapeHtml(record.source || '—')} · Record id: ${escapeHtml(record.id)}</p>
    `,
  };
}

// Yawd supplier outreach tracker sign-in link (same magic-link pattern as
// BIOS102 -- the row id is the token; see supabase/yawd-tracker.sql).
function formatYawdTrackerLoginLink(record: Record<string, any>) {
  const url = `https://selassiefest.com/yawd-dry-goods/outreach/?token=${encodeURIComponent(record.id)}`;
  return {
    subject: 'Your Yawd supplier tracker sign-in link',
    html: `
      <h2>Sign in to the Yawd supplier tracker</h2>
      <p>Click below to open the supplier outreach tracker. The link works for 30 minutes.</p>
      <p style="margin:20px 0;"><a href="${url}" style="background:#1C1A15;color:#F2E8D3;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Open the tracker</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${url}</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't request this, you can ignore this email.</p>
    `,
  };
}

function formatBbpacVolunteerSignup(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC Volunteer — ${record.full_name}`,
    html: `
      <h2>New Bongo Beach PAC Volunteer Signup</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)}${record.phone ? ', ' + escapeHtml(record.phone) : ''})</p>
      ${record.interest_area ? `<p><strong>Interest area:</strong> ${escapeHtml(record.interest_area)}</p>` : ''}
      ${record.availability ? `<p><strong>Availability:</strong> ${escapeHtml(record.availability)}</p>` : ''}
    `,
  };
}

function formatBbpacMembershipSignup(record: Record<string, any>) {
  return {
    subject: `New Friends of Bongo Beach Member — ${record.full_name}`,
    html: `
      <h2>New Friends of Bongo Beach Membership Signup</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)})</p>
      ${record.membership_level ? `<p><strong>Membership level:</strong> ${escapeHtml(record.membership_level)}</p>` : ''}
      ${record.message ? `<p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>` : ''}
    `,
  };
}

// Sent back to the new member themselves, in addition to the staff
// notification above -- points them at the member directory so they can
// confirm they were actually added rather than just trusting the form.
function formatBbpacMembershipConfirmation(record: Record<string, any>) {
  return {
    subject: `Welcome to Friends of Bongo Beach!`,
    html: `
      <h2>Welcome, ${escapeHtml(record.full_name)}!</h2>
      <p>You're in — thanks for joining Friends of Bongo Beach${record.membership_level ? ` as a <strong>${escapeHtml(record.membership_level)}</strong>` : ''}.</p>
      <p>Want to double-check you're actually on the list? Head to our <a href="https://selassiefest.com/bbpac/get-involved/members.html">member directory</a> and confirm your email to see your name.</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">Questions in the meantime? Reply to this email.</p>
    `,
  };
}

function formatBbpacSponsorInquiry(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC Sponsor Inquiry — ${record.business_name}`,
    html: `
      <h2>New Bongo Beach PAC Sponsor Inquiry</h2>
      <p><strong>Business:</strong> ${escapeHtml(record.business_name)}</p>
      ${record.contact_name ? `<p><strong>Contact:</strong> ${escapeHtml(record.contact_name)}</p>` : ''}
      <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
      ${record.message ? `<p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>` : ''}
    `,
  };
}

function formatBbpacVendorApplication(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC Vendor Application — ${record.business_name}`,
    html: `
      <h2>New Bongo Beach PAC Vendor Application</h2>
      <p><strong>Business:</strong> ${escapeHtml(record.business_name)}</p>
      ${record.contact_name ? `<p><strong>Contact:</strong> ${escapeHtml(record.contact_name)}</p>` : ''}
      <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
      ${record.product_description ? `<p><strong>Products:</strong><br>${escapeHtml(record.product_description)}</p>` : ''}
      ${record.preferred_event ? `<p><strong>Preferred event:</strong> ${escapeHtml(record.preferred_event)}</p>` : ''}
    `,
  };
}

function formatBbpacContactMessage(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC Contact Message — ${record.name}`,
    html: `
      <h2>New Bongo Beach PAC Contact Message</h2>
      <p><strong>From:</strong> ${escapeHtml(record.name)} (${escapeHtml(record.email)})</p>
      ${record.topic ? `<p><strong>Topic:</strong> ${escapeHtml(record.topic)}</p>` : ''}
      <p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>
    `,
  };
}

function formatBbpacPhotoSubmission(record: Record<string, any>) {
  return {
    subject: `New Bongo Beach PAC Photo Submission — ${record.name}`,
    html: `
      <h2>New Bongo Beach PAC Photo/Archive Submission</h2>
      <p><strong>From:</strong> ${escapeHtml(record.name)} (${escapeHtml(record.email)})</p>
      ${record.era ? `<p><strong>Era:</strong> ${escapeHtml(record.era)}</p>` : ''}
      ${record.description ? `<p><strong>Description:</strong><br>${escapeHtml(record.description)}</p>` : ''}
    `,
  };
}

// A request to own/co-own one or more Master Due-Diligence Matrix sections
// via My Section (bbpac/organization/my-section.html) -- NOT auto-granted.
// Any opted-in approver (set via set-approver-optin) reviews it from the
// Review Queue, which calls approve-section-signup to actually create the
// member row and grant the sections.
function formatBbpacSectionSignupRequest(record: Record<string, any>) {
  const sections = Array.isArray(record.requested_sections) ? record.requested_sections.join(', ') : record.requested_sections;
  return {
    subject: `New Section Signup Request — ${record.full_name} (Section ${sections})`,
    html: `
      <h2>New Bongo Beach Matrix Section Signup Request</h2>
      <p><strong>From:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)})</p>
      <p><strong>Requested section(s):</strong> ${escapeHtml(String(sections))}</p>
      ${record.message ? `<p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>` : ''}
      <p style="color:#5b6b7a;font-size:0.85rem;">Any opted-in approver can review this from the <a href="https://selassiefest.com/bbpac/organization/review-queue.html">Review Queue</a>. Not auto-granted.</p>
    `,
  };
}

// New /clrwf/quote submission. The DB trigger has already dropped this
// straight into the shop's Intake column (see clrwf_quote_request_to_job in
// supabase/schema.sql) by the time this email goes out -- this is a
// heads-up, not an approval step, so the copy says so explicitly.
// Shared across all three CLRWF form tables below: voice_note_paths (see
// clrwf/assets/voice-input.js) live in the private clrwf-voice-notes
// bucket, fetched and attached as real audio files -- the whole point is
// that staff can tap and listen while driving instead of having to read,
// so a "Voice note attached" line plus the file itself, not just the
// transcript already sitting in the text field, is what this needs to do.
function voiceNoteLine(record: Record<string, any>): string {
  const count = Array.isArray(record.voice_note_paths) ? record.voice_note_paths.length : 0;
  return count ? `<p><strong>Voice note:</strong> ${count > 1 ? `${count} recordings` : 'attached'} below — tap to listen.</p>` : '';
}

async function fetchClrwfVoiceNoteAttachments(record: Record<string, any>, labelPrefix: string) {
  const paths: string[] = Array.isArray(record.voice_note_paths) ? record.voice_note_paths : [];
  return Promise.all(paths.map(async (p, i) => ({
    filename: `${labelPrefix}-Voice-Note-${i + 1}.${p.split('.').pop() || 'webm'}`,
    content: await fetchStorageObjectAsBase64('clrwf-voice-notes', p),
  })));
}

// The Jerk Pit builder (custom/jerk-pits.html) stores its picks as a flat
// object of labeled strings/arrays (pitBody, size, cookingSurface,
// fireSystem, doors, airflow[], addOns[]) -- render that shape as a real
// list. Anything else (or an older/unrecognized shape) falls back to a
// raw JSON dump so this never silently drops data it doesn't recognize.
function formatPitConfiguration(config: Record<string, any>): string {
  const KNOWN_SINGLE: [string, string][] = [
    ['pitBody', 'Pit Body'], ['size', 'Size'], ['cookingSurface', 'Cooking Surface'],
    ['fireSystem', 'Fire System'], ['doors', 'Doors'],
  ];
  const KNOWN_MULTI: [string, string][] = [['airflow', 'Airflow'], ['addOns', 'Add-Ons']];
  const isKnownShape = KNOWN_SINGLE.some(([k]) => typeof config[k] === 'string');
  if (!isKnownShape) return `<p><strong>Pit configuration:</strong><br>${escapeHtml(JSON.stringify(config))}</p>`;

  const rows = [
    ...KNOWN_SINGLE.filter(([k]) => config[k]).map(([k, label]) => `<strong>${label}:</strong> ${escapeHtml(config[k])}`),
    ...KNOWN_MULTI.filter(([k]) => Array.isArray(config[k]) && config[k].length)
      .map(([k, label]) => `<strong>${label}:</strong> ${escapeHtml(config[k].join(', '))}`),
  ];
  return `<p><strong>Pit configuration:</strong><br>${rows.join('<br>')}</p>`;
}

function formatClrwfQuoteRequest(record: Record<string, any>) {
  const categoryLabel: Record<string, string> = {
    residential: 'Residential',
    commercial: 'Commercial',
    'custom-jerk-pit': 'Custom — Jerk Pit',
    'custom-other': 'Custom — Other',
  };
  const photoCount = Array.isArray(record.photo_paths) ? record.photo_paths.length : 0;
  return {
    subject: `New CLRWF Quote Request — ${record.full_name} (${categoryLabel[record.category] || record.category})`,
    html: `
      <h2>New Quote Request — C. L. Rainford Welding &amp; Fabrication</h2>
      <p><strong>From:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)}${record.phone ? ', ' + escapeHtml(record.phone) : ''})</p>
      <p><strong>Job type:</strong> ${escapeHtml(categoryLabel[record.category] || record.category)}</p>
      ${record.description ? `<p><strong>Description:</strong><br>${escapeHtml(record.description)}</p>` : ''}
      ${record.pit_configuration ? formatPitConfiguration(record.pit_configuration) : ''}
      ${record.budget_range ? `<p><strong>Budget range:</strong> ${escapeHtml(record.budget_range)}</p>` : ''}
      ${record.timeline ? `<p><strong>Timeline:</strong> ${escapeHtml(record.timeline)}</p>` : ''}
      ${photoCount ? `<p><strong>Photos:</strong> ${photoCount} attached below.</p>` : ''}
      ${voiceNoteLine(record)}
      <p style="color:#5b6b7a;font-size:0.85rem;">Already added to the shop board's Intake column automatically — no approval step needed.</p>
    `,
  };
}

// Commercial "Request a Maintenance Agreement" -- a separate lead type
// from clrwf_quote_requests (see schema.sql), so it's flagged distinctly
// here too rather than reusing the quote-request formatter.
function formatClrwfMaintenanceAgreementRequest(record: Record<string, any>) {
  return {
    subject: `New Maintenance Agreement Inquiry — ${record.business_name}`,
    html: `
      <h2>New Maintenance Agreement Inquiry — C. L. Rainford Welding &amp; Fabrication</h2>
      <p><strong>Business:</strong> ${escapeHtml(record.business_name)}</p>
      <p><strong>Contact:</strong> ${escapeHtml(record.contact_name)} (${escapeHtml(record.email)}${record.phone ? ', ' + escapeHtml(record.phone) : ''})</p>
      ${record.property_description ? `<p><strong>Property/equipment:</strong><br>${escapeHtml(record.property_description)}</p>` : ''}
      ${record.service_needs ? `<p><strong>Service needs:</strong><br>${escapeHtml(record.service_needs)}</p>` : ''}
      ${record.message ? `<p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>` : ''}
      ${voiceNoteLine(record)}
      <p style="color:#5b6b7a;font-size:0.85rem;">Recurring commercial lead — track separately from one-off quote requests.</p>
    `,
  };
}

function formatClrwfContactMessage(record: Record<string, any>) {
  return {
    subject: `New CLRWF Contact Message — ${record.name}`,
    html: `
      <h2>New Contact Message — C. L. Rainford Welding &amp; Fabrication</h2>
      <p><strong>From:</strong> ${escapeHtml(record.name)} (${escapeHtml(record.email)})</p>
      <p><strong>Message:</strong><br>${escapeHtml(record.message)}</p>
      ${voiceNoteLine(record)}
    `,
  };
}

function formatClrwfJobApplication(record: Record<string, any>) {
  return {
    subject: `New Job Application — ${record.full_name} (${record.position})`,
    html: `
      <h2>New Job Application — C. L. Rainford Welding &amp; Fabrication</h2>
      <p><strong>Position:</strong> ${escapeHtml(record.position)}</p>
      <p><strong>From:</strong> ${escapeHtml(record.full_name)} (${escapeHtml(record.email)}${record.phone ? ', ' + escapeHtml(record.phone) : ''})</p>
      ${record.cover_letter ? `<p><strong>Why they're interested:</strong><br>${escapeHtml(record.cover_letter)}</p>` : ''}
      ${record.resume_path ? `<p><strong>Resume:</strong> attached below.</p>` : '<p><strong>Resume:</strong> not provided.</p>'}
      ${voiceNoteLine(record)}
      <p style="color:#5b6b7a;font-size:0.85rem;">Review and update status from the Contracts CRM tab.</p>
    `,
  };
}

// BIOS102 (/BIOS102/) magic-link sign-in -- see schema.sql's
// bios102_login_links section. record.id is the unguessable token; clicking
// this link is what actually activates it (bios102_verify_login_link only
// activates a 'pending' row within its expires_at window, or re-confirms an
// already-'active' one), so this email is the entire login step.
function formatBios102LoginLink(record: Record<string, any>) {
  const verifyUrl = `https://selassiefest.com/BIOS102/verify.html?token=${encodeURIComponent(record.id)}`;
  return {
    subject: `Your BIOS102 sign-in link`,
    html: `
      <h2>Sign in to BIOS102 Lab Companion</h2>
      <p>Click below to sign in and get back to your organism characteristics tables.</p>
      <p style="margin:20px 0;"><a href="${verifyUrl}" style="background:#3fae74;color:#08130d;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Sign in to BIOS102</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${verifyUrl}</p>
      <p style="margin:20px 0 6px;">Or copy this code and paste it on the <a href="https://selassiefest.com/BIOS102/index.html">sign-in page</a>:</p>
      <p style="margin:0;padding:10px 12px;border:1px solid #ccc;border-radius:8px;background:#f4f4f4;color:#111;font-family:Consolas,monospace;font-size:1rem;display:inline-block;user-select:all;">${record.id}</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">The link and code sign in as you, so don't forward this email. If you didn't request this, you can safely ignore it.</p>
    `,
  };
}

// BBPAC Opportunity Tracker (/bbpac/organization/opportunity-tracker.html)
// magic-link sign-in -- see schema.sql's bbpac_tracker_login_links section.
// Same shape as BIOS102's login link above: record.id is the token, and
// clicking this link is the entire sign-in step.
function formatBbpacTrackerLoginLink(record: Record<string, any>) {
  const verifyUrl = `https://selassiefest.com/bbpac/organization/opportunity-tracker.html?token=${encodeURIComponent(record.id)}`;
  return {
    subject: `Your Bongo Beach PAC Opportunity Tracker sign-in link`,
    html: `
      <h2>Sign in to the Opportunity Tracker</h2>
      <p>Click below to sign in and log what you've done toward getting an application submitted.</p>
      <p style="margin:20px 0;"><a href="${verifyUrl}" style="background:#A6331A;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Sign in to the Tracker</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${verifyUrl}</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't request this, you can safely ignore this email.</p>
    `,
  };
}

// Full Spectrum Partner Tracker magic-link sign-in -- see
// supabase/full-spectrum-partners.sql.
function formatFsPartnerLoginLink(record: Record<string, any>) {
  const verifyUrl = `https://selassiefest.com/full-spectrum/partners.html?token=${encodeURIComponent(record.id)}`;
  return {
    subject: `Your Full Spectrum Partner Tracker sign-in link`,
    html: `
      <h2>Sign in to the Partner Tracker</h2>
      <p>Click below to sign in to the Full Spectrum at Rainbow Beach partner tracker.</p>
      <p style="margin:20px 0;"><a href="${verifyUrl}" style="background:#2F3DB5;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Sign in to the Tracker</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${verifyUrl}</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't request this, you can safely ignore this email.</p>
    `,
  };
}

// Full Spectrum pitch-page answers (/partner/?k=...) -- see
// supabase/full-spectrum-pitch-pages.sql.
function formatFsPartnerResponse(record: Record<string, any>) {
  const label = record.decision === 'yes' ? 'YES, count us in' : record.decision === 'call_me' ? 'Call me, I have questions' : 'Not right now';
  const biz = record.partner_name || 'A partner';
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  const picks = Array.isArray(record.selections) ? record.selections.slice(0, 40) : [];
  const pickList = picks.length
    ? `<h3 style="margin:16px 0 4px;">What they chose</h3><ul>${picks.map((s: any) => `<li>${escapeHtml(s && s.label ? s.label : s && s.id)} &times; ${escapeHtml(s && s.qty != null ? s.qty : 1)}${s && s.tier ? ' &mdash; ' + escapeHtml(s.tier === 'sponsor' ? '100% sponsored' : s.tier === 'rw' ? 'Rainbow Wednesday price' : 'regular price') + (s.regular ? ', regular $' + escapeHtml(s.regular) : '') + (s.tier === 'rw' && s.rw ? ', RW $' + escapeHtml(s.rw) : '') : ''}</li>`).join('')}</ul>`
    : '';
  return {
    subject: `${record.decision === 'yes' ? 'YES' : record.decision === 'call_me' ? 'Call back' : 'Not now'}: ${biz} answered your Full Spectrum pitch`,
    html: `
      <h2>${escapeHtml(biz)}: ${escapeHtml(label)}</h2>
      ${pickList}
      <table style="border-collapse:collapse;">${row('Name', record.contact_name)}${row('Title', record.contact_title)}${row('Phone', record.phone)}${row('Email', record.email)}${row('Message', record.message)}</table>
      <p style="margin-top:18px;">It's logged on the partner, and their contact details were added. <a href="https://selassiefest.com/full-spectrum/partners.html">Open the Partner Tracker</a></p>
    `,
  };
}

// Rainbow DJ Lab guest DJ invitation answer -- see supabase/fs-guest-djs.sql.
function formatFsGuestDjResponse(record: Record<string, any>) {
  const MISSIONS = ["Meet the Machine","Build Your Crate","Beats, Bars and Phrases","Mix on the One","Tempo with the Lights On","Beatmatch by Ear","The Three Knobs","Make a Third Song","Hot Cues and Loops","Word Flip","Theme Clash Lab","Mic, MC and Live Lab","Build Your Set","Rainbow Showcase"];
  const who = record.dj_name || 'A guest DJ';
  const label = record.decision === 'yes' ? 'YES' : record.decision === 'maybe' ? 'MAYBE' : 'NO';
  const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 20).map((x) => escapeHtml(x)).join(', ') : '');
  const missions = Array.isArray(record.missions) ? record.missions.slice(0, 14).map((m: any, i: number) => (i + 1) + '. Mission ' + escapeHtml(m) + ' ' + escapeHtml(MISSIONS[Number(m) - 1] || '')).join('<br>') : '';
  const row = (k: string, v: unknown) => (v ? '<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top;">' + k + '</td><td style="padding:4px 0;">' + v + '</td></tr>' : '');
  return {
    subject: label + ': ' + who + ' answered the Rainbow DJ Lab guest invitation',
    html: '<h2>' + escapeHtml(who) + ': ' + label + '</h2><table style="border-collapse:collapse;">' +
      row('Missions', missions) + row('Sounds', list(record.sounds)) + row('Months', list(record.months)) +
      row('How often', escapeHtml(record.frequency || '')) + row('Age group', escapeHtml(record.age_group || '')) +
      row('Name', escapeHtml(record.contact_name || '')) + row('Email', escapeHtml(record.email || '')) + row('Phone', escapeHtml(record.phone || '')) + row('Message', escapeHtml(record.message || '')) +
      '</table><p style="margin-top:18px;"><a href="https://selassiefest.com/full-spectrum/guest-djs.html">Open the Guest DJ tracker</a></p>',
  };
}

// Full Spectrum cash gift paid by card on a partner page -- see
// supabase/fs-partner-pay.sql.
function formatFsPartnerGift(record: Record<string, any>) {
  const biz = record.partner_name || 'A partner';
  const amt = Number(record.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return {
    subject: `GIFT $${amt}: ${biz} paid on their Full Spectrum page`,
    html: `
      <h2>${escapeHtml(biz)} gave $${escapeHtml(amt)}</h2>
      <p>${escapeHtml(record.summary || '')}</p>
      <p>Paid by card through Stripe${record.email ? ' (receipt to ' + escapeHtml(record.email) + ')' : ''}. It is logged on the partner as confirmed. <a href="https://selassiefest.com/full-spectrum/partners.html">Open the Partner Tracker</a></p>
    `,
  };
}

// Partner flyer: logo/sizes sent or proof approved on a partner page -- see supabase/fs-partner-flyers.sql.
function formatFsPartnerFlyer(record: Record<string, any>) {
  const biz = record.partner_name || 'A partner';
  const what = record.kind === 'logo' ? 'sent their logo and sizes' : record.kind === 'approved' ? 'approved their flyer' : 'asked for flyer changes';
  return {
    subject: `FLYER: ${biz} ${what}`,
    html: `
      <h2>${escapeHtml(biz)} ${escapeHtml(what)}</h2>
      <p>${escapeHtml(record.summary || '')}</p>
      <p><a href="https://selassiefest.com/full-spectrum/partners.html">Open the Partner Tracker</a> &middot; <a href="https://selassiefest.com/partner/?k=${encodeURIComponent(record.pitch_key || '')}">Their page</a></p>
    `,
  };
}

// Live Reggae Rotation (/live-reggae/) -- see supabase/live-reggae-rotation.sql.
function formatLrLoginLink(record: Record<string, any>) {
  const verifyUrl = `https://selassiefest.com/live-reggae/rotation.html?token=${encodeURIComponent(record.id)}`;
  return {
    subject: `Your Live Reggae Rotation sign-in link`,
    html: `
      <h2>Sign in to the Rotation board</h2>
      <p>Click below to sign in to the Live Reggae Rotation booking board.</p>
      <p style="margin:20px 0;"><a href="${verifyUrl}" style="background:#1F7A3E;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Sign in</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${verifyUrl}</p>
      <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't request this, you can safely ignore this email.</p>
    `,
  };
}

function formatLrVenueResponse(record: Record<string, any>) {
  const label = record.decision === 'book_trial' ? 'Book a trial night' : record.decision === 'call_me' ? 'Call me' : 'Not right now';
  const venue = record.venue_name || 'A venue';
  const deal = record.deal_pref === 'flat' ? '$1,200 flat' : record.deal_pref === 'deal' ? 'Wants to work a deal' : record.deal_pref === 'talk' ? 'Wants to talk it through' : '';
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `${record.decision === 'book_trial' ? 'TRIAL NIGHT' : record.decision === 'call_me' ? 'Call back' : 'Not now'}: ${venue} answered the live reggae pitch`,
    html: `
      <h2>${escapeHtml(venue)}: ${escapeHtml(label)}</h2>
      <table style="border-collapse:collapse;">${row('Name', record.contact_name)}${row('Title', record.contact_title)}${row('Phone', record.phone)}${row('Email', record.email)}${row('City / area', record.city)}${row('Night', record.preferred_night)}${row('How often', record.cadence)}${row('Deal', deal)}${row('Message', record.message)}</table>
      <p style="margin-top:18px;">It's logged on the venue${record.pitch_key ? '' : ' (added as a new venue)'}. <a href="https://selassiefest.com/live-reggae/rotation.html">Open the Rotation board</a></p>
    `,
  };
}

// Marley show pitch answers (/live-reggae/marley/) -- see supabase/lr-show-pitches.sql.
function formatLrShowResponse(record: Record<string, any>) {
  const label = record.decision === 'host_feb6' ? 'Host it Feb 6, 2027' : record.decision === 'other_date' ? 'Talk about another date' : 'Not right now';
  const venue = record.venue_name || 'A club';
  const deal = record.deal_pref === 'flat' ? 'Flat fee' : record.deal_pref === 'deal' ? 'Door / bar deal' : record.deal_pref === 'talk' ? 'Wants to talk it through' : '';
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `${record.decision === 'host_feb6' ? 'FEB 6' : record.decision === 'other_date' ? 'Other date' : 'Not now'}: ${venue} answered the Bob Marley show pitch`,
    html: `
      <h2>${escapeHtml(venue)}: ${escapeHtml(label)}</h2>
      <p>Bob Marley: Live Forever (Jay RebL with Ifficial Reggae Movement)</p>
      <table style="border-collapse:collapse;">${row('Name', record.contact_name)}${row('Title', record.contact_title)}${row('Phone', record.phone)}${row('Email', record.email)}${row('City / area', record.city)}${row('Date wanted', record.date_wish)}${row('Deal', deal)}${row('Message', record.message)}</table>
      <p style="margin-top:18px;">It's logged on the club${record.pitch_key ? '' : ' (added as a new club)'}. <a href="https://selassiefest.com/live-reggae/rotation.html">Open the Rotation board</a></p>
    `,
  };
}

// Marley souvenir pass pledges and RSVPs (/main-stage/marley/) -- see supabase/marley-souvenir-pledges.sql.
const MARLEY_EVENT = {
  title: 'Bob Marley: Live Forever at SelassieFest 2027',
  place: 'Rainbow Beach, 3111 E. 77th St., Chicago, IL 60649',
  details: 'Bob Marley: Live Forever, at 7:30 PM on the SelassieFest Main Stage. Free admission. https://selassiefest.com/main-stage/marley/',
};
function marleyCalendarLinks(): string {
  const q = encodeURIComponent;
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${q(MARLEY_EVENT.title)}&dates=20270725T003000Z/20270725T020000Z&details=${q(MARLEY_EVENT.details)}&location=${q(MARLEY_EVENT.place)}`;
  const outlook = `https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=${q(MARLEY_EVENT.title)}&startdt=2027-07-25T00%3A30%3A00Z&enddt=2027-07-25T02%3A00%3A00Z&body=${q(MARLEY_EVENT.details)}&location=${q(MARLEY_EVENT.place)}`;
  const ics = 'https://selassiefest.com/main-stage/marley/marley-live-forever-2027-07-24.ics';
  return `<p style="margin:18px 0;">Add it to your calendar: <a href="${google}">Google</a> &middot; <a href="${outlook}">Outlook</a> &middot; <a href="${ics}">Apple and other calendars</a></p>`;
}
const MARLEY_SIGN = `<p style="margin-top:22px;">Thank you,<br>Stephen Henry<br>President, Ras Tafari Inc.<br>(872) 255-9333 | stephen@selassiefest.com</p><p style="color:#888;font-size:0.85rem;">Ras Tafari Inc. | 501(c)(3) | EIN 42-3036705</p>`;
function marleyFirst(record: Record<string, any>) {
  return String(record.full_name || '').trim().split(/\s+/)[0] || '';
}
function marleyMoney(n: unknown) {
  const v = Number(n);
  return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
}
function formatMarleyPledgeStaff(record: Record<string, any>) {
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `Souvenir level ${marleyMoney(record.pledge_amount)} confirmed by ${record.full_name || 'a visitor'}`,
    html: `
      <h2>Confirmed Marley souvenir pass level: ${escapeHtml(marleyMoney(record.pledge_amount))}</h2>
      <table style="border-collapse:collapse;">${row('Name', record.full_name)}${row('Email', record.email)}${row('Phone', record.phone)}${row('Note', record.note)}${row('Delivery', record.fulfillment === 'ship' ? 'SHIP (supporter pays shipping)' : 'Pickup at the festival')}${row('Ship to', record.ship_address)}</table>
      <p style="margin-top:18px;">Support level from $20, nothing charged online. Pickup at the festival, Saturday, July 24, 2027, or ship at the supporter's cost. Manage passes in the staff tracker.</p>
    `,
  };
}
function marleyConfirmUrl(record: Record<string, any>) {
  return `https://selassiefest.com/main-stage/marley/?confirm=${encodeURIComponent(record.confirm_token)}`;
}
// Sent on insert (status 'pending'): the only email a typed-in address gets until its owner clicks the link.
// Sent on confirm (status 'pledged'): the reservation with calendar links.
function formatMarleyPledgeConfirm(record: Record<string, any>) {
  const name = marleyFirst(record);
  if (record.status === 'pending') {
    return {
      subject: 'Confirm your Bob Marley: Live Forever souvenir pass',
      html: `
      <p>Greetings${name ? ' ' + escapeHtml(name) : ''},</p>
      <p>You chose the <strong>${escapeHtml(marleyMoney(record.pledge_amount))}</strong> support level for a Bob Marley: Live Forever souvenir pass at SelassieFest 2027. Every level gets the same pass, and your level is a contribution to Ras Tafari Inc.</p>
      <p style="margin:20px 0;"><a href="${marleyConfirmUrl(record)}" style="background:#EDBB2E;color:#111;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Confirm my support level</a></p>
      <p>Your pass is held once you confirm, and the link works for 48 hours. Nothing is charged online: you give your chosen level when you pick up the pass at the festival${record.fulfillment === 'ship' ? ' (you asked us to ship it, so we will email you the shipping cost first)' : ''}.</p>
      <p style="color:#888;font-size:0.85rem;">If you did not ask for this, ignore this email and nothing happens.</p>
      ${MARLEY_SIGN}
    `,
    };
  }
  return {
    subject: 'Your Bob Marley: Live Forever souvenir pass is reserved',
    html: `
      <p>Greetings${name ? ' ' + escapeHtml(name) : ''},</p>
      <p>Your souvenir pass is reserved at the <strong>${escapeHtml(marleyMoney(record.pledge_amount))}</strong> support level. Nothing was charged online: ${record.fulfillment === 'ship' ? 'we will email you the shipping cost and timing, and you give the level you chose.' : 'you pick up your pass at SelassieFest and give the level you chose.'}</p>
      <p><strong>Saturday, July 24, 2027, 7:30 PM</strong><br>Rainbow Beach, 3111 E. 77th St., Chicago. Admission to the festival is free.</p>
      <p>Bob Marley: Live Forever starts at 7:30 PM on the Main Stage. Pick up your pass at the pickup table at the Main Stage. It is held for you until 8:00 PM; after that, an unclaimed pass goes to the next person waiting.</p>
      <p><strong>Give your level any time before pickup, or at the table.</strong> Ahead of time, you can use <a href="https://www.paypal.com/ncp/payment/QQVTBY2HLGKZW">PayPal</a>, <a href="https://cash.app/$RasTafariInc">Cash App</a> (<strong>$RasTafariInc</strong>) or Zelle (send to <strong>selassiefest@gmail.com</strong>). Please put &ldquo;Marley pass&rdquo; and your name in the note so we can match it to your pass. Your level is a contribution to Ras Tafari Inc.</p>
      ${marleyCalendarLinks()}
      <p>See the <a href="https://selassiefest.com/main-stage/marley/">Bob Marley: Live Forever page</a> for the full setlist and lineup.</p>
      ${MARLEY_SIGN}
    `,
  };
}
function formatMarleyRsvpStaff(record: Record<string, any>) {
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `Marley RSVP: ${record.full_name || 'a visitor'} (${record.party_size || 1})`,
    html: `
      <h2>New RSVP for Bob Marley: Live Forever</h2>
      <table style="border-collapse:collapse;">${row('Name', record.full_name)}${row('Email', record.email)}${row('People', record.party_size)}${row('Note', record.note)}</table>
    `,
  };
}
function formatMarleyRsvpConfirm(record: Record<string, any>) {
  const name = marleyFirst(record);
  const n = Number(record.party_size) || 1;
  if (record.status === 'pending') {
    return {
      subject: 'Confirm your RSVP: Bob Marley: Live Forever at SelassieFest',
      html: `
      <p>Greetings${name ? ' ' + escapeHtml(name) : ''},</p>
      <p>You asked to RSVP for <strong>${n} ${n === 1 ? 'person' : 'people'}</strong> at Bob Marley: Live Forever, Saturday, July 24, 2027, 7:30 PM, Rainbow Beach.</p>
      <p style="margin:20px 0;"><a href="${marleyConfirmUrl(record)}" style="background:#EDBB2E;color:#111;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Confirm my RSVP</a></p>
      <p>The link works for 48 hours.</p>
      <p style="color:#888;font-size:0.85rem;">If you did not ask for this, ignore this email and nothing happens.</p>
      ${MARLEY_SIGN}
    `,
    };
  }
  return {
    subject: "You're on the list: Bob Marley: Live Forever at SelassieFest",
    html: `
      <p>Greetings${name ? ' ' + escapeHtml(name) : ''},</p>
      <p>We have you down for <strong>${n} ${n === 1 ? 'person' : 'people'}</strong> at Bob Marley: Live Forever, on the Main Stage at sunset.</p>
      <p><strong>Saturday, July 24, 2027, 7:30 PM</strong><br>Rainbow Beach, 3111 E. 77th St., Chicago. Free for everyone.</p>
      ${marleyCalendarLinks()}
      <p>Come in denim on denim for Bob, or the I Threes look: prints and head wraps. More on the <a href="https://selassiefest.com/main-stage/marley/">Bob Marley: Live Forever page</a>.</p>
      ${MARLEY_SIGN}
    `,
  };
}

// In-kind offers from /full-spectrum/founding-circle/#items -- see supabase/fs-gifts.sql.
function formatFsInkindOffer(record: Record<string, any>) {
  const row = (k: string, v: unknown) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  const what = record.items || record.description || 'an item';
  return {
    subject: `Full Spectrum in-kind offer: ${what} from ${record.donor_name || 'a supporter'}`,
    html: `
      <h2>New in-kind offer</h2>
      <table style="border-collapse:collapse;">${row('Items', record.items)}${row('Description', record.description)}${row('Condition', record.condition)}${row('Delivery', record.delivery)}${row('Their value estimate', record.value_estimate)}${row('Name', record.donor_name)}${row('Email', record.donor_email)}${row('Phone', record.donor_phone)}${row('Introduced by', record.introduced_by)}</table>
      <p style="margin-top:18px;">Reply to confirm what we can use. Track it on the <a href="https://selassiefest.com/full-spectrum/partners.html">Gifts tab</a>.</p>
    `,
  };
}

// Meeting agenda answers (e.g. /rti/night-out/livingston/) -- see supabase/noitp-agenda-answers.sql.
function formatNoitpAgendaAnswers(record: Record<string, any>) {
  const who = record.respondent_name || 'Someone';
  const answers = Array.isArray(record.answers) ? record.answers : [];
  const extra = record.extra && typeof record.extra === 'object' ? record.extra : {};
  const para = (v: unknown) => escapeHtml(v).replace(/\n/g, '<br>');
  let section = '';
  let body = '';
  for (const a of answers) {
    if (a.section !== section) {
      section = a.section;
      body += `<h3 style="margin:22px 0 6px;color:#17604a;">${escapeHtml(section)}</h3>`;
    }
    body += `<p style="margin:10px 0 2px;color:#555;"><b>${escapeHtml(a.question)}</b></p><p style="margin:0 0 8px;">${para(a.answer)}</p>`;
  }
  const extraRows = Object.entries(extra)
    .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '')
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top;">${escapeHtml(k)}</td><td style="padding:4px 0;">${para(v)}</td></tr>`)
    .join('');
  return {
    subject: `Agenda answers from ${who} (${answers.length} answered${record.part_label && record.part_label !== '1 of 1' ? ', part ' + record.part_label : ''})`,
    html: `
      <h2>${escapeHtml(who)} sent answers on the meeting agenda</h2>
      <p>${record.respondent_contact ? 'Contact: ' + escapeHtml(record.respondent_contact) + '<br>' : ''}Agenda: ${escapeHtml(record.agenda_key)}${record.part_label ? ' &middot; part ' + escapeHtml(record.part_label) : ''}${record.source_page ? '<br><a href="' + escapeHtml(record.source_page) + '">' + escapeHtml(record.source_page) + '</a>' : ''}</p>
      ${body || '<p>No question answers in this send.</p>'}
      ${extraRows ? `<h3 style="margin:22px 0 6px;color:#17604a;">Other fields filled in</h3><table style="border-collapse:collapse;">${extraRows}</table>` : ''}
    `,
  };
}

// Rainbow DJ Lab (/dj-lab/) -- see supabase/dj-lab.sql.
function formatDjlabCoachLoginLink(record: Record<string, any>) {
  const url = `https://selassiefest.com/dj-lab/live/?coach_token=${encodeURIComponent(record.id)}#coach`;
  return {
    subject: `Your Rainbow DJ Lab coach sign-in link`,
    html: `
      <h2>Sign in to coach the Rainbow DJ Lab</h2>
      <p>This link signs you in as a coach on this device. It works for 30 minutes.</p>
      <p style="margin:20px 0;"><a href="${url}" style="background:#2F3DB5;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Coach sign-in</a></p>
      <p style="font-size:0.85rem;color:#888;">Or copy this link: ${url}</p>
    `,
  };
}

function djlabKidName(record: Record<string, any>) {
  const li = String(record.kid_last_initial || '').trim().charAt(0).toUpperCase();
  return `${record.kid_first_name || ''}${li ? ' ' + li + '.' : ''}`.trim();
}

function formatDjlabRegistration(record: Record<string, any>) {
  const row = (k: string, v: unknown) => (v !== null && v !== undefined && v !== '' ? `<tr><td style="padding:4px 12px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `DJ Lab ${(record.details || {}).interest_only ? 'interest list' : 'registration'}: ${djlabKidName(record)} (${record.cohort_code || 'no class code'})`,
    html: `
      <h2>New Rainbow DJ Lab registration</h2>
      <table style="border-collapse:collapse;">
        ${row('Kid', djlabKidName(record))}${row('Age', record.kid_age)}${row('Class code', record.cohort_code)}
        ${row('Guardian', record.guardian_name)}${row('Email', record.guardian_email)}${row('Phone', record.guardian_phone)}
        ${row('Emergency contacts given', record.emergency_contact ? 'Yes' : 'No')}${row('Accommodations note', record.accommodations ? 'Yes (see coach roster)' : 'No')}
        ${row('Allergy listed', (record.details || {}).allergies && !/^none$/i.test((record.details || {}).allergies) ? 'Yes (see coach roster)' : 'No')}${row('Epinephrine auto-injector', (record.details || {}).epinephrine ? 'Yes (see coach roster)' : 'No')}${row('Medical note', (record.details || {}).medical ? 'Yes (see coach roster)' : 'No')}${row('Authorized pickup adults', String(((record.details || {}).pickup || []).length))}${row('May sign out alone', (record.details || {}).self_signout ? 'YES (written permission)' : 'No')}${row('Custody note', (record.details || {}).custody_note ? 'YES (see coach roster)' : 'No')}${row('Consent', record.consent ? 'Yes' : 'No')}${row('Photo/video consent', record.photo_consent ? 'Yes' : 'No')}${row('Session recap emails', record.recap_opt_in ? 'Yes' : 'No')}
      </table>
      <p style="margin-top:16px;">Approve them onto a station from the Coach tab: <a href="https://selassiefest.com/dj-lab/live/#coach">Rainbow DJ Lab</a></p>
    `,
  };
}

function formatDjlabRegistrationConfirmation(record: Record<string, any>) {
  const kid = escapeHtml(record.kid_first_name || 'your child');
  if ((record.details || {}).interest_only) {
    return {
      subject: `You're on the Rainbow DJ Lab interest list`,
      html: `
        <h2>Thank you, ${escapeHtml(record.guardian_name || '')}!</h2>
        <p>${kid} is on the interest list for the free Rainbow DJ Lab, a <b>proposed</b> program of Ras Tafari Inc. at Rainbow Beach Park.</p>
        <p><b>This is not enrollment.</b> The Chicago Park District approved our Rainbow Beach Park partnership on December 3, 2026, but the written agreement is not signed yet, funding is still being sought, and no dates are set. When the agreement is signed and every item on our <a href="https://selassiefest.com/dj-lab/governance/">launch checklist</a> is complete, we'll invite you to finish registration (health, pickup and permissions). If the Lab hasn't started within 12 months, we'll delete your information.</p>
        <p>Meanwhile you can read how the Lab will work, including safety, pickup and privacy, at <a href="https://selassiefest.com/dj-lab/">selassiefest.com/dj-lab</a>.</p>
        <p>Questions, or want off the list? Reply to this email or call Stephen Henry at 872-255-9333.</p>
        <p style="color:#888;font-size:0.85rem;">Rainbow DJ Lab &middot; Ras Tafari Inc., a 501(c)(3) nonprofit</p>
      `,
    };
  }
  return {
    subject: `${record.kid_first_name || 'Your child'} is registered for the Rainbow DJ Lab`,
    html: `
      <h2>Thank you, ${escapeHtml(record.guardian_name || '')}!</h2>
      <p>We received ${kid}'s registration for the free Rainbow DJ Lab at Rainbow Beach Park, part of Full Spectrum at Rainbow Beach.</p>
      <p>A coach will confirm ${kid}'s spot and station. ${record.recap_opt_in ? `After each class you'll get a short recap by email: today's mission, how ${kid} rated their progress, the coach's note, and one question to ask at dinner.` : ''}</p>
      <p>During class you can follow along live at <a href="https://selassiefest.com/dj-lab/live/#parent">selassiefest.com/dj-lab/live</a> with the class code. Everything about safety, pickup and privacy is at <a href="https://selassiefest.com/dj-lab/">selassiefest.com/dj-lab</a>.</p>
      <p>Questions? Call Stephen Henry at 872-255-9333 or reply to this email.</p>
      <p style="color:#888;font-size:0.85rem;">Rainbow DJ Lab &middot; Full Spectrum at Rainbow Beach &middot; Ras Tafari Inc., a 501(c)(3) nonprofit</p>
    `,
  };
}

function formatDjlabSignout(record: Record<string, any>) {
  const kid = escapeHtml(String(record.kid_name || 'Your child').split(' ')[0]);
  const at = new Date(record.created_at || Date.now()).toLocaleString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', weekday: 'short', month: 'short', day: 'numeric' });
  const who = record.self_signout ? `${kid} signed out to go home on their own, as you authorized in writing.`
    : `${kid} was picked up by <b>${escapeHtml(record.picked_up_by)}</b>${record.relationship ? ' (' + escapeHtml(record.relationship) + ')' : ''}. Photo ID was checked.`;
  return {
    subject: `${String(record.kid_name || 'Your child').split(' ')[0]} was signed out of the Rainbow DJ Lab`,
    html: `
      <h2>Signed out: ${at}</h2>
      <p>${who}</p>
      <p>Recorded by ${escapeHtml(record.coach_name || 'the coach')} on the Lab's sign-out log.</p>
      <p style="background:#FBE4E2;padding:10px 12px;border-radius:8px;"><b>If this wasn't expected, call Stephen Henry right away at 872-255-9333.</b> In an emergency, call 911.</p>
      <p style="color:#888;font-size:0.85rem;">Rainbow DJ Lab &middot; Ras Tafari Inc. You get this email every time your child is signed out.</p>
    `,
  };
}

function formatDjlabIncident(record: Record<string, any>) {
  const kinds: Record<string, string> = { injury: 'Injury', illness: 'Illness', allergic_reaction: 'Allergic reaction', behavior: 'Behavior',
    peer_harm: 'Peer harm', safeguarding: 'Safeguarding concern', lost_child: 'Lost child', pickup: 'Pickup issue', other: 'Other' };
  const row = (k: string, v: unknown) => (v !== null && v !== undefined && v !== '' ? `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>` : '');
  return {
    subject: `DJ Lab incident: ${kinds[record.kind] || record.kind}${record.kid_name ? ' (' + record.kid_name + ')' : ''}`,
    html: `
      <h2>Incident logged: ${escapeHtml(kinds[record.kind] || record.kind)}</h2>
      <table style="border-collapse:collapse;">${row('Class', record.cohort_name)}${row('Session', record.unit)}${row('Child', record.kid_name)}
        ${row('What happened', record.what_happened)}${row('Action taken', record.action_taken)}
        ${row('Parent notified', record.parent_notified ? 'Yes' : 'NOT YET')}${row('911 called', record.called_911 ? 'Yes' : 'No')}
        ${row('Logged by', record.coach_name)}${row('At', new Date(record.created_at || Date.now()).toLocaleString('en-US', { timeZone: 'America/Chicago' }))}</table>
      <p style="margin-top:14px;">Policy: parent phone call the same day, written report within 24 hours, internal review within 7 days. Suspected abuse or neglect goes to the DCFS Hotline, 1-800-25-ABUSE, by the mandated reporter directly.</p>
    `,
  };
}

function formatDjlabFamilyLink(record: Record<string, any>) {
  const url = `https://selassiefest.com/dj-lab/live/?f=${encodeURIComponent(record.family_key)}#parent`;
  const kid = escapeHtml(String(record.kid_name || 'your child').split(' ')[0]);
  return {
    subject: `Your private Rainbow DJ Lab link for ${String(record.kid_name || 'your child').split(' ')[0]}`,
    html: `
      <h2>${kid}'s spot is confirmed${record.cohort_name ? ' in ' + escapeHtml(record.cohort_name) : ''}</h2>
      <p>This is your family's private link to follow ${kid} during class: what's happening now, ${kid}'s station and job, the coach's notes and Passport stamps. It shows only ${kid}, never other children.</p>
      <p style="margin:20px 0;"><a href="${url}" style="background:#2F3DB5;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;">Open ${kid}'s family view</a></p>
      <p style="font-size:0.85rem;color:#888;">Please don't share this link outside your family. Lost it or think it was shared? Reply and we'll issue a new one.</p>
      <p>Before day one: <a href="https://selassiefest.com/dj-lab/journey/before-day-one.html">what to expect</a> &middot; <a href="https://selassiefest.com/dj-lab/families/handbook.html">family handbook</a> &middot; <a href="https://selassiefest.com/dj-lab/safety/arrival-signout.html">pickup rules</a>.</p>
    `,
  };
}

type Notification = {
  to: (record: Record<string, any>) => string | null | undefined;
  format: (record: Record<string, any>) => { subject: string; html: string };
  // Optional per-notification sender override -- defaults to FROM below.
  // Used by dh101_signups: Dancehall 101 is its own event brand (sibling to
  // SelassieFest under Ras Tafari Inc / TRC Events, not a sub-feature of
  // it), so its emails must not carry the "SelassieFest" display name even
  // though they still send from the same verified selassiefest.com domain.
  from?: (record: Record<string, any>) => string;
  // Optional reply-to override -- defaults to REPLY_TO below. Used by the
  // lease e-signature notifications so replies land at
  // mkepropertymanager@gmail.com instead of SelassieFest's own inbox.
  replyTo?: (record: Record<string, any>) => string;
  // Optional file attachments (Resend's {filename, content: base64} shape).
  // Only security_guard_contracts uses this so far, to attach the signed PDF
  // pulled back out of its private Storage bucket.
  attachments?: (record: Record<string, any>) => Promise<{ filename: string; content: string }[]>;
};

type TableConfig = {
  notifications: Notification[];
};

// Abuse guard for emails sent to an address a visitor typed in (10/6/2026).
// Most of these tables take a plain anon insert, so without this anyone can
// make us email anyone. Staff inboxes are never limited. The *_login_links
// tables are exempt because their insert policy already checks a roster.
// Counts come from the table itself (rows in the window, this one included);
// a table without created_at, or a failed count, lets the email through.
const STAFF_INBOXES = new Set([NOTIFY_TO, BBPAC_NOTIFY_TO, CLRWF_NOTIFY_TO, 'stephen@selassiefest.com'].map((e) => e.toLowerCase()));
const SELF_EMAIL_PER_ADDRESS_PER_DAY = 2;
const SELF_EMAIL_PER_TABLE_PER_HOUR = 10;
// Double opt-in forms (one row per address, link in the person's own inbox, unconfirmed rows expire) can
// take a real sign-up rush after a post, so they get a higher hourly ceiling than the default.
const SELF_EMAIL_PER_TABLE_PER_HOUR_OVERRIDE: Record<string, number> = { marley_souvenir_pledges: 60, marley_rsvps: 60 };

async function countRows(table: string, filter: string): Promise<number | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&${filter}`, {
    method: 'HEAD',
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Prefer: 'count=exact',
      Range: '0-0',
    },
  });
  const total = res.headers.get('content-range')?.split('/')[1];
  return res.ok && total && total !== '*' ? Number(total) : null;
}

async function selfAddressedAllowed(table: string, record: Record<string, any>, to: string): Promise<{ ok: boolean; reason?: string }> {
  if (STAFF_INBOXES.has(String(to).toLowerCase()) || table.endsWith('_login_links')) return { ok: true };
  // DJ Lab sign-outs are inserted only through a signed-in coach's RPC, never
  // by the public, and every parent must get one at the end of class (a full
  // class of 12 would trip the per-hour cap).
  if (table === 'djlab_signouts' || table === 'djlab_family_links_sent') return { ok: true };
  const column = Object.keys(record).find((k) => typeof record[k] === 'string' && record[k].toLowerCase() === String(to).toLowerCase());
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86400_000).toISOString();
  try {
    const [perTable, perAddress] = await Promise.all([
      countRows(table, `created_at=gte.${encodeURIComponent(hourAgo)}`),
      column ? countRows(table, `${column}=ilike.${encodeURIComponent(to)}&created_at=gte.${encodeURIComponent(dayAgo)}`) : null,
    ]);
    const hourlyCap = SELF_EMAIL_PER_TABLE_PER_HOUR_OVERRIDE[table] ?? SELF_EMAIL_PER_TABLE_PER_HOUR;
    if (perTable !== null && perTable > hourlyCap) return { ok: false, reason: `over ${hourlyCap} per hour` };
    if (perAddress !== null && perAddress > SELF_EMAIL_PER_ADDRESS_PER_DAY) return { ok: false, reason: `over ${SELF_EMAIL_PER_ADDRESS_PER_DAY} per address per day` };
  } catch (e) {
    console.error('notify-submission: abuse guard count failed', e);
  }
  return { ok: true };
}

const TABLE_CONFIG: Record<string, TableConfig> = {
  marketplace_preorders: { notifications: [{ to: () => NOTIFY_TO, format: formatMarketplacePreorder }] },
  volunteer_signups: { notifications: [{ to: () => NOTIFY_TO, format: formatVolunteerSignup }] },
  sponsor_inquiries: { notifications: [{ to: () => NOTIFY_TO, format: formatSponsorInquiry }] },
  camp_registrations: { notifications: [{ to: () => NOTIFY_TO, format: formatCampRegistration }] },
  vendor_applications: { notifications: [{ to: () => NOTIFY_TO, format: formatVendorApplication }] },
  plates_for_purpose_responses: {
    notifications: [
      { to: () => 'stephen@selassiefest.com', format: formatPlatesForPurposeResponse },
      {
        to: (record) => (record.decision === 'yes' ? record.email : null),
        format: formatPlatesForPurposeConfirmation,
        attachments: async (record) => {
          const badgePath = await fetchRestaurantBadgePath(record.restaurant_slug);
          if (!badgePath) return [];
          return [
            {
              filename: `Plates-for-Purpose-Partner-Badge-${record.restaurant_slug}.jpg`,
              content: await fetchStorageObjectAsBase64('plates-for-purpose-badges', badgePath),
            },
          ];
        },
      },
    ],
  },
  stripe_donations: { notifications: [{ to: () => NOTIFY_TO, format: formatDonation }] },
  // No email back to the address typed in (10/6/2026): the footer form is a
  // plain anon insert, and bots were using it to send "You're on the list"
  // to strangers (Gmail dot-trick addresses, an AT&T SMS gateway, a .gov
  // inbox). The row is still saved; the on-page message is the confirmation.
  // Restore this only once signups go through a captcha-checked function.
  newsletter_subscribers: { notifications: [] },
  game_submissions: {
    notifications: [
      { to: () => NOTIFY_TO, format: formatGameSubmission },
      // Only sent if the submitter gave an email -- it's optional on this form.
      { to: (record) => record.submitter_email, format: formatGameSubmissionConfirmation },
    ],
  },
  dh101_signups: {
    notifications: [
      { to: () => NOTIFY_TO, format: formatDh101Signup },
      {
        to: (record) => record.edu_email,
        format: formatDh101VerificationEmail,
        from: () => 'Dancehall 101 <hello@selassiefest.com>',
      },
    ],
  },
  security_guard_contracts: {
    notifications: [
      {
        to: () => 'stephen@selassiefest.com',
        format: formatSecurityGuardContract,
        attachments: async (record) => [
          {
            filename: `SelassieFest-Security-Guard-Contract-${record.vendor_company_name || record.id}.pdf`,
            content: await fetchStorageObjectAsBase64('security-guard-contracts', record.pdf_path),
          },
        ],
      },
    ],
  },
  event_notify_signups: {
    notifications: [
      { to: () => NOTIFY_TO, format: formatEventNotifySignup },
      // Confirmation to the typed-in address is off for the same reason as
      // newsletter_subscribers (bot signups, 10/6/2026). The on-page message
      // confirms. Staff still get their copy above.
    ],
  },
  bios102_login_links: {
    notifications: [
      {
        to: (record) => record.email,
        format: formatBios102LoginLink,
        from: () => 'BIOS102 Lab Companion <hello@selassiefest.com>',
      },
    ],
  },
  fs_partner_responses: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatFsPartnerResponse }] },
  fs_partner_gifts: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatFsPartnerGift }] },
  fs_partner_flyer_events: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatFsPartnerFlyer }] },
  fs_guest_dj_responses: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatFsGuestDjResponse }] },
  lr_login_links: {
    notifications: [{ to: (record) => record.email, format: formatLrLoginLink, from: () => 'Live Reggae Rotation <hello@selassiefest.com>' }],
  },
  lr_venue_responses: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatLrVenueResponse }] },
  lr_show_responses: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatLrShowResponse }] },
  // Staff hear about a pledge or RSVP only once it is confirmed; the person gets the confirm link first.
  marley_souvenir_pledges: {
    notifications: [
      { to: (record) => (record.status === 'pledged' ? 'stephen@selassiefest.com' : null), format: formatMarleyPledgeStaff },
      { to: (record) => record.email, format: formatMarleyPledgeConfirm },
    ],
  },
  marley_rsvps: {
    notifications: [
      { to: (record) => (record.status === 'confirmed' ? 'stephen@selassiefest.com' : null), format: formatMarleyRsvpStaff },
      { to: (record) => record.email, format: formatMarleyRsvpConfirm },
    ],
  },
  fs_inkind_offers: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatFsInkindOffer }] },
  noitp_agenda_answers: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatNoitpAgendaAnswers }] },
  djlab_coach_login_links: {
    notifications: [{ to: (record) => record.email, format: formatDjlabCoachLoginLink, from: () => 'Rainbow DJ Lab <hello@selassiefest.com>' }],
  },
  djlab_incidents: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatDjlabIncident }] },
  djlab_family_links_sent: {
    notifications: [{ to: (record) => record.guardian_email, format: formatDjlabFamilyLink, from: () => 'Rainbow DJ Lab <hello@selassiefest.com>' }],
  },
  djlab_signouts: {
    notifications: [{ to: (record) => record.guardian_email, format: formatDjlabSignout, from: () => 'Rainbow DJ Lab <hello@selassiefest.com>' }],
  },
  djlab_registrations: {
    notifications: [
      { to: () => 'stephen@selassiefest.com', format: formatDjlabRegistration },
      { to: (record) => record.guardian_email, format: formatDjlabRegistrationConfirmation, from: () => 'Rainbow DJ Lab <hello@selassiefest.com>' },
    ],
  },
  fs_partner_login_links: {
    notifications: [
      {
        to: (record) => record.email,
        format: formatFsPartnerLoginLink,
        from: () => 'Full Spectrum at Rainbow Beach <hello@selassiefest.com>',
      },
    ],
  },
  bbpac_tracker_login_links: {
    notifications: [
      {
        to: (record) => record.email,
        format: formatBbpacTrackerLoginLink,
        from: () => 'Bongo Beach PAC <hello@selassiefest.com>',
      },
    ],
  },
  night_out_appearance_releases: {
    notifications: [
      { to: () => BBPAC_NOTIFY_TO, format: formatAppearanceReleaseStaff },
      {
        // The signer's own copy. Required for an electronic signature to hold
        // up -- the signer has to be given a record of what they agreed to.
        to: (record) => record.signer_email,
        format: formatAppearanceReleaseSignerCopy,
        from: () => 'Anatomy of a Shoreline <hello@selassiefest.com>',
        replyTo: () => BBPAC_NOTIFY_TO,
      },
    ],
  },
  yawd_waitlist: { notifications: [{ to: () => 'stephen@selassiefest.com', format: formatYawdWaitlist }] },
  yawd_tracker_login_links: {
    notifications: [
      { to: (record) => record.email, format: formatYawdTrackerLoginLink, from: () => 'Yawd Dry Goods <hello@selassiefest.com>' },
    ],
  },
  bbpac_meeting_notify: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacMeetingNotify }] },
  bbpac_volunteer_signups: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacVolunteerSignup }] },
  bbpac_membership_signups: {
    notifications: [
      { to: () => BBPAC_NOTIFY_TO, format: formatBbpacMembershipSignup },
      {
        to: (record) => record.email,
        format: formatBbpacMembershipConfirmation,
        from: () => 'Bongo Beach PAC <hello@selassiefest.com>',
      },
    ],
  },
  bbpac_sponsor_inquiries: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacSponsorInquiry }] },
  bbpac_vendor_applications: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacVendorApplication }] },
  bbpac_contact_messages: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacContactMessage }] },
  bbpac_photo_submissions: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacPhotoSubmission }] },
  bbpac_formation_section_signup_requests: { notifications: [{ to: () => BBPAC_NOTIFY_TO, format: formatBbpacSectionSignupRequest }] },
  clrwf_quote_requests: {
    notifications: [
      {
        to: () => CLRWF_NOTIFY_TO,
        format: formatClrwfQuoteRequest,
        from: () => 'C. L. Rainford Welding & Fabrication <hello@selassiefest.com>',
        // clrwf-job-photos and clrwf-voice-notes are both private buckets
        // (see schema.sql) -- base64 attachments, same pattern as
        // security_guard_contracts/lease PDFs, rather than a public link
        // that would 403.
        attachments: async (record) => {
          const paths: string[] = Array.isArray(record.photo_paths) ? record.photo_paths : [];
          const photos = await Promise.all(paths.map(async (p, i) => ({
            filename: `CLRWF-Quote-Photo-${i + 1}.${p.split('.').pop() || 'jpg'}`,
            content: await fetchStorageObjectAsBase64('clrwf-job-photos', p),
          })));
          const voiceNotes = await fetchClrwfVoiceNoteAttachments(record, 'CLRWF-Quote');
          return [...photos, ...voiceNotes];
        },
      },
    ],
  },
  clrwf_maintenance_agreement_requests: {
    notifications: [
      {
        to: () => CLRWF_NOTIFY_TO,
        format: formatClrwfMaintenanceAgreementRequest,
        from: () => 'C. L. Rainford Welding & Fabrication <hello@selassiefest.com>',
        attachments: (record) => fetchClrwfVoiceNoteAttachments(record, 'CLRWF-Maintenance'),
      },
    ],
  },
  clrwf_contact_messages: {
    notifications: [
      {
        to: () => CLRWF_NOTIFY_TO,
        format: formatClrwfContactMessage,
        from: () => 'C. L. Rainford Welding & Fabrication <hello@selassiefest.com>',
        attachments: (record) => fetchClrwfVoiceNoteAttachments(record, 'CLRWF-Contact'),
      },
    ],
  },
  clrwf_job_applications: {
    notifications: [
      {
        to: () => CLRWF_NOTIFY_TO,
        format: formatClrwfJobApplication,
        from: () => 'C. L. Rainford Welding & Fabrication <hello@selassiefest.com>',
        attachments: async (record) => {
          const resume = record.resume_path
            ? [{
                filename: `CLRWF-Application-Resume-${record.full_name || record.id}.${String(record.resume_path).split('.').pop() || 'pdf'}`,
                content: await fetchStorageObjectAsBase64('clrwf-resumes', record.resume_path),
              }]
            : [];
          const voiceNotes = await fetchClrwfVoiceNoteAttachments(record, 'CLRWF-Application');
          return [...resume, ...voiceNotes];
        },
      },
    ],
  },
};

Deno.serve(async (req: Request) => {
  if (req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 });
  }

  try {
    const payload = await req.json();
    const table: string = payload.table;
    const record = payload.record;

    const config = TABLE_CONFIG[table];
    if (!config) {
      return new Response(JSON.stringify({ skipped: true, reason: `no formatter for table ${table}` }), { status: 200 });
    }

    // Best-effort — a Resend Audience hiccup shouldn't block the
    // confirmation email itself.
    // Off with the confirmation email above (bot signups): syncing would put
    // every address a bot typed into the Broadcasts audience.
    if (table === 'newsletter_subscribers' && NEWSLETTER_AUDIENCE_SYNC) {
      try {
        await fetch(`https://api.resend.com/audiences/${NEWSLETTER_AUDIENCE_ID}/contacts`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: record.email, unsubscribed: false }),
        });
      } catch (e) {
        console.error('Resend audience sync failed:', e);
      }
    }

    // Dispatched concurrently, not sequentially -- the trigger's net.http_post
    // call into this function has a hard 5s timeout (pg_net default), and two
    // sequential Resend round-trips (each individually well under 5s) can add
    // up past that ceiling on tables with 2+ notifications, silently dropping
    // the whole webhook call (confirmed: bbpac_membership_signups' 2-email
    // config reliably timed out sequential, completed fine parallel).
    const results = await Promise.all(config.notifications.map(async (notification) => {
      const to = notification.to(record);
      if (!to) {
        return { skipped: true, reason: 'no recipient email on record' };
      }
      const guard = await selfAddressedAllowed(table, record, to);
      if (!guard.ok) {
        console.warn(`notify-submission: held email to typed-in address (${table}): ${guard.reason}`);
        return { skipped: true, reason: guard.reason };
      }

      const { subject, html } = notification.format(record);
      const from = notification.from ? notification.from(record) : FROM;
      const replyTo = notification.replyTo ? notification.replyTo(record) : REPLY_TO;
      const attachments = notification.attachments ? await notification.attachments(record) : undefined;
      const cc = ccFor(table, to);

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from, to, ...(cc ? { cc } : {}), reply_to: replyTo, subject, html, ...(attachments ? { attachments } : {}) }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error('Resend send failed:', resendRes.status, errText);
        return { error: errText };
      }
      return { sent: true, to };
    }));

    const anySent = results.some((r) => r.sent);
    const anyError = results.some((r) => r.error);
    return new Response(JSON.stringify({ results }), { status: anySent || !anyError ? 200 : 502 });
  } catch (e) {
    console.error('notify-submission error:', e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
