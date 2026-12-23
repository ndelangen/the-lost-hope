---
name: make-play-ready
description: Create or upgrade tabletop RPG material a GM can run at the table, including creature and NPC profiles, encounters, adventures, traps, and shop stock. Generate matching illustrations for playable material that calls for art. Use when the user asks to make material play-ready, encounter-ready, or runnable, or to turn reference entries into usable table material. Use the campaign's own workflow for canon changes.
---

# Make tabletop material play-ready

Give the GM enough information to introduce the material, answer likely player choices, resolve their consequences, and keep the session moving. Match the ruleset, edition, and format the user intends to use.

## Establish what belongs at the table

- Read the existing entry and a nearby playable example. Identify the premise, lore, and rules decisions the user already made. Preserve them unless the request changes them.
- Identify the moment the GM will reach for this material and the decisions they must make then. Fill gaps that would force a lookup or an improvised ruling. Put rules needed in the moment closest to where they apply.
- Check for an existing entity, including aliases, reprints, and variants. In a library, update the exact match by kind, canonical ID, publication, and edition. Reuse shared rules and linked entities where the GM can reach them during play.

## Make the rules runnable

Use the checks that fit the material.

| Material                           | What the GM needs                                                                                                                                                                                                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creature or NPC                    | Starting state, relevant stats, available actions, targets and ranges, rolls, defenses, damage or effects, and how those effects end. Include encounter-specific tactics when they affect play. For a noncombatant, use its published procedure and any stats it actually gives. |
| Scene, encounter, or adventure     | An opening situation, what players can see or learn, what the other actors want, meaningful approaches, and consequences that lead somewhere. Make essential information reachable when a plausible approach fails. Keep hidden information in the GM-facing layer.              |
| Trap, hazard, or persistent effect | The tell or discovery method if one exists, trigger, timing, who is affected, immediate consequences, and how to avoid, suppress, or end it.                                                                                                                                     |
| Item or shop                       | What is available, price and currency, what each item does, and any conditions or limits on acquisition or use. Label estimated prices and house rules.                                                                                                                          |
| Playable option                    | Eligibility, granted abilities, choices made at character creation or level-up, and action costs or usage limits that matter in play.                                                                                                                                            |

For published material, verify the exact printing and applicable errata. When a named variant borrows a stat block, combine the correct base with its printed changes and distinguish permanent stats from encounter setup. For example, keep maximum HP separate from the HP an injured NPC starts with. Check what a save negates, whether damage types are alternatives or cumulative, and whether spell uses are shared or per spell.

Keep provenance where the project expects it. Distinguish a published rule, a ruling needed to resolve ambiguous text, and new homebrew. If a source gap prevents confident play, identify the missing rule. Use a clearly labeled ruling when authorized or leave that part pending. For original material, choose mechanics that fit the stated system and premise, and note assumptions that materially affect difficulty or play.

## Generate and check matching artwork

When the destination uses illustrations, give each distinct subject a generated image. Keep matching generated art that already exists and reuse it for variants that look the same. Generate new art when a subject lacks a matching generated image, including entries with only source art. Keep credited source images as alternates. Honor text-only requests.

- Inspect approved images used for the same role in the destination. Use those files as visual references for medium, palette, lighting, background, framing, and level of detail. Use source art and descriptions to check the subject's anatomy, equipment, and other identifying features.
- In The Lost Hope, follow `campaign-images` before generating. Run `bun run art:style <style> --fetch`. For returning characters, include `--cast` in shot order and use the skill's staging and anatomy checks. Pass `--vehicle <slug>` once per distinct vessel record. Stage the available ships and figures together in metres and attach the camera render.
- Measure the reference images' aspect ratio and pixel dimensions. Use the project's image specifications when they exist. Review the result side by side with the references at full size and at the size it appears in play. Check subject accuracy, crop, readability, and visible artifacts. Regenerate or revise a poor match before installing it.
- Keep the generated original and a backup. Install the approved image using the project's asset workflow (`campaign-images` in The Lost Hope) and open the entry to confirm the intended image and credited alternates appear. If image generation is unavailable or no result meets the standard, record the artwork as pending.

## Install and walk through it

Use the destination the user works from, such as a GM handout, encounter sheet, or library entry. Use existing local links for rules, items, and creatures when available. Follow the user's publishing limits.

Walk through the material in its final form with at least one plausible player action. Follow the trigger, roll, outcome, and next decision. Where a different result would change what happens, check that branch too. For a library change, open the exact edition and variant in the interface and inspect the mechanics and references the GM will use. Respect the requested verification method. Report what you checked and any ruling or source hold that still affects play.

For a batch, record the selected IDs before assigning or editing entries. Keep counts by source and distinguish newly runnable entries from reference-only entries and holds. Where the user asks for parallel work, assign disjoint groups and review the merged result for wrong printings, missing rules, and broken links.
