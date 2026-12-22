import { Temple, PrasadamItem, CollectionCounter, Order, OrderStatus } from '../types';

export const INITIAL_TEMPLES: Temple[] = [
  {
    id: 'temple-sabarimala',
    name: 'Sabarimala Sree Dharma Sastha Temple',
    location: 'Pathanamthitta, Kerala',
    deity: 'Lord Ayyappa',
  },
  {
    id: 'temple-guruvayur',
    name: 'Guruvayur Sree Krishna Temple',
    location: 'Thrissur, Kerala',
    deity: 'Lord Guruvayurappan',
  },
  {
    id: 'temple-chottanikkara',
    name: 'Chottanikkara Devi Temple',
    location: 'Ernakulam, Kerala',
    deity: 'Bhagavathy Amman',
  },
];

export const INITIAL_COUNTERS: CollectionCounter[] = [
  {
    id: 'ctr-sab-1',
    templeId: 'temple-sabarimala',
    name: 'Sannidhanam Main Counter 1',
    location: 'East Nada Prasadam Complex',
    timings: '05:00 AM – 09:00 PM',
    active: true,
  },
  {
    id: 'ctr-sab-2',
    templeId: 'temple-sabarimala',
    name: 'Malikappuram Counter 2',
    location: 'North Corridor Queue Bay',
    timings: '06:00 AM – 08:00 PM',
    active: true,
  },
  {
    id: 'ctr-sab-3',
    templeId: 'temple-sabarimala',
    name: 'Pampa Base Counter',
    location: 'Pampa Manalpuram Desk',
    timings: '04:30 AM – 10:00 PM',
    active: false,
  },
  {
    id: 'ctr-gur-1',
    templeId: 'temple-guruvayur',
    name: 'East Nada Prasadam Counter',
    location: 'Main Gopuram Entrance',
    timings: '05:00 AM – 09:30 PM',
    active: true,
  },
  {
    id: 'ctr-gur-2',
    templeId: 'temple-guruvayur',
    name: 'South Nada Annadanam Counter',
    location: 'Melpathur Auditorium Side',
    timings: '06:00 AM – 08:30 PM',
    active: true,
  },
  {
    id: 'ctr-cho-1',
    templeId: 'temple-chottanikkara',
    name: 'Melkavu Prasadam Counter',
    location: 'Upper Shrine Courtyard',
    timings: '05:30 AM – 08:30 PM',
    active: true,
  },
  {
    id: 'ctr-cho-2',
    templeId: 'temple-chottanikkara',
    name: 'Keezhkavu Counter',
    location: 'Lower Shrine Steps',
    timings: '06:00 AM – 07:30 PM',
    active: true,
  },
];

