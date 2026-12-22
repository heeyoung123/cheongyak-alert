import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    files: ['./src/**'],
    rules: {
      // 구조 권고라 실패 사유로 삼지 않음
      'fsd/insignificant-slice': 'off',
      'fsd/shared-lib-grouping': 'off',
      'fsd/excessive-slicing': 'off',
    },
  },
  {
    // 서버 전용 진입점(<slice>/server.ts)은 index.ts 와 합칠 수 없어서, 그걸 import 하는 app 계층에서만 끔
    files: ['./src/app/**'],
    rules: { 'fsd/no-public-api-sidestep': 'off' },
  },
  {
    // app/api 아래 폴더 이름은 API 주소라 세그먼트 이름과 겹쳐도 바꿀 수 없음
    files: ['./src/app/api/**'],
    rules: { 'fsd/no-reserved-folder-names': 'off' },
  },
])
