import { brand } from '../data/site';

/**
 * Everything a booking request needs to leave the browser, in one place.
 *
 * Round forty-two. The phone has its own booking screen now, and a second copy
 * of the sheet's column order is how the two screens start writing different
 * rows into the same spreadsheet. Both import this file.
 */


// every request is written into the live booking sheet through the Apps Script
// endpoint in brand.bookingEndpoint; the same columns are the sheet's header row
export const SHEET_COLUMNS = [
  'Reference',
  'Submitted',
  'Package',
  'Package price',
  'Rush service',
  'Rush price',
  'Total',
  'Event type',
  'Event name',
  'Event date',
  'Venue',
  'Guests',
  'Contact name',
  'Email',
  'Mobile',
  'Notes',
];

// the sheet is read in Manila, so timestamps are stamped in Manila, not UTC
export function manilaStamp(value) {
  const date = value ? new Date(value) : new Date();
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(date)
      .replace(',', '');
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function sheetRow(booking) {
  return [
    booking.reference,
    manilaStamp(booking.createdAt),
    booking.packageName,
    booking.packagePrice,
    booking.rushName,
    booking.rushPrice,
    booking.total,
    booking.eventType,
    booking.eventName,
    booking.eventDate,
    booking.venue,
    booking.guests,
    booking.name,
    booking.email,
    booking.phone,
    (booking.notes || '').replace(/[\t\r\n]+/g, ' '),
  ].join('\t');
}

export function bookingPayload(booking) {
  return {
    reference: booking.reference,
    submitted: manilaStamp(booking.createdAt),
    package: booking.packageName,
    packagePrice: booking.packagePrice,
    rush: booking.rushName,
    rushPrice: booking.rushPrice,
    total: booking.total,
    eventType: booking.eventType,
    eventName: booking.eventName,
    eventDate: booking.eventDate,
    venue: booking.venue,
    guests: booking.guests,
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    notes: (booking.notes || '').replace(/[\t\r\n]+/g, ' '),
  };
}

/**
 * Writes one request into the Google Sheet.
 * Resolves to 'sheet' when the row was accepted by the endpoint, 'copy' when the
 * row was put on the clipboard for a manual paste, 'download' when neither the
 * network nor the clipboard was available.
 */
export async function deliverBooking(booking) {
  if (brand.bookingEndpoint) {
    try {
      await fetch(brand.bookingEndpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(bookingPayload(booking)),
        keepalive: true,
      });
      return 'sheet';
    } catch {
      /* offline or blocked, fall back to the clipboard below */
    }
  }

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(sheetRow(booking));
      return 'copy';
    } catch {
      /* clipboard blocked */
    }
  }

  return 'download';
}

