import type { ReactNode } from 'react'
import { dday, diffDays, shortDate } from '@/shared/lib'
import { Card } from '@/shared/ui/Card'
import { NOTICE_KINDS, type Notice, type Period } from '../model/notice'
import { rankRows } from '../model/notice.ranks'
import { formatSize } from '../model/notice.size'
import { stageOf } from '../model/notice.rules'

const range = (p: Period) =>
  p.start === p.end ? shortDate(p.start) : `${shortDate(p.start)} ~ ${shortDate(p.end)}`

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-4">
    <dt className="shrink-0 text-muted">{k}</dt>
    <dd className="text-right font-medium">{v}</dd>
  </div>
)

export const NoticeCard = ({
  notice: n,
  today,
  isNew,
  action,
}: {
  notice: Notice
  today: string
  isNew: boolean
  action?: ReactNode // 관심 버튼처럼 카드 밖(features)에서 넣는 동작
}) => {
  const stage = stageOf(n, today)
  const target =
    stage === 'open' ? (n.general?.end ?? n.special?.end) : (n.special?.start ?? n.general?.start)
  const badge = target
    ? `${stage === 'open' ? '마감' : '접수'} ${dday(diffDays(today, target))}`
    : '일정 미정'

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.8125rem] font-semibold text-blue">
          {NOTICE_KINDS[n.kind]}
          {n.detailType && ` · ${n.detailType}`}
          {isNew && (
            <span className="ml-2 rounded-md bg-red-soft px-1.5 py-0.5 text-red">새 공고</span>
          )}
        </p>
        <span
          className={`shrink-0 text-[0.9375rem] font-bold ${stage === 'open' ? 'text-red' : 'text-blue'}`}
        >
          {badge}
        </span>
      </div>
      <div className="mt-1 flex items-start justify-between gap-3">
        <h3 className="text-[1.1875rem] font-bold leading-snug">{n.name}</h3>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <p className="mt-1 text-sm text-sub">
        {n.address}
        {n.households !== null && ` · ${n.households.toLocaleString()}세대`}
      </p>
      {n.size && <p className="mt-1 text-[0.9375rem] font-semibold">{formatSize(n.size)}</p>}

      <dl className="mt-4 space-y-2 text-[0.9375rem]">
        {n.special && <Row k="특별공급" v={range(n.special)} />}
        {n.ranks.length > 0
          ? rankRows(n.ranks).map((r) => <Row key={r.label} k={r.label} v={range(r.period)} />)
          : n.general && (
              <Row k={n.kind === 'APT' ? '일반공급' : '청약 접수'} v={range(n.general)} />
            )}
        {n.winnersOn && <Row k="당첨자 발표" v={shortDate(n.winnersOn)} />}
      </dl>

      <a
        href={n.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex h-12 items-center justify-center rounded-xl bg-bg text-[0.9375rem] font-semibold text-sub"
      >
        공고 자세히 보기
      </a>
    </Card>
  )
}
