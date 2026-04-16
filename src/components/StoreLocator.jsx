import React, { useState } from "react";
import { useLanguage } from '../hooks/useLanguage';

const mockStores = [
  {
    name: "Agro Fertilizer Center",
    distance: "1.2 km",
    rating: 4.5,
    phone: "+91 9876543210",
    mapsUrl: "https://maps.google.com/?q=Agro+Fertilizer+Center",
  },
  {
    name: "GreenGrow Seeds & Pesticides",
    distance: "2.0 km",
    rating: 4.2,
    phone: "+91 9123456780",
    mapsUrl: "https://maps.google.com/?q=GreenGrow+Seeds+Pesticides",
  },
  {
    name: "Farmers Supply Store",
    distance: "2.8 km",
    rating: 4.0,
    phone: "+91 9988776655",
    mapsUrl: "https://maps.google.com/?q=Farmers+Supply+Store",
  },
];

export default function StoreLocator() {
  const { t } = useLanguage();
  const [showStores, setShowStores] = useState(false);

  return (
    <div className="my-6">
      <button
        className="px-6 py-3 rounded-xl bg-green-600 text-white font-semibold shadow-lg hover:scale-105 transition-transform"
        onClick={() => setShowStores((v) => !v)}
      >
        🛒 {t('storeTitle')}
      </button>
      {showStores && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockStores.map((store, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 bg-white/70 dark:bg-gray-900/40 shadow-lg hover:scale-105 transition-transform flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-lg">{store.name}</span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{store.distance}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-yellow-500">⭐</span> {store.rating}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-blue-500">📞</span>
                <a href={`tel:${store.phone}`} className="underline">
                  {store.phone}
                </a>
              </div>
              <a
                href={store.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-center hover:bg-blue-700 transition-colors"
              >
                🗺 Open in Maps
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
