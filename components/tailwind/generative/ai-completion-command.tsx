import {
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command"
import { useEditor } from "novel"
import { Check, TextQuote, Trash } from "lucide-react"

const AICompletionCommands = ({
  completion,
  onDiscard,
}: {
  completion: string
  onDiscard: () => void
}) => {
  const { editor } = useEditor()

  return (
    <>
      <CommandGroup>
        <CommandItem
          value="replace"
          onSelect={() => {
            if (!editor) return
            const selection = editor.view.state.selection

            editor
              .chain()
              .focus()
              .insertContentAt(
                {
                  from: selection.from,
                  to: selection.to,
                },
                completion
              )
              .run()
          }}
        >
          <Check className="mr-2 h-4 w-4" />
          Replace selection
        </CommandItem>
        <CommandItem
          value="insert"
          onSelect={() => {
            if (!editor) return
            const selection = editor.view.state.selection
            editor
              .chain()
              .focus()
              .insertContentAt(selection.to + 1, completion)
              .run()
          }}
        >
          <TextQuote className="mr-2 h-4 w-4" />
          Insert below
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup>
        <CommandItem onSelect={onDiscard} value="trash">
          <Trash className="mr-2 h-4 w-4" />
          Discard
        </CommandItem>
      </CommandGroup>
    </>
  )
}

export default AICompletionCommands
