import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { FileItem, type FileItemProps } from './FileItem'
import { FileUpload } from './FileUpload'

const meta = preview.meta({
  title: 'Components/Forms/File Upload',
  component: FileUpload,
  subcomponents: { FileItem },
  args: {
    label: 'Your files',
    helperText: 'PDF, DOCX or PNG, up to 10 MB each',
    accept: '.pdf,.docx,.png',
    maxSize: '10MB',
    multiple: true,
    onAdd: fn(),
  },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

/** A real drag event with real files, as the browser sends it. */
function drag(type: 'dragover' | 'drop', zone: Element, ...files: File[]) {
  const dataTransfer = new DataTransfer()
  files.forEach((file) => dataTransfer.items.add(file))
  zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }))
}

const pdf = new File(['x'], 'portfolio-2026.pdf', { type: 'application/pdf' })

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Choose files' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleDescription('Your files PDF, DOCX or PNG, up to 10 MB each')
    await expect(button.getBoundingClientRect().height).toBe(44)
  },
})

export const DragOver = meta.story({
  play: async ({ args, canvas }) => {
    const zone = canvas.getByText('Drag files here, or').parentElement!
    drag('dragover', zone, pdf)
    drag('drop', zone, pdf)
    await waitFor(() => expect(args.onAdd).toHaveBeenCalledWith([pdf]))
    drag('dragover', zone, pdf)
    await expect(await canvas.findByText('Drop your files to add them')).toBeVisible()
  },
})

export const ErrorState = meta.story({
  name: 'Error',
  args: { required: true, error: 'Error: choose at least one file' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveAccessibleDescription(
      /^Your files.*\(required\) PDF, DOCX or PNG, up to 10 MB each Error: choose at least one file$/,
    )
  },
})

/** Each file that does not fit the rules gets its own error. The others are added. */
export const FilesThatDoNotFit = meta.story({
  args: { maxSize: '1KB' },
  play: async ({ args, canvas }) => {
    const zone = canvas.getByText('Drag files here, or').parentElement!
    const large = new File(['x'.repeat(2000)], 'photo.png', { type: 'image/png' })
    drag('drop', zone, pdf, new File(['x'], 'notes.txt'), large)
    await waitFor(() => expect(args.onAdd).toHaveBeenCalledWith([pdf]))
    await expect(canvas.getByRole('button')).toHaveAccessibleDescription(/notes.txt is not an accepted type.*photo.png is too large/)
  },
})

export const WithoutDragAndDrop = meta.story({ args: { dragAndDrop: false } })

const items = [
  <FileItem key="1" name="portfolio-2026.pdf" size="60 KB" status="uploading" progress={60} onCancel={fn()} />,
  <FileItem key="2" name="resume.docx" size="240 KB" status="uploaded" onDownload={fn()} onDelete={fn()} />,
  <FileItem key="3" name="cover-letter.pdf" size="32 KB" status="error" onRetry={fn()} onDelete={fn()} />,
]

export const WithFiles = meta.story({
  args: { children: items },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Uploading portfolio-2026.pdf' })
    await expect(bar).toHaveAttribute('aria-valuenow', '60')
    await expect(canvas.getByRole('button', { name: 'Delete resume.docx' })).toBeVisible()
    await expect(canvas.getByRole('list', { name: 'Your files' }).children).toHaveLength(3)
  },
})

export const WithFilesDark = WithFiles.extend({ globals: { theme: 'dark' } })

/** Without onDelete, people can only download the file. */
export const ReadOnlyFile = meta.story({
  name: 'File, read only',
  render: () => (
    <ul role="list" className="wa11y-file-upload-list">
      <FileItem name="portfolio-2026.pdf" size="60 KB" status="uploaded" onDownload={fn()} />
    </ul>
  ),
})

type Item = Pick<FileItemProps, 'name' | 'size' | 'status'>

/** Try it: add files, cancel, try again and delete. Nothing is really uploaded. */
export const TryIt = meta.story({
  render: function TryIt(args) {
    const [files, setFiles] = useState<Item[]>([])
    const setStatus = (name: string, status: Item['status']) =>
      setFiles((all) => all.map((file) => (file.name === name ? { ...file, status } : file)))
    const remove = (name: string) => setFiles((all) => all.filter((file) => file.name !== name))
    const upload = (name: string) => {
      setStatus(name, 'uploading')
      setTimeout(() => setStatus(name, 'uploaded'), 600)
    }
    return (
      <FileUpload
        {...args}
        onAdd={(added) => {
          const isNew = (file: File) => !files.some((old) => old.name === file.name)
          const next = added.filter(isNew)
          setFiles([...files, ...next.map(({ name, size }) => ({ name, size, status: 'uploading' as const }))])
          next.forEach((file) => upload(file.name))
        }}
      >
        {files.map((file) => (
          <FileItem
            key={file.name}
            {...file}
            onCancel={() => setStatus(file.name, 'error')}
            onRetry={() => upload(file.name)}
            onDownload={() => {}}
            onDelete={() => remove(file.name)}
          />
        ))}
      </FileUpload>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type=file]')!
    await userEvent.upload(input, [pdf, new File(['x'], 'resume.docx')])
    canvas.getByRole('button', { name: 'Cancel portfolio-2026.pdf' }).focus()

    // The Cancel button goes away when the upload ends, but focus stays in the file.
    const download = await canvas.findByRole('button', { name: 'Download portfolio-2026.pdf' })
    await waitFor(() => expect(download).toHaveFocus())
    await canvas.findByText('portfolio-2026.pdf, Uploaded')

    // After deleting, focus goes to the next file, then back to Choose files.
    await userEvent.click(canvas.getByRole('button', { name: 'Delete portfolio-2026.pdf' }))
    await expect(await canvas.findByRole('button', { name: 'Download resume.docx' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Delete resume.docx' }))
    await expect(canvas.getByRole('button', { name: 'Choose files' })).toHaveFocus()
  },
})
