import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { SelectField } from './SelectField'

function Editable(props: ComponentProps<typeof SelectField>) {
  const [value, setValue] = useState(props.value)

  return <SelectField {...props} value={value} onChange={setValue} />
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((label, index) => ({
  value: String(index + 1),
  label,
}))

const meta = {
  component: SelectField,
  render: (args) => <Editable {...args} />,
  args: { label: 'Month', value: '', onChange: () => {}, options: MONTHS },
} satisfies Meta<typeof SelectField>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {
  args: { placeholder: 'Month' },
}

export const Chosen: Story = {
  args: { value: '3' },
}

/** The error line comes from FormField, the same one a text field shows. */
export const WithError: Story = {
  args: { error: 'An end date needs both a month and a year.' },
}
