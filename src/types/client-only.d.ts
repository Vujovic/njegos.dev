import type { DefineComponent } from "vue"

declare module "vue" {
  interface GlobalComponents {
    ClientOnly: DefineComponent
  }
}
