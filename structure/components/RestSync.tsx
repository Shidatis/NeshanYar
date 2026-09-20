import React, { PropsWithChildren } from "react";
import Spinner from "./Spinner";

interface IRestSyncProps extends PropsWithChildren {
  isSuccess?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  refetch?: VoidFunction;
}

const RestSync: React.FC<IRestSyncProps> = ({
  children,
  isLoading,
  isError,
  isSuccess,
  refetch,
}) => {
  if (isLoading)
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner size={100} />
          <h3 className="body-md">در حال دریافت اطلاعات...</h3>
        </div>
      </div>
    );

  if (isError)
    return (
      <div className="body-md text-font-error gap-4x flex h-full w-full flex-col items-center justify-center">
        <span> خطا در دریافت اطلاعات</span>
        {refetch && (
          <span
            className="flex cursor-pointer items-center justify-center select-none"
            onClick={refetch}
          >
            <span>تلاش دوباره</span>
            {/* <IoRefreshOutline size={24} /> */}
          </span>
        )}
      </div>
    );
  if (isSuccess) return children;

  return <div> مشکلی بوجود آمده است</div>;
};

export default RestSync;
