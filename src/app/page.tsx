// Scaffold placeholder. The real catalog home lands in slice 3 (build/catalog-ui).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="band-dark px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-muted-foreground">Rutledge Logic Labs</p>
          <h1 className="mt-2 text-4xl font-semibold">Free tools, built in the open.</h1>
          <p className="mt-4 max-w-prose text-muted-foreground">
            The first tools are on the way.
          </p>
        </div>
      </section>
      <div className="prism-rule" />
    </main>
  );
}
