import fs from 'fs';

const path = 'src/app/core/data/mock-data.ts';
let s = fs.readFileSync(path, 'utf8');

s = s.replace(
  /(id: 'cat-hoodies'[\s\S]*?image:\s*)'[^']+'/,
  `$1'/images/hoodies/hoodie-black-01.jpg'`,
);
s = s.replace(
  /(id: 'cat-masks'[\s\S]*?image:\s*)'[^']+'/,
  `$1'/images/masks/balaclava-03.jpg'`,
);

const productImages = {
  'prod-1': [
    '/images/hoodies/hoodie-black-01.jpg',
    '/images/hoodies/hoodie-black-02.jpg',
    '/images/hoodies/hoodie-05.jpg',
  ],
  'prod-2': [
    '/images/hoodies/hoodie-black-02.jpg',
    '/images/hoodies/hoodie-black-03.jpg',
  ],
  'prod-3': [
    '/images/hoodies/hoodie-black-04.jpg',
    '/images/hoodies/hoodie-black-01.jpg',
  ],
  'prod-4': [
    '/images/hoodies/hoodie-05.jpg',
    '/images/hoodies/hoodie-black-07.jpg',
  ],
  'prod-5': [
    '/images/hoodies/hoodie-black-07.jpg',
    '/images/hoodies/hoodie-09.jpg',
  ],
  'prod-6': [
    '/images/hoodies/hoodie-black-08.jpg',
    '/images/hoodies/hoodie-01.jpg',
  ],
  'prod-7': [
    '/images/masks/balaclava-02.jpg',
    '/images/masks/balaclava-03.jpg',
  ],
  'prod-8': [
    '/images/masks/balaclava-03.jpg',
    '/images/masks/balaclava-04.jpg',
  ],
  'prod-9': [
    '/images/masks/balaclava-04.jpg',
    '/images/masks/mask-01.jpg',
  ],
  'prod-10': [
    '/images/masks/mask-01.jpg',
    '/images/masks/balaclava-02.jpg',
  ],
  'prod-11': [
    '/images/masks/balaclava-07.jpg',
    '/images/masks/balaclava-04.jpg',
  ],
};

for (const [id, images] of Object.entries(productImages)) {
  const re = new RegExp(`(id: '${id}',[\\s\\S]*?images:\\s*)\\[[^\\]]*\\]`);
  if (!re.test(s)) {
    console.error('missing', id);
    continue;
  }
  const arr =
    '[\n' + images.map((img) => `      '${img}'`).join(',\n') + ',\n    ]';
  s = s.replace(re, `$1${arr}`);
  console.log('updated', id);
}

const thumbs = {
  'Night Rider Oversized Hoodie': '/images/hoodies/hoodie-black-01.jpg',
  'Helmet Shadow Balaclava': '/images/masks/balaclava-02.jpg',
  'Canyon Utility Hoodie': '/images/hoodies/hoodie-05.jpg',
  'Apex Mesh Balaclava': '/images/masks/balaclava-03.jpg',
  'Iron Visor Neck Gaiter': '/images/masks/balaclava-04.jpg',
  'Asphalt Core Zip Hoodie': '/images/hoodies/hoodie-black-02.jpg',
  'Carbon Skull Balaclava': '/images/masks/mask-01.jpg',
};

for (const [name, img] of Object.entries(thumbs)) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(
    `(name: '${escaped}',\\s*image:\\s*)'[^']+'`,
    'g',
  );
  s = s.replace(re, `$1'${img}'`);
}

fs.writeFileSync(path, s);
console.log('done');
