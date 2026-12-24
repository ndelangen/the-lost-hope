import type { Suggestion } from '#/definitions/suggestion'

/** The part of `/play`'s address that opens the suggestions: `/play?pc=devan#suggestions`. */
export const SUGGESTIONS_HASH = 'suggestions'

/** What the player sent for one suggestion, and the suggestion as it was then. */
export type SuggestionAnswer = { choice?: string; text?: string; asked: string }

/** This device's answers: by the PC's key, then the suggestion's. */
export type SuggestionAnswers = Readonly<Record<string, Readonly<Record<string, SuggestionAnswer>>>>

/** A suggestion's wording: when it changes, the player is asked again. */
export const askedNow = (suggestion: Suggestion) =>
  JSON.stringify([suggestion.title, suggestion.text, suggestion.options, suggestion.reply ?? null])

/** Whether the player's answer still answers the suggestion as it reads now. */
export const isAnswered = (suggestion: Suggestion, answer: SuggestionAnswer | undefined) =>
  answer?.asked === askedNow(suggestion)

/** The suggestions still waiting for the player. */
export const openSuggestions = (
  suggestions: readonly Suggestion[],
  answers: Readonly<Record<string, SuggestionAnswer>> = {},
) => suggestions.filter((suggestion) => !isAnswered(suggestion, answers[suggestion.key]))

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Read stored answers, dropping whatever isn't one. */
export function readAnswers(stored: unknown): SuggestionAnswers {
  if (!isRecord(stored)) return {}
  return Object.fromEntries(
    Object.entries(stored)
      .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]))
      .map(([pc, answers]) => [
        pc,
        Object.fromEntries(
          Object.entries(answers).flatMap(([key, answer]) =>
            isRecord(answer) && typeof answer.asked === 'string'
              ? [
                  [
                    key,
                    {
                      asked: answer.asked,
                      ...(typeof answer.choice === 'string' ? { choice: answer.choice } : {}),
                      ...(typeof answer.text === 'string' ? { text: answer.text } : {}),
                    },
                  ],
                ]
              : [],
          ),
        ),
      ]),
  )
}
