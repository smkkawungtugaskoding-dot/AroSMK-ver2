import React from 'react';

interface SchoolLogoProps {
  logoBase64?: string;
  schoolName?: string;
  sizeClass?: string;
}

export const SchoolLogo: React.FC<SchoolLogoProps> = ({
  logoBase64,
  schoolName = 'AroSMK',
  sizeClass = 'w-14 h-14',
}) => {
  if (logoBase64 && logoBase64.trim() !== '') {
    return (
      <img
        src={logoBase64}
        alt={`Logo ${schoolName}`}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0`}
      aria-label={`Logo ${schoolName}`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="w-2/3 h-2/3"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M24 7L6 16L24 25L42 16L24 7Z"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M12 19.5V31C12 35.4 17.4 39 24 39C30.6 39 36 35.4 36 31V19.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 17.5V29"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
