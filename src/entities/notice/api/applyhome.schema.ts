import { z } from 'zod'

// 문서(data.go.kr 15098547)에 있는 필드 중 쓰는 것만. 나머지는 버림. 값이 비어 오는 필드는 nullish
const str = z
  .string()
  .trim()
  .nullish()
  .transform((v) => v || null)
const num = z.coerce
  .number()
  .nullish()
  .transform((v) => (v == null || Number.isNaN(v) ? null : v))

const common = {
  HOUSE_MANAGE_NO: z.coerce.string(),
  PBLANC_NO: z.coerce.string(),
  HOUSE_NM: z.string(),
  HOUSE_SECD_NM: str,
  HOUSE_DTL_SECD_NM: str,
  SUBSCRPT_AREA_CODE_NM: str,
  HSSPLY_ADRES: str,
  TOT_SUPLY_HSHLDCO: num,
  RCRIT_PBLANC_DE: z.string(),
  PRZWNER_PRESNATN_DE: str,
  HMPG_ADRES: str,
  PBLANC_URL: str, // 문서에는 없지만 실제 응답에 오면 공고 상세 링크로 씀
}

export const aptRow = z.object({
  ...common,
  SPSPLY_RCEPT_BGNDE: str,
  SPSPLY_RCEPT_ENDDE: str,
  RCEPT_BGNDE: str,
  RCEPT_ENDDE: str,
  // 순위별 접수일. 실제 응답 필드명(_RCPTDE/_ENDDE)은 문서(_RCEPT_PD)와 다름 (2026-12 확인)
  GNRL_RNK1_CRSPAREA_RCPTDE: str,
  GNRL_RNK1_CRSPAREA_ENDDE: str,
  GNRL_RNK1_ETC_GG_RCPTDE: str,
  GNRL_RNK1_ETC_GG_ENDDE: str,
  GNRL_RNK1_ETC_AREA_RCPTDE: str,
  GNRL_RNK1_ETC_AREA_ENDDE: str,
  GNRL_RNK2_CRSPAREA_RCPTDE: str,
  GNRL_RNK2_CRSPAREA_ENDDE: str,
  GNRL_RNK2_ETC_GG_RCPTDE: str,
  GNRL_RNK2_ETC_GG_ENDDE: str,
  GNRL_RNK2_ETC_AREA_RCPTDE: str,
  GNRL_RNK2_ETC_AREA_ENDDE: str,
})

export const urbtyRow = z.object({
  ...common,
  SUBSCRPT_RCEPT_BGNDE: str,
  SUBSCRPT_RCEPT_ENDDE: str,
})

export const remndrRow = z.object({
  ...common,
  SPSPLY_RCEPT_BGNDE: str,
  SPSPLY_RCEPT_ENDDE: str,
  // 실제 응답은 접수일을 SUBSCRPT_RCEPT_* 로 보내고 GNRL_RCEPT_* 는 null (문서와 다름, 2026-12 확인)
  SUBSCRPT_RCEPT_BGNDE: str,
  SUBSCRPT_RCEPT_ENDDE: str,
  GNRL_RCEPT_BGNDE: str,
  GNRL_RCEPT_ENDDE: str,
})

// 주택형 (공고 하나의 평형별 행). APT·무순위는 HOUSE_TY 앞 숫자가 전용면적('084.9903C'), 오피스텔은 EXCLUSE_AR
const typeKey = { PBLANC_NO: z.coerce.string().nullish() }
export const aptTypeRow = z.object({ ...typeKey, HOUSE_TY: z.string(), LTTOT_TOP_AMOUNT: num })
export const urbtyTypeRow = z.object({ ...typeKey, EXCLUSE_AR: num, SUPLY_AMOUNT: num })
export const typeListOf = <T extends z.ZodType>(row: T) => z.object({ data: z.array(row) })

export type AptTypeRow = z.infer<typeof aptTypeRow>
export type UrbtyTypeRow = z.infer<typeof urbtyTypeRow>

export const pageOf = <T extends z.ZodType>(row: T) =>
  // totalCount 는 조건 적용 전 전체 개수라 페이지 끝은 matchCount 로 판단
  z.object({ data: z.array(row), matchCount: z.number(), page: z.number(), perPage: z.number() })

export type AptRow = z.infer<typeof aptRow>
export type UrbtyRow = z.infer<typeof urbtyRow>
export type RemndrRow = z.infer<typeof remndrRow>
