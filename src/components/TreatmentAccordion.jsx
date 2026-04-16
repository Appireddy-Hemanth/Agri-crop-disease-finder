import React from "react";
import { useLanguage } from '../hooks/useLanguage';

export default function TreatmentAccordion({ treatment }) {
  const { t } = useLanguage();
  if (!treatment) return null;
  return (
    <div className="my-6">
      <div className="rounded-xl p-5 bg-blue-100 dark:bg-blue-700 shadow-lg">
        <h3 className="font-semibold text-lg mb-2 text-blue-900 dark:text-white">{t('treatmentTitle')}</h3>
        <ul className="space-y-1 text-sm text-blue-900 dark:text-white">
          <li><strong>{t('pesticide')}:</strong> {treatment.pesticide_name}</li>
          <li><strong>{t('activeIngredient')}:</strong> {treatment.active_ingredient}</li>
          <li><strong>{t('dosage')}:</strong> {treatment.dosage}</li>
          <li><strong>{t('sprayFrequency')}:</strong> {treatment.spray_frequency}</li>
          <li><strong>{t('duration')}:</strong> {treatment.duration}</li>
          <li><strong>{t('safetyPeriod')}:</strong> {treatment.safety_waiting_period}</li>
          <li><strong>{t('estimatedCost')}:</strong> {treatment.estimated_cost}</li>
        </ul>
      </div>
    </div>
  );
}
