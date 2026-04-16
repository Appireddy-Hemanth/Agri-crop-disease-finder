import React from "react";
import { useLanguage } from '../hooks/useLanguage';

const icons = [
  "🧤", // gloves
  "😷", // mask
  "🌧️", // rain
  "🚫", // avoid overuse
  "🐄", // livestock
  "⏳", // withdrawal period
];

const defaultPrecautions = [
  "Wear gloves & mask",
  "Do not spray during rain",
  "Avoid overuse",
  "Keep away from livestock",
  "Follow withdrawal period",
];

export default function PrecautionChecklist({ precautions = defaultPrecautions }) {
  const { t } = useLanguage();
  return (
    <div className="my-6">
      <div className="rounded-xl p-5 bg-yellow-100 dark:bg-yellow-700 shadow-lg">
        <h3 className="font-semibold text-lg mb-2 text-yellow-900 dark:text-white">{t('precautionTitle')}</h3>
        <ul className="grid grid-cols-2 gap-3 text-yellow-900 dark:text-white">
          {precautions.map((item, idx) => (
            <li key={idx} className="flex items-center gap-2 text-sm">
              <span className="text-2xl">{icons[idx] || "⚠️"}</span> {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
