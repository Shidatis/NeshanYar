export type ModalRef<T = any> = {
  open: (payload?: T) => void;
  close: () => void;
  payload?: T;
};

export type useModalControllerType<T = any> = {
  ref: React.Ref<ModalRef<T>>;
  onOpen?: (data: T | undefined) => void;
  onClose?: () => void;
};

export type ModalRefType = React.Ref<ModalRef>;
