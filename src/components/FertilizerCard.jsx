import React from "react";
import { useLanguage } from '../hooks/useLanguage';

export default function FertilizerCard({ fertilizer }) {
  const { t } = useLanguage();
  if (!fertilizer) return null;
  return (
    <div className="my-6">
      <div className="rounded-xl p-5 bg-green-100 dark:bg-green-700 shadow-lg">
        <h3 className="font-semibold text-lg mb-2 text-green-900 dark:text-white">{t('fertilizerTitle')}</h3>
        <ul className="space-y-1 text-sm text-green-900 dark:text-white">
          <li><strong>{t('recommendedFert')}:</strong> {fertilizer.fertilizer_name}</li>
          <li><strong>{t('nutrientType')}:</strong> {fertilizer.nutrient_type}</li>
          <li><strong>{t('soilCorrection')}:</strong> {fertilizer.soil_correction_suggestion}</li>
          <li><strong>{t('organicOption')}:</strong> {fertilizer.organic_option}</li>
        </ul>
      </div>
    </div>
  );
}
