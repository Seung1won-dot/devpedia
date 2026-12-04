import type { ThemePref } from '../lib/theme'
import { Icon, type IconName } from './Icon'

const LABEL: Record<ThemePref, string> = { system: '시스템', light: '라이트', dark: '다크' }
const ICON: Record<ThemePref, IconName> = { system: 'monitor', light: 'sun', dark: 'moon' }

interface Props {
  pref: ThemePref
  onCycle: () => void
}

/** 시스템 → 라이트 → 다크 순환. 화면에는 아이콘만 보이고, 현재 상태는 툴팁과 스크린리더 이름으로 알린다. */
export function ThemeToggle({ pref, onCycle }: Props) {
  return (
    <button
      type="button"
      className="hbtn hbtn--icon"
      onClick={onCycle}
      title={`테마: ${LABEL[pref]} — 누르면 바뀜`}
    >
      <Icon name={ICON[pref]} size={16} />
      <span className="sr-only">테마: {LABEL[pref]}</span>
    </button>
  )
}
