"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { whatsappTheme } from "../../shared/whatsappTheme.js";
import { defaults } from "../../shared/settings.js";
const Context = createContext(null);
export const useSite = () => useContext(Context);
export function applyTheme(s) {
  const root = document.documentElement;
  root.dataset.theme = s.theme;
  for (const [key, value] of Object.entries(whatsappTheme(s))) {
    root.style.setProperty(key, value);
  }
}
export function SiteProvider({ children, initialSettings = defaults }) {
  const [settings, setSettings] = useState(initialSettings),
    [topic, setTopic] = useState(null);
  useEffect(() => applyTheme(settings), [settings]);
  return (
    <Context.Provider
      value={{
        settings,
        setSettings,
        shortName:
          settings.name === "Mehr Matrimonial" ? "Mehr" : settings.name,
        topic,
        setTopic,
      }}
    >
      {children}
    </Context.Provider>
  );
}
