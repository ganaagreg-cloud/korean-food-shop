// Everything the client still has to confirm is here.
// `null` means "not known yet": the shop then shows a [placeholder] instead.
export default {
  // Prices in MNT. 25 000 is an EXAMPLE, not a real price.
  products: [
    { id: 'soup', name: 'Гахайн махтай ясны шөл', grams: 1500, price: 25000 },
    { id: 'chicken', name: 'Тагтуритан', grams: 1500, price: 25000 },
    { id: 'ribs', name: 'Гахайн амталсан хавирга', grams: 1300, price: 25000 },
    { id: 'hang', name: 'Бёхэжангүг', grams: 1500, price: 25000 },
  ],
  examplePrices: true, // set to false once the prices above are real: it removes the "example" notes
  deliveryFee: null, // for example 5000
  bank: null, // for example 'Хаан банк, 5000 000 000, Компанийн нэр ХХК'
  seller: null, // for example '«Нэр» ХХК, РД 1234567'
  contact: null, // for example '7700 0000, info@example.mn'
  address: null, // for example 'Сүхбаатар дүүрэг, 1-р хороо, ...'
  hours: null, // for example 'Даваа–Баасан, 09:00–18:00'
  returns: null, // for example 'Хүлээн авснаас хойш 24 цагийн дотор'
  qpay: false, // QPay is not connected yet

  orderPrefix: 'KA', // order numbers look like KA-270101-001
  districts: ['Баянзүрх', 'Баянгол', 'Сүхбаатар', 'Чингэлтэй', 'Хан-Уул', 'Сонгинохайрхан', 'Налайх', 'Багануур', 'Багахангай'],
};
