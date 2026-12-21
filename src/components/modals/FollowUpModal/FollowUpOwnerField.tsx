import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";
import { useUserStore } from "st/store/user";

type Props = {
  owner?: ComboOption;
  onChange: (owner: ComboOption | null) => void;
};

export default function FollowUpOwnerField({ owner, onChange }: Props) {
  const workspaceId = useUserStore((state) => state.user?.activeWorkspace?.id);
  if (!workspaceId) return null;

  return (
    <ComboboxData
      url={GetApi.workspaceMembers.url(workspaceId)}
      queryKey={GetApi.workspaceMembers.key(workspaceId)}
      datakey="data"
      id="userId"
      label="fullName"
      params={{ joined: true }}
    >
      <Combobox
        label="مسئول پرونده"
        value={owner ?? null}
        onChange={onChange}
        state={owner ? "withValue" : "default"}
        placeholder="مسئول پرونده را انتخاب کنید"
        hasClear={false}
        canSearch
        portal
      />
    </ComboboxData>
  );
}
