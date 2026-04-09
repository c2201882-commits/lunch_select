import axios from 'axios';

export interface Restaurant {
  id: number;
  name: string;
  address: string;
  lat: number;
  lon: number;
  cuisine?: string;
  website?: string;
  phone?: string;
  opening_hours?: string;
  price_level?: string;
}

export const geocodeAddress = async (address: string): Promise<{ lat: number; lon: number } | null> => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 1,
        addressdetails: 1,
        'accept-language': 'zh-TW,zh;q=0.9,en;q=0.8',
      },
      headers: {
        'User-Agent': 'LunchPickerApp/1.0 (eric820709@gmail.com)',
      },
    });

    if (response.data && response.data.length > 0) {
      return {
        lat: parseFloat(response.data[0].lat),
        lon: parseFloat(response.data[0].lon),
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

export const fetchRestaurants = async (
  lat: number,
  lon: number,
  radius: number = 1000,
  cuisine?: string
): Promise<Restaurant[]> => {
  try {
    // Overpass API query
    // [out:json];node["amenity"="restaurant"](around:radius,lat,lon);out;
    const cuisineFilter = cuisine && cuisine !== 'all' ? `["cuisine"~"${cuisine}"]` : '';
    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="restaurant"](around:${radius},${lat},${lon})${cuisineFilter};
        way["amenity"="restaurant"](around:${radius},${lat},${lon})${cuisineFilter};
        node["amenity"="fast_food"](around:${radius},${lat},${lon})${cuisineFilter};
        way["amenity"="fast_food"](around:${radius},${lat},${lon})${cuisineFilter};
        node["amenity"="cafe"](around:${radius},${lat},${lon})${cuisineFilter};
        way["amenity"="cafe"](around:${radius},${lat},${lon})${cuisineFilter};
      );
      out body;
      >;
      out skel qt;
    `;

    const response = await axios.post('https://overpass-api.de/api/interpreter', query, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (response.data && response.data.elements) {
      return response.data.elements
        .filter((el: any) => el.tags && (el.tags.name || el.tags['name:en'] || el.tags['name:zh']))
        .map((el: any) => {
          const tags = el.tags;
          
          // Improved address construction
          const street = tags['addr:street'] || '';
          const houseNumber = tags['addr:housenumber'] || '';
          const district = tags['addr:suburb'] || tags['addr:district'] || '';
          const city = tags['addr:city'] || tags['addr:province'] || '';
          const fullAddress = tags['addr:full'] || 
            [city, district, street, houseNumber].filter(Boolean).join('') || 
            '地址未提供';

          return {
            id: el.id,
            name: tags.name || tags['name:en'] || tags['name:zh'] || '未名餐廳',
            address: fullAddress,
            lat: el.lat || el.center?.lat,
            lon: el.lon || el.center?.lon,
            cuisine: tags.cuisine,
            website: tags.website,
            phone: tags.phone || tags['contact:phone'],
            opening_hours: tags.opening_hours,
            price_level: tags.price_level,
          };
        });
    }
    return [];
  } catch (error) {
    console.error('Overpass API error:', error);
    return [];
  }
};
