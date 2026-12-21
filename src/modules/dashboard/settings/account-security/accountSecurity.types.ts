export type AuthSession = {
  id: string;
  deviceLabel: string;
  osLabel: string;
  browserLabel: string;
  ip: string;
  lastSeenAt: string;
  createdAt: string;
  isCurrent: boolean;
};

export type AuthSessionsData = {
  items?: AuthSession[];
};

export type ChangePasswordBody = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};
