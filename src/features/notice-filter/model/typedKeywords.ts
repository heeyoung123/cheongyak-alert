/**
 * 직접 입력한 시·군·구 (쉼표·띄어쓰기로 여러 개). 이미 고른 것은 빼고,
 * 길이 제한을 넘는 단어는 서버가 거절하므로 넣지 않고 rejected 로 돌려줌
 */
export const splitTyped = (
  text: string,
  exclude: string[],
  maxLength: number,
): { added: string[]; rejected: string[] } => {
  const words = text
    .split(/[,\s]+/)
    .map((k) => k.trim())
    .filter(Boolean)
  return {
    added: words.filter((k) => k.length <= maxLength && !exclude.includes(k)),
    rejected: words.filter((k) => k.length > maxLength),
  }
}
