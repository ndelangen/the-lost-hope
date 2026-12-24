import type { CharacterSuggestions } from '#/definitions/suggestion'

import auren from './auren'
import cassian from './cassian-veyl'
import devan from './devan'
import swift from './swift-starblade'

/** Every character's open suggestions. */
const suggestions: readonly CharacterSuggestions[] = [auren, cassian, devan, swift]

export default suggestions
