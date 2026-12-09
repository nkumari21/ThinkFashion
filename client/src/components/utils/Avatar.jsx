import React, { useEffect, useState } from "react";
import { assetUrl } from "../../utils/api";

const Avatar = ({ src, name = "", className = "h-9 w-9", ringClassName = "" }) => {
  const [failed, setFailed] = useState(false);
  const url = src ? assetUrl(src) : "";

  useEffect(() => setFailed(false), [url]);

  if (!url || failed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-semibold uppercase text-white ${className} ${ringClassName}`}
        aria-hidden="true"
      >
        {(name || "?").trim().charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full object-cover ${className} ${ringClassName}`}
    />
  );
};

export default Avatar;
