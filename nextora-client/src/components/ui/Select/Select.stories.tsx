import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { Select } from './Select'

function Editable(props: ComponentProps<typeof Select>) {
  const [value, setValue] = useState(props.value)

  return <Select {...props} value={value} onChange={setValue} />
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((label, index) => ({
  value: String(index + 1),
  label,
}))

/** The control with no label; SelectField is the one that carries a label. */
const meta = {
  component: Select,
  render: (args) => <Editable {...args} />,
  args: { value: '', onChange: () => {}, options: MONTHS, ariaLabel: 'Month' },
} satisfies Meta<typeof Select>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {
  args: { placeholder: 'Month' },
}

export const Chosen: Story = {
  args: { value: '3' },
}

/** How the end date is drawn while a job is marked as the current one. */
export const Disabled: Story = {
  args: { placeholder: 'Month', disabled: true },
}

/** Fifty entries, which is what the list has to scroll for. */
export const LongList: Story = {
  args: {
    value: '2022',
    ariaLabel: 'Year',
    options: Array.from({ length: 50 }, (_, index) => {
      const year = String(2026 - index)
      return { value: year, label: year }
    }),
  },
}
