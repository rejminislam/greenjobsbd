export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="bg-navy-800">
      <div className="container-page py-10 sm:py-14">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-navy-100">{intro}</p>}
      </div>
    </section>
  );
}
