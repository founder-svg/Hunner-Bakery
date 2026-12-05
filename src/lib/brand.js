export const WIXFOX = {
  name: 'WixFox Digital Solutions',
  shortName: 'WixFox',
  website: 'www.wixfox.com',
  phoneLabel: '+91 85110 83277',
  phoneHref: 'tel:+918511083277',
  email: 'teamwixfox@gmail.com',
  proof: '5.0★ rated · 150+ businesses',
};

const WHATSAPP_NUMBER = '918511083277';
const DEMO_MESSAGE = 'Hi WixFox! I saw the Hunner Bakery billing demo and want a similar billing system for my business.';

export function wixfoxSiteUrl(placement = 'app') {
  return `https://www.wixfox.com/?utm_source=hunner_bakery&utm_medium=${placement}&utm_campaign=powered_by`;
}

export function wixfoxWhatsAppUrl(placement = 'app') {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEMO_MESSAGE)}&utm_source=hunner_bakery&utm_medium=${placement}`;
}
