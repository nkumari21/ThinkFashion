import React, { useEffect } from "react";
import { useSelector } from "react-redux";

const ThemeProvider = ({ children }) => {
  const { theme } = useSelector((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  return (
    <div className={theme}>
      <div className="bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-200 min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default ThemeProvider;
