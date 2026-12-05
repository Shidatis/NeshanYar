const DocumentsTab = () => {
  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">احراز هویت مشتری</h6>
        <p className="body-base">
          از این بخش اطلاعات مربوط به شخص درخواست دهنده را مشاهده کنید.
        </p>
      </div>
      <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"></div>
    </div>
  );
};

export default DocumentsTab;

function DocumentCard({
  title,
  status,
  link,
}: {
  title: string;
  status: string;
  link: string;
}) {
  return (
    <div className="p-16xgap-8x flex flex-col">
      <h6 className="heading-b6">{title}</h6>
      <p className="body-base">{status}</p>
      <a href={link} className="body-base">
        {link}
      </a>
    </div>
  );
}
