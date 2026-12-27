import { useSeoMeta } from "@unhead/vue"
import { toValue, type MaybeRefOrGetter } from "vue"

export function usePageMeta(
  title: MaybeRefOrGetter<string | undefined>,
  description: MaybeRefOrGetter<string | undefined>,
) {
  useSeoMeta({
    title: () => toValue(title),
    ogTitle: () => toValue(title),
    description: () => toValue(description),
    ogDescription: () => toValue(description),
  })
}
