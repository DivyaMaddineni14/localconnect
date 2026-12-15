const image = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=800&q=80`;

const serviceImages: Record<string, string> = {
  'deep cleaning': image('photo-1527515637462-cff94eecc1ac'),
  'home cleaning': image('photo-1581578731548-c64695cc6952'),
  'home services': image('photo-1581092918056-0c4c3acd3789'),
  'ac service': image('photo-1581092918056-0c4c3acd3789'),
  'bathroom cleaning': image('photo-1620626011761-996317b8d101'),
  'kitchen cleaning': image('photo-1556911220-e15b29be8c8f'),
  'sofa cleaning': image('photo-1558317374-067fb5f30001'),
  'salon at home': image('photo-1560066984-138dadb4c035'),
  'haircut at home': image('photo-1503951914875-452162b0f3f1'),
  'hair spa': image('photo-1560066984-138dadb4c035'),
  facial: image('photo-1570172619644-dfd03ed5d881'),
  'bridal makeup': image('photo-1522337360788-8b13dee7a37e'),
  'manicure pedicure': image('photo-1604654894610-df63bc536371'),
  plumbing: image('photo-1607472586893-edb57bdc0e39'),
  'plumbing services': image('photo-1607472586893-edb57bdc0e39'),
  'tap repair': image('photo-1607472586893-edb57bdc0e39'),
  'leak repair': image('photo-1607472586893-edb57bdc0e39'),
  'drain cleaning': image('photo-1621905251918-48416bd8575a'),
  'pipe repair': image('photo-1607472586893-edb57bdc0e39'),
  'bathroom plumbing': image('photo-1607472586893-edb57bdc0e39'),
  'water tank cleaning': image('photo-1581092918056-0c4c3acd3789'),
  electrician: image('photo-1621905251918-48416bd8575a'),
  'electrical services': image('photo-1621905251918-48416bd8575a'),
  'switch repair': image('photo-1621905251918-48416bd8575a'),
  'fan repair': image('photo-1507473885765-e6ed057f782c'),
  'fan installation': image('photo-1507473885765-e6ed057f782c'),
  'electrical wiring': image('photo-1621905251918-48416bd8575a'),
  'light installation': image('photo-1507473885765-e6ed057f782c'),
  'inverter installation': image('photo-1621905251918-48416bd8575a'),
  'ac repair': image('photo-1581092918056-0c4c3acd3789'),
  'ac installation': image('photo-1581092918056-0c4c3acd3789'),
  'ac appliances': image('photo-1581092918056-0c4c3acd3789'),
  'refrigerator repair': image('photo-1571175443880-49e1d25b2bc5'),
  'washing machine repair': image('photo-1626806787461-102c1bfaaea1'),
  'tv repair': image('photo-1593359677879-a4bb92f829d1'),
  'painting construction': image('photo-1600607687939-ce8a6c25118c'),
  'interior painting': image('photo-1600607687939-ce8a6c25118c'),
  'exterior painting': image('photo-1600607687939-ce8a6c25118c'),
  'home painting': image('photo-1600607687939-ce8a6c25118c'),
  'wall painting': image('photo-1600607687939-ce8a6c25118c'),
  waterproofing: image('photo-1621905251918-48416bd8575a'),
  'tile installation': image('photo-1600607687939-ce8a6c25118c'),
  'home renovation': image('photo-1600607687939-ce8a6c25118c'),
  'outdoor garden': image('photo-1416879595882-3373a0480b5b'),
  gardening: image('photo-1416879595882-3373a0480b5b'),
  'lawn mowing': image('photo-1416879595882-3373a0480b5b'),
  'lawn maintenance': image('photo-1416879595882-3373a0480b5b'),
  'tree trimming': image('photo-1532619675605-1ede6c2ed2b0'),
  'swimming pool cleaning': image('photo-1576013551627-0cc20b96c2a7'),
  'pest control': image('photo-1584820927498-cfe5211fd8bf'),
  'cockroach treatment': image('photo-1584820927498-cfe5211fd8bf'),
  'ant treatment': image('photo-1584820927498-cfe5211fd8bf'),
  'carpentry furniture': image('photo-1504148455328-c376907d081c'),
  'furniture repair': image('photo-1504148455328-c376907d081c'),
  'furniture assembly': image('photo-1504148455328-c376907d081c'),
  'door repair': image('photo-1504148455328-c376907d081c'),
  'cabinet repair': image('photo-1556911220-e15b29be8c8f'),
  'modular kitchen repair': image('photo-1556911220-e15b29be8c8f'),
  'door lock repair': image('photo-1558002038-1055907df827'),
  'window repair': image('photo-1600607687939-ce8a6c25118c'),
  'home repairs': image('photo-1581092918056-0c4c3acd3789'),
  'other home services': image('photo-1581092918056-0c4c3acd3789'),
  'home shifting': image('photo-1600518464441-9154a4dea21b'),
  'packers movers': image('photo-1600518464441-9154a4dea21b'),
  'water purifier service': image('photo-1581092918056-0c4c3acd3789'),
  locksmith: image('photo-1558002038-1055907df827'),
  'new home construction': image('photo-1600607687939-ce8a6c25118c'),
  'math tutoring': image('photo-1503676260728-1c00da094a0b'),
  'english tutoring': image('photo-1503676260728-1c00da094a0b'),
  tutoring: image('photo-1503676260728-1c00da094a0b'),
  'personal training': image('photo-1517836357463-d25dfeac3438'),
  'yoga session': image('photo-1544367567-0f2fcb009e0b'),
  fitness: image('photo-1517836357463-d25dfeac3438'),
  'beauty salon': image('photo-1560066984-138dadb4c035'),
};

const categoryImageKeys: Record<string, string> = {
  'home cleaning': 'home cleaning',
  'beauty salon': 'beauty salon',
  'electrical services': 'electrical services',
  'plumbing services': 'plumbing services',
  'ac appliances': 'ac appliances',
  'painting construction': 'painting construction',
  'outdoor garden': 'outdoor garden',
  'carpentry furniture': 'carpentry furniture',
  'other home services': 'other home services',
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ');
}

export function getServiceImageUrl(serviceName: string, categoryIdOrName = '') {
  const serviceKey = normalize(serviceName);
  const categoryKey = normalize(categoryIdOrName);
  return serviceImages[serviceKey]
    ?? serviceImages[categoryImageKeys[categoryKey] ?? categoryKey];
}

export function getCategoryImageUrl(categoryName: string, categoryId = '') {
  const categoryKey = normalize(categoryId);
  const nameKey = normalize(categoryName);
  return serviceImages[categoryImageKeys[categoryKey] ?? nameKey]
    ?? serviceImages[nameKey];
}
