// Google Apps Script for the selassiefest Gmail account: every 30 minutes, add each new booking
// email's sender to the artist request line (main-stage/book/). Set ARTIST_INTAKE_SECRET under
// Project Settings > Script properties; it is never written in this file.
const ENDPOINT = 'https://xdjbgcqaynnzykrglgnf.supabase.co/functions/v1/artist-portal';
const QUERY = 'in:anywhere newer_than:2d -from:me (EPK OR "press kit" OR "booking inquiry" OR "perform at" OR "performing at" OR "SelassieFest 2027")';
const OURS = /@selassiefest\.com$|^(selassiefest|rastafari501c3|jamaicanstevie87)@gmail\.com$/i;

function intakeArtistRequests() {
  const secret = PropertiesService.getScriptProperties().getProperty('ARTIST_INTAKE_SECRET');
  const done = JSON.parse(PropertiesService.getScriptProperties().getProperty('done') || '[]');
  GmailApp.search(QUERY, 0, 40).forEach(function (thread) {
    const first = thread.getMessages()[0];
    const id = first.getId();
    const match = /<?([^<>\s]+@[^<>\s]+)>?/.exec(first.getFrom());
    if (!match || OURS.test(match[1]) || done.indexOf(id) >= 0) return;
    const reply = UrlFetchApp.fetch(ENDPOINT, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-intake-secret': secret },
      payload: JSON.stringify({ action: 'intake', email: match[1], act: first.getFrom().replace(/<.*>/, '').replace(/"/g, '').trim(), subject: first.getSubject(), received: Utilities.formatDate(first.getDate(), 'America/Chicago', 'yyyy-MM-dd') })
    });
    if (reply.getResponseCode() === 200) done.push(id);
  });
  PropertiesService.getScriptProperties().setProperty('done', JSON.stringify(done.slice(-300)));
}
