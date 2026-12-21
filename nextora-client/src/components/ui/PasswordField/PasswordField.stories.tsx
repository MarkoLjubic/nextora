import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { PasswordField } from './PasswordField'

function Editable(props: ComponentProps<typeof PasswordField>) {
  const [value, setValue] = useState(props.value)

  return <PasswordField {...props} value={value} onChange={setValue} />
}

const meta = {
  component: PasswordField,
  render: (args) => <Editable {...args} />,
  args: { label: 'Password', value: '', onChange: () => {} },
} satisfies Meta<typeof PasswordField>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

/** The eye in the corner is what turns the dots into the password. */
export const Filled: Story = {
  args: { value: 'river-stone-42' },
}

/** How the sign-in form hangs its forgotten-password link off the label. */
export const WithAction: Story = {
  args: {
    value: 'river-stone-42',
    action: (
      <button type="button" style={{ all: 'unset', cursor: 'pointer', fontSize: 12 }}>
        Forgotten password?
      </button>
    ),
  },
}

/** What the sign-up form asks for, so a browser offers to make one up. */
export const NewPassword: Story = {
  args: { label: 'Repeat password', autoComplete: 'new-password' },
}
