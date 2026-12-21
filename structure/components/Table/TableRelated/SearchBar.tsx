"use client";
import { cn } from "st/utils/utils";
import TextInput, { ITextInputProps } from "st/components/Form/TextInput";
// import { IconIcMagnifer } from "icons";
import React, { useEffect, useMemo, useState } from "react";

import { debounce } from "throttle-debounce";
import { IconClose, IconMagnifer } from "icons";

interface ISearchBarProps extends Omit<ITextInputProps, "onChange" | "value"> {
  search?: string;
  onSearchChange?: (search?: string) => void;
  searchPlaceHolder?: string;
  className?: string;
  clear?: boolean;
}

const SearchBar: React.FC<ISearchBarProps> = ({
  search,
  onSearchChange,
  searchPlaceHolder,
  className,
  clear,
  ...rest
}) => {
  const [innerSearch, setInnerSearch] = useState<string | undefined>(search);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInnerSearch(search);
  }, [search]);

  const debouncedSearchChange = useMemo(() => {
    return debounce(700, (value?: string) => {
      onSearchChange?.(value);
    });
  }, [onSearchChange]);

  const handleChange = (value?: string) => {
    setInnerSearch(value);
    debouncedSearchChange(value);
  };

  return (
    <TextInput
      value={innerSearch}
      onChange={handleChange}
      placeholder={searchPlaceHolder}
      className={cn("min-w-[180px] flex-1", className)}
      Right={<IconMagnifer className="text-font-neutral me-4x" />}
      Left={
        clear && innerSearch ? (
          <IconClose
            className="text-font-error cursor-pointer"
            onClick={() => handleChange(undefined)}
          />
        ) : undefined
      }
      hasSub={false}
      size="sm"
      {...rest}
    />
  );
};

export default SearchBar;
