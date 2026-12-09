export const parseOptions = (value) => {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const parts = list
    .flatMap((entry) => String(entry).split(/[,/|]+/))
    .map((entry) => entry.replace(/[[\]"']/g, "").trim())
    .filter(Boolean);
  return [...new Set(parts)];
};

const colorClasses = {
  red: "bg-red-500",
  blue: "bg-blue-500",
  navy: "bg-blue-900",
  green: "bg-green-500",
  olive: "bg-green-700",
  black: "bg-black",
  white: "bg-white",
  gray: "bg-gray-400",
  grey: "bg-gray-400",
  yellow: "bg-yellow-400",
  orange: "bg-orange-500",
  pink: "bg-pink-400",
  purple: "bg-purple-500",
  brown: "bg-amber-800",
  maroon: "bg-red-900",
  beige: "bg-amber-100",
};

export const colorClass = (color) => colorClasses[String(color).trim().toLowerCase()] || "bg-gray-400";
