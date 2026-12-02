type LoanStepShellProps = {
  children: React.ReactNode;
  title: string;
  footer?: React.ReactNode;
};

const LoanStepShell = ({ children, title, footer }: LoanStepShellProps) => {
  return (
    <div className="gap-24x rounded-16r bg-surface-default border-border-brand py-32x px-16x md:p-32x flex flex-col border ">
      <h5 className="heading-b5 text-font-default">{title}</h5>
      {children}
      {footer}
    </div>
  );
};

export default LoanStepShell;
