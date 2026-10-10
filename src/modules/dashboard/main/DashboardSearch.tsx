"use client";

import { IconMagnifer } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";

type DashboardSearchProps = {
  withButton?: boolean;
  className?: string;
};

const DashboardSearch = ({ withButton, className }: DashboardSearchProps) => {
  const [search, setSearch] = useState("");

  return (
    <TextInput
      value={search}
      onChange={(value) => setSearch(value ?? "")}
      placeholder="جستجو مشتری، پروژه، نام‌طرح و ..."
      size="sm"
      className={className}
      groupClassName="h-10.5"
      Right={<IconMagnifer className="text-font-neutral shrink-0" />}
      Left={
        withButton ? (
          <Button
            size="sm"
            aria-label="جستجو"
            iconLeft={<IconMagnifer width={20} height={20} />}
          />
        ) : undefined
      }
    />
  );
};

export default DashboardSearch;
