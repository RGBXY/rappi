"use client";

import React from "react";

export interface TabItem {
  id?: string; // Opsional jika id berbeda dari label
  label: string;
  badge?: number | string;
}

interface TabNavigationProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabLabel: string) => void;
  className?: string;
}

export default function TabNavigation({
  tabs,
  activeTab,
  onChange,
  className = "",
}: TabNavigationProps) {
  return (
    <div
      className={`flex items-center gap-2 overflow-x-auto bg-gray-200/70 border border-gray-300/60 p-2 rounded-2xl ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.label;

        return (
          <button
            key={tab.label}
            type="button"
            onClick={() => onChange(tab.label)}
            className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl text-base whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? "bg-white border-2 border-emerald-600 text-emerald-950 shadow-xs font-bold"
                : "text-gray-700 hover:text-gray-950 hover:bg-gray-300/70 font-semibold"
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}