export default function LoadingSpinner({
    color = "primary",
  }: {
    color?: "primary" | "secondary" | "accent" | "success" | "warning" | "error";
  }) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className={`border-border-${color} h-8 w-8 animate-spin rounded-full border-2 border-t-transparent`} />
      </div>
    );
  }