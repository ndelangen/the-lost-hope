/** A creature ability's key in a fight's use counts: its timing and its name. */
export function abilityKey(timing: string, name: string) {
  return `${timing}:${name}`
}