export const INITIAL_ITEMS: PrasadamItem[] = [
  // Sabarimala (9 items)
  {
    id: 'prs-sab-1',
    templeId: 'temple-sabarimala',
    name: 'Aravana Payasam (Tin)',
    description: 'Traditional jaggery, raw rice, and ghee blessed sweet offering in sealed tin.',
    price: 100,
    active: true,
  },
  {
    id: 'prs-sab-2',
    templeId: 'temple-sabarimala',
    name: 'Unni Appam (Packet of 7)',
    description: 'Golden fried rice-jaggery-banana dumplings prepared in pure ghee.',
    price: 50,
    active: true,
  },
  {
    id: 'prs-sab-3',
    templeId: 'temple-sabarimala',
    name: 'Neyyabhishekam Ghee Pack',
    description: 'Consecrated pure cow ghee returned after Neyyabhishekam ritual.',
    price: 120,
    active: true,
  },
  {
    id: 'prs-sab-4',
    templeId: 'temple-sabarimala',
    name: 'Panchamritam (250g)',
    description: 'Sacred blend of five ingredients: banana, jaggery, ghee, honey, and cardamom.',
    price: 80,
    active: true,
  },
  {
    id: 'prs-sab-5',
    templeId: 'temple-sabarimala',
    name: 'Vibhuti & Kumkumam Kit',
    description: 'Blessed sacred ash and vermilion packed in eco-friendly leaf pouch.',
    price: 25,
    active: true,
  },
  {
    id: 'prs-sab-6',
    templeId: 'temple-sabarimala',
    name: 'Modakam (Packet of 4)',
    description: 'Steamed rice flour dumplings stuffed with coconut and jaggery.',
    price: 60,
    active: true,
  },
  {
    id: 'prs-sab-7',
    templeId: 'temple-sabarimala',
    name: 'Aval Nivedyam',
    description: 'Sweetened flattened rice offering mixed with jaggery and grated coconut.',
    price: 40,
    active: true,
  },
  {
    id: 'prs-sab-8',
    templeId: 'temple-sabarimala',
    name: 'Vellari Nivedyam',
    description: 'Traditional temple nivedyam rice preparation.',
    price: 45,
    active: true,
  },
  {
    id: 'prs-sab-9',
    templeId: 'temple-sabarimala',
    name: 'Makaravilakku Special Aravana',
    description: 'Seasonal festival batch Aravana (available only during Mandala-Makaravilakku).',
    price: 150,
    active: false,
  },

  // Guruvayur (9 items)
  {
    id: 'prs-gur-1',
    templeId: 'temple-guruvayur',
    name: 'Palpayasam (500ml)',
    description: 'Signature Guruvayur slow-simmered milk, rose-matta rice, and sugar payasam.',
    price: 140,
    active: true,
  },
  {
    id: 'prs-gur-2',
    templeId: 'temple-guruvayur',
    name: 'Neypayasam (250g)',
    description: 'Rich jaggery and pure ghee rice pudding offered during Ucha Pooja.',
    price: 90,
    active: true,
  },
  {
    id: 'prs-gur-3',
    templeId: 'temple-guruvayur',
    name: 'Thrikkai Venna (Butter)',
    description: 'Fresh churned unsalted butter offered to Lord Guruvayurappan.',
    price: 60,
    active: true,
  },
  {
    id: 'prs-gur-4',
    templeId: 'temple-guruvayur',
    name: 'Appam (Packet of 6)',
    description: 'Crispy-edged sweet rice cakes prepared in temple brass vessels.',
    price: 55,
    active: true,
  },
  {
    id: 'prs-gur-5',
    templeId: 'temple-guruvayur',
    name: 'Ada Pradhaman (500ml)',
    description: 'Festive rice-ada payasam cooked with coconut milk and cardamom.',
    price: 130,
    active: true,
  },
  {
    id: 'prs-gur-6',
    templeId: 'temple-guruvayur',
    name: 'Kadali Pazham & Sugar',
    description: 'Blessed Kadali plantain with rock sugar.',
    price: 35,
    active: true,
  },
  {
    id: 'prs-gur-7',
    templeId: 'temple-guruvayur',
    name: 'Chandanam & Tulsi Pack',
    description: 'Consecrated sandalwood paste and sacred Tulsi leaves.',
    price: 30,
    active: true,
  },
  {
    id: 'prs-gur-8',
    templeId: 'temple-guruvayur',
    name: 'Pazham Pradhaman (500ml)',
    description: 'Nendran banana payasam simmered with jaggery and coconut milk.',
    price: 120,
    active: true,
  },
  {
    id: 'prs-gur-9',
    templeId: 'temple-guruvayur',
    name: 'Ekadashi Special Payasam',
    description: 'Limited Ekadashi festival offering (currently out of season).',
    price: 180,
    active: false,
  },

  // Chottanikkara (8 items)
  {
    id: 'prs-cho-1',
    templeId: 'temple-chottanikkara',
    name: 'Guruthi Prasadam',
    description: 'Sacred turmeric and lime blessed offering from evening Guruthi.',
    price: 50,
    active: true,
  },
  {
    id: 'prs-cho-2',
    templeId: 'temple-chottanikkara',
    name: 'Kadumpayasam (250g)',
    description: 'Thick jaggery-rice-ghee offering prepared at Melkavu.',
    price: 85,
    active: true,
  },
  {
    id: 'prs-cho-3',
    templeId: 'temple-chottanikkara',
    name: 'Vellapayasam (250g)',
    description: 'Delicate milk and sugar rice payasam offered to Bhagavathy.',
    price: 75,
    active: true,
  },
  {
    id: 'prs-cho-4',
    templeId: 'temple-chottanikkara',
    name: 'Raktha Pushpanjali Prasad',
    description: 'Blessed red hibiscus flowers and kumkumam.',
    price: 40,
    active: true,
  },
  {
    id: 'prs-cho-5',
    templeId: 'temple-chottanikkara',
    name: 'Ellu Payasam (250g)',
    description: 'Black sesame and jaggery sweet offering.',
    price: 95,
    active: true,
  },
  {
    id: 'prs-cho-6',
    templeId: 'temple-chottanikkara',
    name: 'Unni Appam (Packet of 5)',
    description: 'Traditional soft jaggery appam.',
    price: 45,
    active: true,
  },
  {
    id: 'prs-cho-7',
    templeId: 'temple-chottanikkara',
    name: 'Manjal & Kumkumam Kit',
    description: 'Turmeric and vermilion prasadam packet.',
    price: 20,
    active: true,
  },
  {
    id: 'prs-cho-8',
    templeId: 'temple-chottanikkara',
    name: 'Navaratri Special Modakam',
    description: 'Seasonal Navaratri festival sweet offering.',
    price: 110,
    active: false,
  },
];

