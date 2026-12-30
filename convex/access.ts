import type { RegisteredMutation, RegisteredQuery } from 'convex/server'
import {
  ConvexError,
  v,
  type ObjectType,
  type PropertyValidators,
  type VString,
} from 'convex/values'

import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import { personWithCode, WRONG_TABLE_CODE } from './tableCode'

/**
 * Who may use the live store: whoever sends the code of someone at the table. The codes are the
 * deployment's `TABLE_CODES` environment variable, `{"<name>": "<code>"}`, and nowhere in the
 * repository. Every function a page can call is made with `tableQuery` or `tableMutation`, which
 * check the code before anything is read or written.
 */

/** Whose code this is, if anyone's; without codes on the deployment nobody gets in. */
function personOf(code: string): string | undefined {
  const codes = process.env.TABLE_CODES
  if (!codes) throw new Error('This deployment has no TABLE_CODES')
  return personWithCode(code, JSON.parse(codes) as Record<string, string>)
}

function requirePerson(code: string): string {
  const person = personOf(code)
  if (person === undefined) throw new ConvexError(WRONG_TABLE_CODE)
  return person
}

type WithCode<Args extends PropertyValidators> = Args & { code: VString }

/** What a write gets: the store, and whose code was sent, which the bag log keeps. */
export type TableMutationCtx = MutationCtx & { person: string }

/** A read that needs a code: its handler gets the other arguments. */
export function tableQuery<Args extends PropertyValidators, Result>(definition: {
  args: Args
  handler: (ctx: QueryCtx, args: ObjectType<Args>) => Result
}): RegisteredQuery<'public', ObjectType<WithCode<Args>>, Result> {
  return query({
    args: { ...definition.args, code: v.string() },
    handler: (ctx: QueryCtx, { code, ...args }: { code: string }) => {
      requirePerson(code)
      return definition.handler(ctx, args as ObjectType<Args>)
    },
  } as never) as never
}

/** A write that needs a code: its handler gets the other arguments. */
export function tableMutation<Args extends PropertyValidators, Result>(definition: {
  args: Args
  handler: (ctx: TableMutationCtx, args: ObjectType<Args>) => Result
}): RegisteredMutation<'public', ObjectType<WithCode<Args>>, Result> {
  return mutation({
    args: { ...definition.args, code: v.string() },
    handler: (ctx: MutationCtx, { code, ...args }: { code: string }) =>
      definition.handler({ ...ctx, person: requirePerson(code) }, args as ObjectType<Args>),
  } as never) as never
}

/** Whether what someone typed is a code of the table: the one question anybody may ask. */
export const check = query({
  args: { code: v.string() },
  handler: (_ctx, args) => personOf(args.code) !== undefined,
})
