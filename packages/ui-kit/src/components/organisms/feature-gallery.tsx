import type { ActionDescriptor } from "#/types"

import { Button } from "../atoms/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../atoms/card"
import { LinkButton } from "../atoms/link-button"

export type FeatureGalleryItem = {
  title: string
  icon: React.ReactNode
  description: string
  actions?: ActionDescriptor[]
}

export type FeatureGalleryProps = {
  items: FeatureGalleryItem[]
}

export const FeatureGallery: React.FC<FeatureGalleryProps> = ({ items }) => {
  return (
    <div className="@container w-full">
      <div className="gap-8 grid grid-cols-1 @lg:grid-cols-3 @md:grid-cols-2">
        {items.map(({ title, icon, description, actions }) => (
          <Card key={title + description} className="py-8 gap-4 elevation-3 transition-shadow">
            <CardHeader className="px-8 text-center flex flex-col gap-4 items-center">
              <div className="p-4 rounded-full bg-accent">{icon}</div>
              <CardTitle className="text-lg leading-tight">{title}</CardTitle>
            </CardHeader>

            <CardContent className="px-8 flex flex-col gap-4 items-center">
              <p className="text-muted-foreground leading-relaxed text-center">{description}</p>
            </CardContent>

            <CardFooter className="px-8 pt-4">
              <div className="flex flex-col gap-3 w-full">
                {actions?.map(({ label, icons, ...action }) => {
                  const content = (
                    <>
                      {icons?.left && <icons.left />}
                      <span>{label}</span>
                      {icons?.right && <icons.right />}
                    </>
                  )

                  if ("href" in action) {
                    return (
                      <LinkButton key={label} href={action.href}>
                        {content}
                      </LinkButton>
                    )
                  } else {
                    return (
                      <Button key={label} onClick={action.callback}>
                        {content}
                      </Button>
                    )
                  }
                })}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
