/**
 * Call booking for sunshineandflipflops.net/call. Runs inside the Google
 * account that owns the calendar, so it reads real openings and Google sends
 * the invitations. Setup steps: README.md, "Call booking".
 *
 * Changing the hours needs no code: in Google Calendar, add events titled
 * "Open for calls" (repeating is fine). As soon as one exists in the coming
 * weeks, only those blocks are offered. Without any, HOURS below is used.
 * Anything else marked busy in the calendar is never offered.
 */
const TZ = 'America/New_York';
const MINUTES = 30;       // length of a call
const EVERY = 30;         // a start time every 30 minutes
const NOTICE_HOURS = 3;   // earliest bookable time from now
const DAYS_AHEAD = 42;
const MAX_NEW_PER_DAY = 25; // safety stop if someone abuses the form
const MAX_EMAILS_PER_DAY = 40;
const OPEN_TITLE = /^\s*open for calls\s*$/i;
// 0 = Sunday. Weekdays 5 to 6 PM, weekends 9 AM to 5 PM.
const HOURS = {
  0: ['09:00', '17:00'], 1: ['17:00', '18:00'], 2: ['17:00', '18:00'], 3: ['17:00', '18:00'],
  4: ['17:00', '18:00'], 5: ['17:00', '18:00'], 6: ['09:00', '17:00'],
};

/** Run once by hand: grants access and prints the key for the website. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CALL_KEY')) {
    props.setProperty('CALL_KEY', Utilities.getUuid() + Utilities.getUuid());
  }
  console.log('Open times found: ' + openSlots_(new Date()).length);
  console.log('Website messages go to: ' + owner_() + '. Emails left today: ' + MailApp.getRemainingDailyQuota());
  console.log('CALL_SCRIPT_KEY: ' + props.getProperty('CALL_KEY'));
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('CALL_KEY');
    if (!key || body.key !== key) return json_({ error: 'denied' });
    if (body.action === 'slots') return json_({ slots: openSlots_(new Date()), minutes: MINUTES });
    if (body.action === 'book') return json_(book_(body));
    if (body.action === 'notify') return json_(notify_(body));
    return json_({ error: 'unknown' });
  } catch (err) {
    console.error(err);
    return json_({ error: 'failed' });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** The address of the account this runs in. */
function owner_() {
  return Calendar.Calendars.get('primary').id;
}

/** Emails a website message to the account owner. Reply goes to the visitor. Never emails anyone else. */
function notify_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const props = PropertiesService.getScriptProperties();
    const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    const last = String(props.getProperty('EMAILS') || '').split(' ');
    const sent = last[0] === today ? Number(last[1]) || 0 : 0;
    if (sent >= MAX_EMAILS_PER_DAY) return { error: 'full' };
    MailApp.sendEmail({
      to: owner_(),
      replyTo: String(b.replyTo || ''),
      subject: String(b.subject || 'Website message').replace(/\s+/g, ' ').slice(0, 200),
      body: String(b.text || '').slice(0, 8000),
      name: 'Your website',
    });
    props.setProperty('EMAILS', today + ' ' + (sent + 1));
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function events_(from, to) {
  let items = [];
  let pageToken;
  do {
    const res = Calendar.Events.list('primary', {
      timeMin: from.toISOString(), timeMax: to.toISOString(), singleEvents: true, maxResults: 2500, pageToken: pageToken,
    });
    items = items.concat(res.items || []);
    pageToken = res.nextPageToken;
  } while (pageToken);
  return items.filter(function (ev) { return ev.status !== 'cancelled'; });
}

function at_(day, time) {
  return Utilities.parseDate(day + ' ' + time, TZ, 'yyyy-MM-dd HH:mm');
}

function range_(ev) {
  return {
    start: ev.start.dateTime ? new Date(ev.start.dateTime) : at_(ev.start.date, '00:00'),
    end: ev.end.dateTime ? new Date(ev.end.dateTime) : at_(ev.end.date, '00:00'),
  };
}

function isBusy_(ev) {
  if (ev.transparency === 'transparent') return false;
  const me = (ev.attendees || []).filter(function (a) { return a.self; })[0];
  return !(me && me.responseStatus === 'declined');
}

function openSlots_(now) {
  const first = now.getTime() + NOTICE_HOURS * 3600e3;
  const until = new Date(now.getTime() + DAYS_AHEAD * 864e5);
  const events = events_(now, until);
  const isOpen = function (ev) { return OPEN_TITLE.test(ev.summary || ''); };
  let windows = events.filter(isOpen).map(range_);
  const busy = events.filter(function (ev) { return !isOpen(ev) && isBusy_(ev); }).map(range_);

  if (!windows.length) {
    const noon = at_(Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), '12:00').getTime();
    for (let i = 0; i <= DAYS_AHEAD; i++) {
      const d = new Date(noon + i * 864e5);
      const day = Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
      const hours = HOURS[Number(Utilities.formatDate(d, TZ, 'u')) % 7];
      if (hours) windows.push({ start: at_(day, hours[0]), end: at_(day, hours[1]) });
    }
  }

  const out = {};
  windows.forEach(function (w) {
    for (let t = w.start.getTime(); t + MINUTES * 60e3 <= w.end.getTime(); t += EVERY * 60e3) {
      const end = t + MINUTES * 60e3;
      if (t < first || t > until.getTime()) continue;
      const clash = busy.some(function (b) { return b.start.getTime() < end && b.end.getTime() > t; });
      if (!clash) out[new Date(t).toISOString()] = true;
    }
  });
  return Object.keys(out).sort();
}

function book_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const now = new Date();
    if (openSlots_(now).indexOf(b.start) < 0) return { error: 'taken' };

    const upcoming = events_(now, new Date(now.getTime() + DAYS_AHEAD * 864e5)).filter(function (ev) {
      return ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.siteCall === '1';
    });
    const email = String(b.email).toLowerCase();
    if (upcoming.some(function (ev) { return ev.extendedProperties.private.email === email; })) return { error: 'already' };
    const dayAgo = now.getTime() - 864e5;
    if (upcoming.filter(function (ev) { return new Date(ev.created).getTime() > dayAgo; }).length >= MAX_NEW_PER_DAY) {
      return { error: 'full' };
    }

    const video = b.how === 'video';
    const end = new Date(new Date(b.start).getTime() + MINUTES * 60e3);
    const event = {
      summary: 'Trip call: ' + b.name + ' and Mary',
      description: b.notes,
      location: video ? undefined : 'Phone call. Mary will call ' + b.phone,
      start: { dateTime: b.start, timeZone: TZ },
      end: { dateTime: end.toISOString(), timeZone: TZ },
      attendees: [{ email: email, displayName: b.name }],
      guestsCanInviteOthers: true,
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 15 }, { method: 'email', minutes: 1440 }] },
      extendedProperties: { private: { siteCall: '1', email: email } },
    };
    if (video) {
      event.conferenceData = {
        createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } },
      };
    }
    const made = Calendar.Events.insert(event, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
    return { ok: true, meet: made.hangoutLink || '' };
  } finally {
    lock.releaseLock();
  }
}
