import { useCallback, useEffect, useState } from 'react'

import { Button } from '#/components/ui/button'
import { Inline, Stack } from '#/components/ui/layout'
import { abilityBrief, type PcImportDraft } from '#/lib/ddb-import/draft'
import { draftDdbImport, saveRecordEdits } from '#/lib/dev-records'

type State =
  | { status: 'loading' }
  | { status: 'failed'; error: string }
  | { status: 'ready' | 'saving' | 'saved'; draft: PcImportDraft; error?: string }

/**
 * The DM's review of a PC's D&D Beyond import, in local dev: the draft's diff of the PC's data
 * file and its lists, saved with one click through the dev write-back.
 */
export function DdbImportReview({ pcKey, name }: { pcKey: string; name: string }) {
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(() => {
    setState({ status: 'loading' })
    draftDdbImport(pcKey).then(
      (draft) => setState({ status: 'ready', draft }),
      (error: Error) => setState({ status: 'failed', error: error.message }),
    )
  }, [pcKey])

  useEffect(load, [load])

  async function save(draft: PcImportDraft) {
    setState({ status: 'saving', draft })
    try {
      await saveRecordEdits('pc', pcKey, draft.edits)
      setState({ status: 'saved', draft })
    } catch (error) {
      setState({ status: 'ready', draft, error: (error as Error).message })
    }
  }

  return (
    <Stack gap="lg" className="mx-auto max-w-4xl p-6">
      <Inline justify="between" gap="md">
        <h1 className="text-xl font-semibold">Import {name} from D&amp;D Beyond</h1>
        <Button size="sm" onClick={load} disabled={state.status === 'loading'}>
          Read the sheet again
        </Button>
      </Inline>
      {state.status === 'loading' ? (
        <p className="text-muted-foreground">Reading the public sheet…</p>
      ) : state.status === 'failed' ? (
        <p role="alert" className="border-destructive text-destructive rounded-lg border p-4">
          {state.error}
        </p>
      ) : (
        <DraftReview state={state} onSave={() => void save(state.draft)} />
      )}
    </Stack>
  )
}

function DraftReview({
  state,
  onSave,
}: {
  state: Extract<State, { draft: PcImportDraft }>
  onSave: () => void
}) {
  const { draft } = state
  return (
    <Stack gap="lg">
      {draft.edits.length === 0 ? (
        <p>No changes: {draft.pc.file} already matches the sheet.</p>
      ) : (
        <>
          <Inline gap="md">
            <Button variant="primary" onClick={onSave} disabled={state.status !== 'ready'}>
              {state.status === 'saving' ? 'Saving…' : state.status === 'saved' ? 'Saved' : 'Save'}
            </Button>
            <span className="text-muted-foreground text-sm">
              {state.status === 'saved'
                ? `Saved to ${draft.pc.file}.`
                : `${draft.changes.length} changes to ${draft.pc.file}`}
            </span>
          </Inline>
          {state.error ? (
            <p role="alert" className="text-destructive">
              {state.error}
            </p>
          ) : null}
          <List title="Changes" items={draft.changes} />
          <pre className="border-border bg-card overflow-x-auto rounded-lg border p-3 text-xs leading-5">
            {draft.diff.split('\n').map((line, index) => (
              <div
                key={index}
                className={
                  line.startsWith('+')
                    ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                    : line.startsWith('-')
                      ? 'bg-red-500/10 text-red-700 dark:text-red-400'
                      : line.startsWith('@@')
                        ? 'text-muted-foreground'
                        : undefined
                }
              >
                {line || ' '}
              </div>
            ))}
          </pre>
        </>
      )}
      {draft.toWrite.length > 0 ? (
        <section className="grid gap-2">
          <h2 className="font-semibold">New: needs rules text and an icon</h2>
          <ul className="grid gap-2 text-sm">
            {draft.toWrite.map((entry) => (
              <li key={`${entry.kind}:${entry.name}`}>
                <details>
                  <summary>
                    {entry.kind} <strong>{entry.name}</strong> ({entry.source})
                  </summary>
                  <p className="text-muted-foreground mt-1">
                    Brief for an agent: {abilityBrief(draft.pc.name, entry)}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <List
        title="No library entry (add it, then import again)"
        items={[
          ...draft.unmatched.spells.map((name) => `Spell ${name}`),
          ...draft.unmatched.proficiencies.map((name) => `Training ${name}`),
        ]}
      />
      <List title="Not imported" items={draft.notImported} />
      <List title="Kept from our data" items={draft.kept} />
      {draft.unwritten.length > 0 ? (
        <details className="text-sm">
          <summary className="font-semibold">
            On the sheet, not written out as an ability ({draft.unwritten.length})
          </summary>
          <ul className="mt-2 list-disc pl-5">
            {draft.unwritten.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </Stack>
  )
}

function List({ title, items }: { title: string; items: readonly string[] }) {
  if (items.length === 0) return null
  return (
    <section className="grid gap-1">
      <h2 className="font-semibold">{title}</h2>
      <ul className="list-disc pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
