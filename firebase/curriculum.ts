// Heritage-Based Curriculum subjects for ZamaCode.
// Free-plan access: English fully unlocked, Mathematics limited to 5 daily
// questions, everything else locked behind a subscription.

export type FreeAccess = 'full' | 'daily-limited' | 'locked'

export interface Subject {
  id: string
  name: string
  icon: string          // Ionicons name
  freeAccess: FreeAccess
}

// Free-tier rules applied per subject id.
function freeRule(id: string): FreeAccess {
  if (id === 'english') return 'full'
  if (id === 'mathematics') return 'daily-limited'
  return 'locked'
}

const def = (id: string, name: string, icon: string): Subject => ({
  id,
  name,
  icon,
  freeAccess: freeRule(id),
})

export const SUBJECTS: Subject[] = [
  def('mathematics', 'Maths', 'calculator-outline'),
  def('english', 'English', 'book-outline'),
  def('social-science', 'Social Science', 'globe-outline'),
  def('science-technology', 'Science and Technology', 'flask-outline'),
  def('physical-science', 'Physical Science', 'planet-outline'),
  def('art', 'Art', 'color-palette-outline'),
  def('home-language', 'Shona / Ndebele', 'chatbubbles-outline'),
]

// Grade-aware in the data model, but the subject set is the same across grades.
export function subjectsForLevel(_grade?: string): Subject[] {
  return SUBJECTS
}

export const DAILY_FREE_MATHS_LIMIT = 5
