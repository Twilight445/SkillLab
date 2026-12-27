// Illustrative practice targets. Verify actual rules against the recruitment notice.
function practice(id, name, minWpm, backspaceMode, language = 'en') {
  return {
    id, name, language, durationSec: 600, minWpm, minAccuracy: 95,
    backspaceMode, highlightCurrentWord: true,
  }
}

export const EXAM_PRESETS = [
  practice('ossc-cgl', 'OSSC CGLRE Skill Test', 35, 'full'),
  practice('osssc-ja', 'OSSSC Junior Assistant', 30, 'full'),
  practice('osssc-peo', 'OSSSC PEO', 30, 'word'),
  practice('osssc-ri', 'OSSSC RI', 30, 'full'),
  practice('opsc-aso', 'OPSC ASO', 35, 'word'),
  practice('ohc-typist', 'Odisha High Court Typist', 40, 'none'),
  practice('ohc-aso', 'Odisha High Court ASO', 35, 'full'),
  practice('odia', 'Odia typing practice', 20, 'full', 'or'),
]

export const findPreset = id => EXAM_PRESETS.find(preset => preset.id === id)

export const GENERAL_PRESET = practice('general', 'General typing practice', 35, 'full')
