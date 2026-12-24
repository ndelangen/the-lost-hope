import type { CharacterSuggestions } from '#/definitions/suggestion'

import auren from './auren'
import devan from './devan'
import swift from './swift-starblade'

/** Every character's open suggestions. */
const suggestions: readonly CharacterSuggestions[] = [auren, devan, swift]

export default suggestions
