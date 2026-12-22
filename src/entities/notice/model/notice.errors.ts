export const NoticeError = {
  UPSTREAM_FAILED: {
    code: 'NOTICE_UPSTREAM_FAILED',
    status: 502,
    message: '청약홈에서 공고를 가져오지 못했어요. 잠시 후 다시 시도해 주세요.',
  },
  INVALID_FILTER: { code: 'VALIDATION_FAILED', status: 400, message: '조건을 다시 확인해 주세요.' },
} as const
