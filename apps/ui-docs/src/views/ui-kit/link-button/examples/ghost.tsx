import { LinkButton } from "@bitcart/ui-kit/components"

export const GhostLinkButtonExample: React.FC = () => (
  <div className="flex flex-wrap gap-4 items-center justify-center">
    <LinkButton href="/ui-kit" variant="ghost" size="sm">
      Ghost sm
    </LinkButton>

    <LinkButton href="/ui-kit" variant="ghost" size="default">
      Ghost default
    </LinkButton>

    <LinkButton href="/ui-kit" variant="ghost" size="lg">
      Ghost lg
    </LinkButton>

    <LinkButton disabled href="/ui-kit" variant="ghost" size="lg">
      Ghost lg disabled
    </LinkButton>
  </div>
)
