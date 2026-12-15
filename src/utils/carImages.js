/**
 * Local verified automotive editorial photographs bundled in /public/cars/.
 * Every preset model & spec maps cleanly to observed CarDekho v3 training options.
 */

export const HERO_CAR_IMAGE = '/cars/hero.jpg';

const BRAND_IMAGE_MAP = {
  Maruti: '/cars/maruti.jpg',
  Hyundai: '/cars/hyundai.jpg',
  Tata: '/cars/tata.jpg',
  Honda: '/cars/honda.jpg',
  Toyota: '/cars/toyota.jpg',
  BMW: '/cars/bmw.jpg',
  Mahindra: '/cars/mahindra.jpg',
  Kia: '/cars/kia.jpg',
};

export function getCarImage(brand, model = '') {
  const m = String(model || '').toLowerCase();
  if (m.includes('indigo') || m.includes('manza') || m.includes('tigor')) {
    return '/cars/indigo.jpg';
  }
  if (m.includes('swift') || m.includes('baleno')) {
    return '/cars/maruti.jpg';
  }
  if (m.includes('creta') || m.includes('venue') || m.includes('i20')) {
    return '/cars/hyundai.jpg';
  }
  if (m.includes('city') || m.includes('amaze') || m.includes('civic')) {
    return '/cars/honda.jpg';
  }
  if (m.includes('fortuner') || m.includes('innova')) {
    return '/cars/toyota.jpg';
  }
  if (m.includes('3 series') || m.includes('5 series') || m.includes('x1')) {
    return '/cars/bmw.jpg';
  }
  if (m.includes('scorpio') || m.includes('xuv')) {
    return '/cars/mahindra.jpg';
  }
  if (m.includes('seltos')) {
    return '/cars/kia.jpg';
  }
  return BRAND_IMAGE_MAP[brand] || '/cars/hero.jpg';
}

export const FEATURED_BRAND_VEHICLES = [
  {
    brandLabel: 'Maruti Suzuki',
    modelTitle: 'Maruti Swift',
    segment: 'Compact Hatchback',
    note: 'Highest resale liquidity across Tier-1 & Tier-2 India',
    image: '/cars/maruti.jpg',
    preset: {
      brand: 'Maruti',
      model: 'Swift',
      year: 2017,
      km_driven: 48000,
      fuel: 'Diesel',
      transmission: 'Manual',
      owner: 'First Owner',
      seller_type: 'Individual',
    },
  },
  {
    brandLabel: 'Hyundai',
    modelTitle: 'Hyundai Creta',
    segment: 'Compact SUV',
    note: 'Strong multi-year value retention in Diesel Automatic',
    image: '/cars/hyundai.jpg',
    preset: {
      brand: 'Hyundai',
      model: 'Creta',
      year: 2018,
      km_driven: 35000,
      fuel: 'Diesel',
      transmission: 'Automatic',
      owner: 'First Owner',
      seller_type: 'Individual',
    },
  },
  {
    brandLabel: 'Tata',
    modelTitle: 'Tata Nexon',
    segment: 'Subcompact SUV',
    note: 'Practical Indian build with rising pre-owned demand',
    image: '/cars/tata.jpg',
    preset: {
      brand: 'Tata',
      model: 'Nexon',
      year: 2019,
      km_driven: 32000,
      fuel: 'Diesel',
      transmission: 'Manual',
      owner: 'First Owner',
      seller_type: 'Individual',
    },
  },
  {
    brandLabel: 'Honda',
    modelTitle: 'Honda City',
    segment: 'Executive Sedan',
    note: 'Refined i-VTEC / i-DTEC ownership benchmark',
    image: '/cars/honda.jpg',
    preset: {
      brand: 'Honda',
      model: 'City',
      year: 2016,
      km_driven: 55000,
      fuel: 'Petrol',
      transmission: 'Manual',
      owner: 'First Owner',
      seller_type: 'Individual',
    },
  },
  {
    brandLabel: 'Toyota',
    modelTitle: 'Toyota Fortuner',
    segment: 'Full-Size SUV',
    note: 'Class-leading long-horizon resale value stability',
    image: '/cars/toyota.jpg',
    preset: {
      brand: 'Toyota',
      model: 'Fortuner',
      year: 2017,
      km_driven: 62000,
      fuel: 'Diesel',
      transmission: 'Manual',
      owner: 'First Owner',
      seller_type: 'Individual',
    },
  },
  {
    brandLabel: 'BMW',
    modelTitle: 'BMW 3 Series',
    segment: 'Luxury Sport Sedan',
    note: 'Steeper ownership-sensitive luxury depreciation curve',
    image: '/cars/bmw.jpg',
    preset: {
      brand: 'BMW',
      model: '3 Series',
      year: 2018,
      km_driven: 29000,
      fuel: 'Diesel',
      transmission: 'Automatic',
      owner: 'First Owner',
      seller_type: 'Trustmark Dealer',
    },
  },
];
