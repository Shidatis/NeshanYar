import Button from "st/components/Button";
import Modal from "st/components/Modal/Modal";

/** Toolbar "open" with a non-empty page: confirm replacing the design. */
const WorkspaceOpenDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: () => void;
}) => (
  <Modal
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    modalName="طرح فعلی پاک و فایل جدید جایگزین شود؟"
    modalClassName="max-w-sm"
    isDismissable
  >
    <p className="heading-4 text-font-error">
      طرح فعلی پاک و فایل جدید جایگزین شود؟
    </p>
    <div className="flex justify-end gap-2">
      <Button autoFocus variant="outlined" onPress={() => onOpenChange(false)}>
        انصراف
      </Button>
      <Button color="error" onPress={onConfirm}>
        باز کردن فایل
      </Button>
    </div>
  </Modal>
);

export default WorkspaceOpenDialog;
