import { IconClose } from "icons";
import { cn, truncateString } from "st/utils/utils";

interface props {
  hrefs?: string[];
  handleDelete?: (href?: string) => void;
  multiple?: boolean;
}

const ImageDisplayText2 = ({ hrefs, handleDelete, multiple = false }: props) => {
  return (
    <div className={cn("gap-24x grid grid-cols-1", multiple ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2" : "")}>
      {hrefs?.map((it) => (
        <div key={it} className="gap-16x flex justify-between flex-row-reverse">
          <a
            className="hover:text-font-accent hover:underline"
            href={it}
            target="blank"
          >
            {truncateString(it, 15, "start")}
          </a>
          <IconClose
            onClick={() => handleDelete(it)}
            className="text-font-error cursor-pointer"
          />
        </div>
      ))}
    </div>
  );
};

export default ImageDisplayText2;
