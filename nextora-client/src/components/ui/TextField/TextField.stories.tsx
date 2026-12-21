import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { TextField } from './TextField'

/** Controlled, so the stories hold the value themselves rather than freezing it. */
function Editable(props: ComponentProps<typeof TextField>) {
  const [value, setValue] = useState(props.value)

  return <TextField {...props} value={value} onChange={setValue} />
}

const meta = {
  component: TextField,
  render: (args) => <Editable {...args} />,
  args: { label: 'Email', value: '', onChange: () => {} },
} satisfies Meta<typeof TextField>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { type: 'email', placeholder: 'you@example.com' },
}

export const WithError: Story = {
  args: { type: 'email', value: 'marko@', error: 'That email address is not valid.' },
}

/** What the profile screen does with the address the account signs in with. */
export const ReadOnly: Story = {
  args: { type: 'email', value: 'you@example.com', readOnly: true },
}

/** A cap the server also enforces; the attribute stops the overflow first. */
export const Capped: Story = {
  args: { label: 'Full name', value: 'Jon Doe', maxLength: 120 },
}
