type Experiment = {
  id: number
  slug: string
  title: string
  description: string
  type: 'dom' | 'webgl' | 'hybrid'
  date: string
  status: 'draft' | 'published'
  cover: string | null
  postUrl: string | null
}

const metadataFiles = import.meta.glob<Experiment>('../../experiments/*/metadata.json', {
  eager: true,
  import: 'default',
})

const allExperiments = Object.values(metadataFiles).sort((a, b) => a.id - b.id)
const experiments = import.meta.env.DEV
  ? allExperiments
  : allExperiments.filter((item) => item.status === 'published')

function ExperimentCard({ item }: { item: Experiment }) {
  const href = `/experiments/${item.slug}/`

  return (
    <article className="group">
      <a className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href={href}>
        <div className="relative grid aspect-[5/4] place-items-center overflow-hidden bg-[#202225]">
          {item.cover ? (
            <img className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" src={item.cover} alt={`Preview of ${item.title}`} loading="lazy" />
          ) : (
            <div aria-hidden="true" className="grid size-20 place-items-center rounded-full border border-white/10 text-sm tracking-widest text-white/35 transition-transform duration-700 group-hover:rotate-45">{String(item.id).padStart(3, '0')}</div>
          )}
          {item.status === 'draft' && <span className="absolute left-4 top-4 bg-black/60 px-2 py-1 text-[10px] uppercase tracking-[.2em] text-white/70">Local draft</span>}
          <span className="absolute bottom-4 right-4 grid size-9 translate-y-1 place-items-center border border-white/25 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true">↗</span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-medium tracking-tight text-white">{item.title}</h2>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-[#92969a]">{item.description}</p>
          </div>
          <span className="pt-1 text-[10px] uppercase tracking-[.17em] text-[#90959b]">{item.type}</span>
        </div>
      </a>
    </article>
  )
}

export default function App() {
  const published = allExperiments.filter((e) => e.status === 'published').length

  return (
    <div className="min-h-dvh bg-[#0e0f10] font-sans text-[#f7f3eb] antialiased selection:bg-[#d4c7ad] selection:text-black">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 md:px-10">
        <a href="/" className="text-[13px] font-semibold tracking-[-.015em]">CREATIVE LAB<span className="text-[#888c91]">®</span></a>
        <span className="text-[11px] tracking-[.16em] text-[#888c91] uppercase">Independent studies / {String(published).padStart(2, '0')} published</span>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-24 pt-20 md:px-10 md:pt-32">
        <div className="mb-16 max-w-4xl">
          <p className="mb-5 font-mono text-xs tracking-[.18em] text-[#92969a] uppercase">An ongoing collection / 2026</p>
          <h1 className="text-balance text-[clamp(3rem,8.6vw,7.5rem)] leading-[.99] font-medium tracking-[-.075em]">Experiments<br /><span className="text-[#8b8e91]">in interaction.</span></h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-[#9a9da2] md:text-lg">Small, independent explorations of motion, space, material and the feel of digital things.</p>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 py-5 text-[11px] uppercase tracking-[.15em] text-[#888c91]">
          <span>Selected studies</span><span>{String(experiments.length).padStart(2, '0')} / 20</span>
        </div>

        {experiments.length ? (
          <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
            {experiments.map((experiment) => <ExperimentCard key={experiment.slug} item={experiment} />)}
          </div>
        ) : (
          <div className="grid min-h-72 place-items-center border border-dashed border-white/15 px-5 text-center">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[.2em] text-[#72777d]">No published pieces yet</span>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#afb1b4]">The first experiment will appear here when it is completed and published.</p>
              {import.meta.env.DEV && <p className="mt-3 font-mono text-xs text-[#777b80]">Create one with npm run lab:new</p>}
            </div>
          </div>
        )}
      </main>
      <footer className="mx-auto flex max-w-7xl justify-between border-t border-white/15 px-6 py-8 text-[11px] text-[#7c8085] md:px-10"><span>Creative Lab</span><span>Code × Motion × Interaction</span></footer>
    </div>
  )
}
