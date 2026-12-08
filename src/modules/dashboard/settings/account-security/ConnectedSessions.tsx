"use client";

import { IconLogout, IconMonitor } from "icons";
import { useRef, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import {
  ConfirmationModal,
  type ConfirmationModalRef,
} from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import type {
  AuthSession,
  AuthSessionsData,
} from "./accountSecurity.types";

type Props = {
  enabled?: boolean;
};

const SessionRow = ({
  session,
  onRevoke,
  isRevoking,
}: {
  session: AuthSession;
  onRevoke: (session: AuthSession) => void;
  isRevoking: boolean;
}) => (
  <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border sm:flex-row sm:items-center sm:justify-between">
    <div className="gap-12x flex min-w-0 items-start">
      <div className="bg-surface-brandSubtle rounded-8r p-8x flex shrink-0 items-center justify-center">
        <IconMonitor className="text-font-brand" color="" width={24} height={24} />
      </div>
      <div className="gap-4x flex min-w-0 flex-col">
        <div className="gap-8x flex flex-wrap items-center">
          <span className="heading-6 truncate">
            {session.deviceLabel || "دستگاه ناشناس"}
          </span>
          {session.isCurrent ? (
            <Badge color="success" size="sm">
              دستگاه فعلی
            </Badge>
          ) : null}
        </div>
        <p className="body-base text-font-neutral">
          {`${session.osLabel || "—"} · ${session.browserLabel || "—"}`}
        </p>
        <p className="caption-md text-font-neutral" dir="ltr">
          {session.ip || "—"}
        </p>
        <p className="caption-md text-font-neutral">
          آخرین فعالیت:{" "}
          {session.lastSeenAt ? toJalali(session.lastSeenAt, true) : "—"}
        </p>
      </div>
    </div>
    {!session.isCurrent ? (
      <Button
        variant="outlined"
        color="error"
        className="w-full shrink-0 sm:w-auto"
        iconLeft={<IconLogout />}
        isPending={isRevoking}
        onPress={() => onRevoke(session)}
      >
        خروج از دستگاه
      </Button>
    ) : null}
  </div>
);

const ConnectedSessions = ({ enabled = true }: Props) => {
  const revokeOneRef = useRef<ConfirmationModalRef>(null);
  const revokeOthersRef = useRef<ConfirmationModalRef>(null);
  const [sessionToRevoke, setSessionToRevoke] = useState<AuthSession | null>(
    null,
  );

  const { data, isLoading } = useApiQuery<{ data?: AuthSessionsData }>({
    url: GetApi.authSessions.url,
    queryKey: GetApi.authSessions.key,
    queryOptions: { enabled },
  });

  const sessions = data?.data?.items ?? [];
  const hasOtherSessions = sessions.some((session) => !session.isCurrent);

  const { mutate: revokeSession, isPending: isRevokingOne } = useApiMutation({
    url: "",
    method: "DELETE",
    invalidateQueries: [GetApi.authSessions.key],
    successMessage: "دستگاه با موفقیت خارج شد",
    onSuccess: () => {
      setSessionToRevoke(null);
      revokeOneRef.current?.close();
    },
  });

  const { mutate: revokeOthers, isPending: isRevokingOthers } = useApiMutation({
    url: SendApi.revokeOtherSessions,
    method: "POST",
    invalidateQueries: [GetApi.authSessions.key],
    successMessage: "از بقیه دستگاه‌ها خارج شدید",
    onSuccess: () => revokeOthersRef.current?.close(),
  });

  const openRevokeOne = (session: AuthSession) => {
    setSessionToRevoke(session);
    revokeOneRef.current?.open();
  };

  return (
    <section className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex w-full flex-col border bg-surface-defaultWhite">
      <div className="gap-16x flex flex-col sm:flex-row sm:items-start sm:justify-between">
        <div className="gap-8x flex min-w-0 flex-col">
          <h3 className="heading-b6">دستگاه‌های متصل</h3>
          <p className="body-base text-font-neutral">
            نشست‌های فعال حساب خود را ببینید و در صورت نیاز خارج شوید.
          </p>
        </div>
        {hasOtherSessions ? (
          <Button
            variant="outlined"
            color="error"
            className="w-full shrink-0 sm:w-auto"
            iconLeft={<IconLogout />}
            onPress={() => revokeOthersRef.current?.open()}
          >
            خروج از بقیه دستگاه‌ها
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <LoadingSpinner fullPage={false} className="min-h-40 w-full" />
      ) : sessions.length === 0 ? (
        <p className="body-base text-font-neutral">
          دستگاه متصلی برای نمایش وجود ندارد.
        </p>
      ) : (
        <div className="gap-12x flex w-full flex-col">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              isRevoking={
                isRevokingOne && sessionToRevoke?.id === session.id
              }
              onRevoke={openRevokeOne}
            />
          ))}
        </div>
      )}

      <ConfirmationModal
        ref={revokeOneRef}
        title={`شما در حال خروج از دستگاه «${sessionToRevoke?.deviceLabel ?? ""}» هستید.`}
        description="در صورت تایید، این نشست بسته می‌شود و برای ورود دوباره باید دوباره وارد شوید."
        confirmButtonText="تایید خروج"
        isSubmiting={isRevokingOne}
        handleSubmit={() => {
          if (!sessionToRevoke) return;
          revokeSession(undefined, SendApi.revokeSession(sessionToRevoke.id));
        }}
      />
      <ConfirmationModal
        ref={revokeOthersRef}
        title="شما در حال خروج از بقیه دستگاه‌ها هستید."
        description="در صورت تایید، همه نشست‌ها به‌جز دستگاه فعلی بسته می‌شوند."
        confirmButtonText="تایید خروج"
        isSubmiting={isRevokingOthers}
        handleSubmit={() => revokeOthers(undefined)}
      />
    </section>
  );
};

export default ConnectedSessions;
