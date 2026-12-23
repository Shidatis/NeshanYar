import AuthGuard from "st/provider/AuthGuard";
import { SURVEY_USER_ROLES } from "st/store/user";
import { PropsWithChildren } from "react";

export default function SurveyLayout({ children }: PropsWithChildren) {
  return <AuthGuard roles={SURVEY_USER_ROLES}>{children}</AuthGuard>;
}
