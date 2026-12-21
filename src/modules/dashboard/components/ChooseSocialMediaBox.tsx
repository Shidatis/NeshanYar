import { cn } from "st/utils/utils";

interface ChooseSocialMediaBoxProps {
    icon: React.ReactNode;
    selected: boolean;
    onSelect: () => void;
}

const ChooseSocialMediaBox = ({ icon, selected, onSelect }: ChooseSocialMediaBoxProps) => {
    return (
        <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "p-12x rounded-10r border text-font-default w-fit cursor-pointer transition-all duration-400 ease-in-out",
        selected
          ? "border-border-brand bg-surface-brandSubtle"
          : "border-border-subtle hover:border-border-brandSubtle",
      )}
    >
      {icon}
    </button>
    );
}

export default ChooseSocialMediaBox;