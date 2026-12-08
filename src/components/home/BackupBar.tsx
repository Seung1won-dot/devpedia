import { useRef, useState, type ChangeEvent } from 'react'
import { loadStudy } from '../../lib/study'
import { backupFileName, buildBackup, importBackup, parseBackup } from '../../lib/backup'
import { loadSeen } from '../../lib/seen'
import { loadStars } from '../../lib/stars'

/** 기록을 파일로 내보내고, 다른 기기에서 만든 파일을 지금 기록에 합친다. */
export function BackupBar() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(buildBackup(loadStudy(), loadSeen(), loadStars()), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    a.click()
    URL.revokeObjectURL(url)
    setNote('기록 파일을 내려받았어요. 다른 기기에서 "가져오기"로 합칠 수 있어요.')
  }

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    let text: string
    try {
      text = await file.text()
    } catch {
      setNote('파일을 읽지 못했어요. 다시 골라 주세요.')
      return
    }
    const backup = parseBackup(text)
    if (!backup) {
      setNote('devpedia 기록 파일이 아니에요. 여기서 내보낸 .json 파일을 골라 주세요.')
      return
    }
    // added 가 0 이어도 복습 일정이 앞선 쪽으로 바뀌었을 수 있다. 그때 화면을 다시 읽지 않으면
    // 화면이 쥐고 있던 옛 기록이 다음 저장 때 합친 기록을 덮어쓴다.
    const { changed } = importBackup(backup)
    if (!changed) {
      setNote('새로 더할 기록이 없어요. 이미 같은 기록이에요.')
      return
    }
    // 읽은 카드 · 별표 · 복습 일정을 쓰는 화면이 모두 새 기록을 읽도록 다시 연다
    window.location.reload()
  }

  return (
    <div className="backupbar">
      <span className="backupbar__label">기록 옮기기</span>
      <button type="button" className="btn btn--ghost btn--sm" onClick={exportFile} data-testid="backup-export">
        내보내기
      </button>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()} data-testid="backup-import">
        가져오기
      </button>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importFile} data-testid="backup-file" aria-label="기록 파일 고르기" />
      <span className="backupbar__note" role="status">
        {note}
      </span>
    </div>
  )
}
