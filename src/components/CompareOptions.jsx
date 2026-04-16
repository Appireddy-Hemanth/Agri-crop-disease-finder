import React from "react";
import { useLanguage } from '../hooks/useLanguage';

export default function CompareOptions({ treatment, fertilizer }) {
  const { t } = useLanguage();
  if (!treatment || !fertilizer) return null;
  return (
    <div className="my-6">
      <div className="rounded-xl p-5 bg-purple-100 dark:bg-purple-700 shadow-lg">
        <h3 className="font-semibold text-lg mb-2 text-purple-900 dark:text-white">{t('compareTitle')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-1 text-purple-900 dark:text-white">{t('chemical')}</h4>
            <ul className="text-sm space-y-1 text-purple-900 dark:text-white">
              <li><strong>{t('cost')}:</strong> {treatment.estimated_cost}</li>
              <li><strong>{t('recoverySpeed')}:</strong> {t('fast')}</li>
              <li><strong>{t('envImpact')}:</strong> {t('moderate')}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-1 text-purple-900 dark:text-white">{t('organic')}</h4>
            <ul className="text-sm space-y-1 text-purple-900 dark:text-white">
              <li><strong>{t('cost')}:</strong> {t('low')}</li>
              <li><strong>{t('recoverySpeed')}:</strong> {t('slow')}</li>
              <li><strong>{t('envImpact')}:</strong> {t('low')}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
