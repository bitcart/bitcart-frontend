import { LinkButton } from "@bitcart/ui-kit/components"

export const WhiteLinkButtonExample: React.FC = () => (
  <div className="p-4 rounded-md bg-primary flex flex-wrap gap-4 items-center justify-center">
    <LinkButton href="/ui-kit" variant="white" size="sm">
      White sm
    </LinkButton>

    <LinkButton href="/ui-kit" variant="white" size="default">
      White default
    </LinkButton>

    <LinkButton href="/ui-kit" variant="white" size="lg">
      White lg
    </LinkButton>

    <LinkButton disabled href="/ui-kit" variant="white" size="lg">
      White lg disabled
    </LinkButton>
  </div>
)
