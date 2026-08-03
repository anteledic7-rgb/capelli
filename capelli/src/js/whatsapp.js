/**
 * Central WhatsApp configuration and message helpers.
 *
 * All components must import from this file — never hardcode
 * the number or construct wa.me URLs directly elsewhere.
 */
var WHATSAPP_NUMBER = '385981809623';

export function createWhatsAppUrl(message) {
  return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
}

export function general() {
  return createWhatsAppUrl(
    'Pozdrav, imam upit za frizerski salon Capelli.'
  );
}

export function booking() {
  return createWhatsAppUrl(
    'Pozdrav, želim rezervirati termin u frizerskom salonu Capelli.\nMolim vas javite mi slobodne termine.'
  );
}

/**
 * Generates a structured Croatian booking enquiry from form values.
 * @param {{ fullName: string, service: string, preferredDate: string, phone: string }} params
 */
export function createBookingMessage(params) {
  return (
    'Pozdrav, želim poslati upit za termin u frizerskom salonu Capelli.\n\n' +
    'Ime i prezime: ' + params.fullName + '\n' +
    'Usluga: ' + params.service + '\n' +
    'Željeni datum: ' + params.preferredDate + '\n' +
    'Telefon: ' + params.phone + '\n\n' +
    'Molim vas javite mi je li termin dostupan.'
  );
}
