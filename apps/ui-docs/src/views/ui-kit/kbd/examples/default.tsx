import { Kbd, KbdGroup } from "@bitcart/ui-kit/components"

export const DefaultKbdExample: React.FC = () => (
  <div className="flex flex-col gap-4 items-center">
    <div className="flex gap-2 items-center">
      <Kbd>⌘</Kbd>
      <Kbd>⇧</Kbd>
      <Kbd>Ctrl</Kbd>
      <Kbd>Alt</Kbd>
    </div>

    <div className="text-sm text-muted-foreground flex gap-2 items-center">
      <span>Open the command palette with</span>

      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  </div>
)