const DEVOTEE_NAMES = [
  'Aravind Menon',
  'Lakshmi Nair',
  'Suresh Kumar',
  'Meera Krishnan',
  'Rajeshwari Pillai',
  'Vinod Warrier',
  'Anitha Nambiar',
  'Prakash Panicker',
  'Deepa Varma',
  'Hariharan Iyer',
  'Sindhu Kurup',
  'Gopalakrishnan Nair',
  'Kavitha Menon',
  'Sreejith Unni',
  'Nandini Thampi',
  'Manoj Namboothiri',
];

function formatDateOffset(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
}

export function generateSeedOrders(): Order[] {
  const orders: Order[] = [];
  const statuses: OrderStatus[] = ['CONFIRMED', 'CONFIRMED', 'CONFIRMED', 'PENDING', 'CANCELLED'];

  for (let i = 0; i < 52; i++) {
    const temple = INITIAL_TEMPLES[i % INITIAL_TEMPLES.length];
    const templeCounters = INITIAL_COUNTERS.filter(
      (c) => c.templeId === temple.id && c.active
    );
    const counter = templeCounters[i % templeCounters.length];
    const templeItems = INITIAL_ITEMS.filter(
      (item) => item.templeId === temple.id && item.active
    );

    const firstItem = templeItems[i % templeItems.length];
    const secondItem = templeItems[(i + 2) % templeItems.length];

    const qty1 = (i % 3) + 1;
    const items = [
      {
        itemId: firstItem.id,
        itemName: firstItem.name,
        price: firstItem.price,
        quantity: qty1,
        subtotal: firstItem.price * qty1,
      },
    ];

    if (i % 2 === 0 && secondItem.id !== firstItem.id) {
      const qty2 = (i % 2) + 1;
      items.push({
        itemId: secondItem.id,
        itemName: secondItem.name,
        price: secondItem.price,
        quantity: qty2,
        subtotal: secondItem.price * qty2,
      });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const status = statuses[i % statuses.length];
    const devoteeName = DEVOTEE_NAMES[i % DEVOTEE_NAMES.length];
    const phoneSuffix = String(10000000 + i * 13791).slice(0, 8);
    const collectionDate = formatDateOffset((i % 10) - 2);
    const createdAt = new Date(Date.now() - i * 3600 * 1000 * 6).toISOString();

    orders.push({
      id: `PRS-2026-${String(100100 + i)}`,
      templeId: temple.id,
      templeName: temple.name,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName,
      phoneNumber: `98${phoneSuffix}`,
      collectionDate,
      items,
      totalAmount,
      status,
      createdAt,
    });
  }

  return orders;
}
