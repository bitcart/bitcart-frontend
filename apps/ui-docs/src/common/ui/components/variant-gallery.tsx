import { Card } from "@fumadocs/base-ui/components/card"

export type VariantGalleryProps = {
  children: React.ReactNode
}

export const VariantGalleryRoot: React.FC<VariantGalleryProps> = ({ children }) => {
  return <section className="pt-4 flex flex-col gap-4"> {children}</section>
}

export type VariantGalleryItemProps = {
  title: string
  description?: string
  children: React.ReactNode
}

export const VariantGalleryItem: React.FC<VariantGalleryItemProps> = ({ children, ...props }) => (
  <Card {...props}>
    <div className="p-8 flex flex-col gap-4 items-center">{children}</div>
  </Card>
)
