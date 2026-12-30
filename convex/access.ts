import type { RegisteredMutation, RegisteredQuery } from 'convex/server'
import {
  ConvexError,
  v,
  type ObjectType,
  type PropertyValidators,
  type VString,
} from 'convex/values'

import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import { isTableCode, WRONG_TABLE_CODE } from './tableCode'

/**
 * Who may use the live store: whoever sends the table's code. The code is the deployment's
 * `TABLE_CODE` environment variable and nowhere in the repository. Every function a page can call
 * is made with `tableQuery` or `tableMutation`, which check it before anything is read or written.
 */

/** Whether this is the table's code; without a code on the deployment nobody gets in. */
function knows(code: string): boolean {
  const expected = process.env.TABLE_CODE
  if (!expected) throw new Error('This deployment has no TABLE_CODE')
  return isTableCode(code, expected)
}

function requireCode(code: string): void {
  if (!knows(code)) throw new ConvexError(WRONG_TABLE_CODE)
}

type WithCode<Args extends PropertyValidators> = Args & { code: VString }

/** A read that needs the table's code: its handler gets the other arguments. */
export function tableQuery<Args extends PropertyValidators, Result>(definition: {
  args: Args
  handler: (ctx: QueryCtx, args: ObjectType<Args>) => Result
}): RegisteredQuery<'public', ObjectType<WithCode<Args>>, Result> {
  return query({
    args: { ...definition.args, code: v.string() },
    handler: (ctx: QueryCtx, { code, ...args }: { code: string }) => {
      requireCode(code)
      return definition.handler(ctx, args as ObjectType<Args>)
    },
  } as never) as never
}

/** A write that needs the table's code: its handler gets the other arguments. */
export function tableMutation<Args extends PropertyValidators, Result>(definition: {
  args: Args
  handler: (ctx: MutationCtx, args: ObjectType<Args>) => Result
}): RegisteredMutation<'public', ObjectType<WithCode<Args>>, Result> {
  return mutation({
    args: { ...definition.args, code: v.string() },
    handler: (ctx: MutationCtx, { code, ...args }: { code: string }) => {
      requireCode(code)
      return definition.handler(ctx, args as ObjectType<Args>)
    },
  } as never) as never
}

/** Whether what someone typed is the table's code: the one question anybody may ask. */
export const check = query({
  args: { code: v.string() },
  handler: (_ctx, args) => knows(args.code),
})
