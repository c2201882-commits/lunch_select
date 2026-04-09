import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Utensils, 
  MapPin, 
  Search, 
  Navigation, 
  RefreshCw, 
  Filter, 
  Info,
  ExternalLink,
  Phone,
  Clock,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { geocodeAddress, fetchRestaurants, Restaurant } from './services/osmService';

const CUISINES = [
  { value: 'all', label: '全部類型' },
  { value: 'chinese', label: '中式料理' },
  { value: 'japanese', label: '日式料理' },
  { value: 'italian', label: '義式料理' },
  { value: 'korean', label: '韓式料理' },
  { value: 'thai', label: '泰式料理' },
  { value: 'burger', label: '漢堡' },
  { value: 'pizza', label: '披薩' },
  { value: 'noodle', label: '麵食' },
  { value: 'vegetarian', label: '素食' },
];

const PRICE_LEVELS = [
  { value: 'all', label: '不限價位' },
  { value: '1', label: '$ (平價)' },
  { value: '2', label: '$$ (中價位)' },
  { value: '3', label: '$$$ (高價位)' },
  { value: '4', label: '$$$$ (奢華)' },
];

export default function App() {
  const [radius, setRadius] = useState([1000]);
  const [cuisine, setCuisine] = useState('all');
  const [priceLevel, setPriceLevel] = useState('all');
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [currentCoords, setCurrentCoords] = useState<{lat: number, lon: number} | null>(null);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('您的瀏覽器不支援定位功能');
      return;
    }

    setLoading(true);
    setError(null);
    setSelectedRestaurant(null);
    setRestaurants([]);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentCoords({ lat: latitude, lon: longitude });
        await searchRestaurants(latitude, longitude);
      },
      (err) => {
        setLoading(false);
        setError('無法取得您的位置，請確認定位權限已開啟');
        console.error(err);
      }
    );
  };

  const searchRestaurants = async (lat: number, lon: number) => {
    setLoading(true);
    let results = await fetchRestaurants(lat, lon, radius[0], cuisine);
    
    // Filter by price level if selected
    if (priceLevel !== 'all') {
      results = results.filter(r => r.price_level === priceLevel);
    }

    setRestaurants(results);
    setLoading(false);
    
    if (results.length === 0) {
      setError('附近找不到符合條件的餐廳');
    }
  };

  // Re-search when radius, cuisine or priceLevel changes if we have coords
  useEffect(() => {
    if (currentCoords) {
      searchRestaurants(currentCoords.lat, currentCoords.lon);
    }
  }, [radius, cuisine, priceLevel]);

  const pickRandomRestaurant = () => {
    if (restaurants.length === 0) return;
    
    setIsPicking(true);
    setSelectedRestaurant(null);
    
    // Simulate a "picking" animation
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * restaurants.length);
      setSelectedRestaurant(restaurants[randomIndex]);
      setIsPicking(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#212529] font-sans selection:bg-orange-100">
      <header className="bg-white border-bottom border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 p-2 rounded-lg text-white">
              <Utensils size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">Lunch Picker</h1>
          </div>
          <Badge variant="outline" className="text-gray-500 font-medium">
            No Google API
          </Badge>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Search Section */}
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="bg-white pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Navigation size={18} className="text-orange-500" />
              定位您的位置
            </CardTitle>
            <CardDescription>點擊下方按鈕自動取得您目前的位置並尋找餐廳</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="flex justify-center">
              <Button 
                onClick={handleGetCurrentLocation} 
                disabled={loading}
                size="lg"
                className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white h-12 px-10 font-bold transition-all shadow-lg hover:shadow-orange-200"
              >
                {loading ? (
                  <RefreshCw className="animate-spin mr-2" size={20} />
                ) : (
                  <Navigation size={20} className="mr-2" />
                )}
                {loading ? '正在定位中...' : '開始自動定位'}
              </Button>
            </div>

            <Separator className="bg-gray-100" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Filter size={16} />
                    搜尋半徑: <span className="text-orange-600 font-bold">{radius[0]}m</span>
                  </Label>
                </div>
                <Slider
                  value={radius}
                  onValueChange={setRadius}
                  max={5000}
                  min={500}
                  step={100}
                  className="py-4"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                  <span>500m</span>
                  <span>5km</span>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Utensils size={16} />
                  料理類型
                </Label>
                <Select value={cuisine} onValueChange={setCuisine}>
                  <SelectTrigger className="h-11 border-gray-300">
                    <SelectValue placeholder="選擇類型" />
                  </SelectTrigger>
                  <SelectContent>
                    {CUISINES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="text-lg font-bold text-orange-500">$</span>
                  價位範圍
                </Label>
                <Select value={priceLevel} onValueChange={setPriceLevel}>
                  <SelectTrigger className="h-11 border-gray-300">
                    <SelectValue placeholder="選擇價位" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRICE_LEVELS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm flex items-start gap-3"
            >
              <Info size={18} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Section */}
        <div className="flex flex-col items-center justify-center py-6 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {restaurants.length > 0 ? `找到 ${restaurants.length} 間餐廳` : '準備好要吃什麼了嗎？'}
            </h2>
            <p className="text-gray-500">點擊下方按鈕，讓我們為您隨機挑選一間！</p>
          </div>

          <Button
            size="lg"
            disabled={restaurants.length === 0 || isPicking}
            onClick={pickRandomRestaurant}
            className={`
              h-20 w-20 rounded-full shadow-xl transition-all duration-300
              ${restaurants.length === 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 text-white hover:scale-110 active:scale-95'}
            `}
          >
            <div className={`transition-transform duration-500 ${isPicking ? 'rotate-[360deg]' : ''}`}>
              <RefreshCw size={32} />
            </div>
          </Button>
        </div>

        {/* Result Section */}
        <AnimatePresence>
          {(isPicking || selectedRestaurant) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-md mx-auto"
            >
              <Card className={`border-2 ${isPicking ? 'border-dashed border-orange-200' : 'border-orange-500'} shadow-2xl overflow-hidden`}>
                {isPicking ? (
                  <div className="p-12 flex flex-col items-center justify-center space-y-4">
                    <motion.div
                      animate={{ 
                        rotate: 360,
                        scale: [1, 1.2, 1]
                      }}
                      transition={{ 
                        rotate: { duration: 1, repeat: Infinity, ease: "linear" },
                        scale: { duration: 1.5, repeat: Infinity }
                      }}
                      className="text-orange-500"
                    >
                      <Utensils size={48} />
                    </motion.div>
                    <p className="text-orange-600 font-bold animate-pulse">挑選中...</p>
                  </div>
                ) : selectedRestaurant && (
                  <>
                    <CardHeader className="bg-orange-500 text-white">
                      <div className="flex justify-between items-start">
                        <Badge variant="secondary" className="bg-white/20 text-white border-none mb-2">
                          {selectedRestaurant.cuisine || '餐廳'}
                        </Badge>
                        <Utensils size={20} className="opacity-50" />
                      </div>
                      <CardTitle className="text-2xl font-bold">{selectedRestaurant.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin className="text-orange-500 shrink-0 mt-1" size={18} />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">地址</p>
                          <p className="text-sm text-gray-600">{selectedRestaurant.address}</p>
                        </div>
                      </div>

                      {selectedRestaurant.opening_hours && (
                        <div className="flex items-start gap-3">
                          <Clock className="text-orange-500 shrink-0 mt-1" size={18} />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">營業時間</p>
                            <p className="text-xs text-gray-600">{selectedRestaurant.opening_hours}</p>
                          </div>
                        </div>
                      )}

                      {selectedRestaurant.phone && (
                        <div className="flex items-start gap-3">
                          <Phone className="text-orange-500 shrink-0 mt-1" size={18} />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">電話</p>
                            <p className="text-sm text-gray-600">{selectedRestaurant.phone}</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="bg-gray-50 border-t border-gray-100 p-4 flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1 border-gray-300"
                        onClick={() => window.open(`https://www.openstreetmap.org/?mlat=${selectedRestaurant.lat}&mlon=${selectedRestaurant.lon}#map=18/${selectedRestaurant.lat}/${selectedRestaurant.lon}`, '_blank')}
                      >
                        <MapPin size={16} className="mr-2" />
                        查看地圖
                      </Button>
                      {selectedRestaurant.website && (
                        <Button 
                          variant="outline" 
                          className="flex-1 border-gray-300"
                          onClick={() => window.open(selectedRestaurant.website, '_blank')}
                        >
                          <ExternalLink size={16} className="mr-2" />
                          官方網站
                        </Button>
                      )}
                    </CardFooter>
                  </>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-400 text-xs">
        <p>© 2026 Lunch Picker • Powered by OpenStreetMap & Overpass API</p>
        <p className="mt-2 italic">不再為午餐吃什麼而煩惱</p>
      </footer>
    </div>
  );
}
