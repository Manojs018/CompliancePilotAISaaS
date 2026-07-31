import { Card } from "./ui";

export function SocialProof() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-6 md:py-12">
      <Card>
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Trusted by</div>
            <div className="mt-3 text-2xl font-semibold">Security, platform, and compliance teams</div>
          </div>
          <div className="md:col-span-2 grid gap-4 md:grid-cols-3">
            {["SOC2-ready reporting", "GitHub native workflow", "Audit-friendly change history"].map(
              (item) => (
                <div key={item} className="rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
                  {item}
                </div>
              )
            )}
          </div>
        </div>
      </Card>
    </section>
  );
}

