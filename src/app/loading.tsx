export default function Loading() {
  return (
    <div className="container-page py-8" aria-busy="true" aria-label="Cargando">
      <div className="skeleton mb-6 h-8 w-64" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] w-full rounded-2xl" />
            <div className="skeleton mt-3 h-4 w-20" />
            <div className="skeleton mt-2 h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
