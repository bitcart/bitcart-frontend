import { LinkButton } from "@bitcart/ui-kit/components"

export const ExternalLinkButtonExample: React.FC = () => (
  <div className="flex flex-wrap gap-4 items-center justify-center">
    <LinkButton href="https://bitcart.ai" variant="outline">
      Visit bitcart.ai
    </LinkButton>
  </div>
)
