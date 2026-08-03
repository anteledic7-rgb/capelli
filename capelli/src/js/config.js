/**
 * Single source of truth for business information.
 *
 * Update values here — phone, address, social links, hours, price list —
 * rather than editing them in index.html. main.js applies these values to
 * every element marked with a data-config attribute, including the
 * JSON-LD block, at page load.
 */
export const CONFIG = {
  siteUrl: 'https://www.capelli-salon.hr/',

  contact: {
    phoneDisplay: '+385 98 180 9623',
    phoneHref: 'tel:+38598180 9623',
    whatsappDisplay: '098 180 9623',
    email: 'info@capelli-salon.hr',
    emailHref: 'mailto:info@capelli-salon.hr',
  },

  address: {
    street: '', // TODO: street and house number
    locality: 'Makarska',
    country: 'Hrvatska',
    countryCode: 'HR',
    postalCode: '21300',
    latitude: 43.2969,
    longitude: 17.0175,
  },

  hours: [
    { days: 'Pon–Pet', time: '8:00–20:00' },
    { days: 'Subota', time: '8:00–15:00' },
    { days: 'Nedjelja', time: 'zatvoreno' },
  ],

  // Machine-readable hours for JSON-LD (schema.org day names)
  hoursSchema: [
    { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '20:00' },
    { dayOfWeek: 'Saturday', opens: '08:00', closes: '15:00' },
  ],

  social: {
    instagram:    'https://www.instagram.com/capelli.makarska',
    facebook:     'https://www.facebook.com/capelli.makarska',
    whatsapp:     'https://wa.me/385981809623',
    googleReviews: 'https://www.google.com/maps',
  },

  priceListUrl:  'assets/cjenik.pdf',
  foundingYear:  2002,
};
