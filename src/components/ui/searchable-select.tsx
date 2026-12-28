import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '../../helpers/styles'

export interface SearchableSelectProps {
  name: string
  options: ReadonlyArray<readonly [string, string]>
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  required?: boolean
  invalid?: boolean
  onChange?: (value: string) => void
}

export function SearchableSelect({
  name,
  options,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyMessage = 'No matching options.',
  required = false,
  invalid = false,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [search, setSearch] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const hiddenRef = useRef<HTMLInputElement>(null)

  const selectedLabel = useMemo(
    () => options.find(([optionValue]) => optionValue === value)?.[1] ?? '',
    [options, value],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) {
      return options
    }
    return options.filter(([, label]) => label.toLowerCase().includes(query))
  }, [options, search])

  useEffect(() => {
    if (!open) {
      return
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 0)
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const commitValue = (nextValue: string) => {
    setValue(nextValue)
    setOpen(false)
    setSearch('')
    setActiveIndex(0)
    onChange?.(nextValue)
    if (hiddenRef.current) {
      hiddenRef.current.value = nextValue
      hiddenRef.current.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      <input ref={hiddenRef} type="hidden" name={name} value={value} required={required} />
      <div
        role="combobox"
        tabIndex={0}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={invalid || undefined}
        onClick={() => {
          setOpen((current) => !current)
          setActiveIndex(0)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex(0)
          }
        }}
        className={cn(
          'flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border bg-card px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          invalid ? 'border-destructive' : 'border-input',
        )}
      >
        <span className={cn('truncate', !selectedLabel && 'text-muted-foreground')}>
          {selectedLabel || placeholder}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {value && (
            <button
              type="button"
              aria-label="Clear selection"
              onClick={(event) => {
                event.stopPropagation()
                commitValue('')
              }}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
          <ChevronDown
            className={cn(
              'size-4 text-muted-foreground transition-transform',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </span>
      </div>

      {open && (
        <div className="absolute z-40 mt-1 w-full max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border bg-card shadow-lg">
          <div className="flex items-center gap-2 border-b px-2.5 py-2">
            <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              ref={inputRef}
              value={search}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(event) => {
                setSearch(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActiveIndex((prev) =>
                    filtered.length === 0 ? 0 : (prev + 1) % filtered.length,
                  )
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActiveIndex((prev) =>
                    filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
                  )
                } else if (event.key === 'Enter' && filtered[activeIndex]) {
                  event.preventDefault()
                  commitValue(filtered[activeIndex][0])
                }
              }}
              className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <li className="px-2.5 py-3 text-center text-muted-foreground text-xs">
                {emptyMessage}
              </li>
            ) : (
              filtered.map(([optionValue, label], index) => {
                const isSelected = optionValue === value
                const isActive = index === activeIndex
                return (
                  <li key={optionValue}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => commitValue(optionValue)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors',
                        isActive ? 'bg-primary-soft text-foreground' : 'hover:bg-muted',
                        isSelected && 'font-semibold text-primary',
                      )}
                    >
                      <span className="truncate">{label}</span>
                      {isSelected && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
