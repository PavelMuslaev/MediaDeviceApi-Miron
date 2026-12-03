export default function Loading() {
  return (
    <div className="page" role="status">
      <span className="sr-only">Загружаем страницу…</span>
      <div className="skeleton-title" />
      <div className="skeleton-grid">
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    </div>
  );
}
