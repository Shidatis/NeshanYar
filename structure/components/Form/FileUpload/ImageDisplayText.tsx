import { IconClose } from "icons";
import React from "react";
import { cn, truncateString } from "st/utils/utils";

const ImageDisplayText = ({ hrefs, handleDelete }) => {
  return (
    <div
      className={cn("gap-8x  rounded-8r flex w-full flex-wrap items-center")}
    >
      {hrefs.map((it) => (
        <div
          key={it}
          className="p-8x gap-8x bg-surface-default flex w-fit items-center rounded-8r"
        >
          <span>{truncateString(it, 15, "start")}</span>
          <IconClose onClick={handleDelete} className="cursor-pointer" />
        </div>
      ))}
    </div>
  );
};

export default ImageDisplayText;
