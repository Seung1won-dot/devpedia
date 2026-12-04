interface Props {
  done: number
  total: number
  /** 스크린리더가 읽는 이름 */
  label: string
}

/** 얇은 진도 막대. 숫자는 옆의 글자로 따로 보이므로 여기서는 막대만 그린다. */
export function ProgressBar({ done, total, label }: Props) {
  const pct = total === 0 ? 0 : Math.min(100, (done / total) * 100)
  return (
    <span className="pbar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <span style={{ width: `${pct}%` }} />
    </span>
  )
}
