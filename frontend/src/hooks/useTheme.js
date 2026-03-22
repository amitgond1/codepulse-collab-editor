import { useEffect, useState } from "react";

const getInitialTheme = () => {
  const storedTheme = localStorage.getItem("cp_theme");
  if (storedTheme === "dark" || storedTheme === "light") {
    return storedTheme;
  }
  return "light";
};

const useTheme = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", theme === "dark");
    localStorage.setItem("cp_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  return { theme, toggleTheme };
};

export default useTheme;
