import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { SelectField } from './SelectField'

function Editable(props: ComponentProps<typeof SelectField>) {
  const [value, setValue] = useState(props.value)

  return <SelectField {...props} value={value} onChange={setValue} />
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
].map((label, index) => ({ value: String(index + 1), label }))

const meta = {
  component: SelectField,
  render: (args) => <Editable {...args} />,
  args: { label: 'From', value: '', onChange: () => {}, options: MONTHS },
} satisfies Meta<typeof SelectField>

export default meta

type Story = StoryObj<typeof meta>

/** Nothing chosen yet, so the trigger shows the placeholder. */
export const Empty: Story = {
  args: { placeholder: 'Month' },
}

export const Chosen: Story = {
  args: { value: '3' },
}

/** How the end date is drawn while a job is marked as the current one. */
export const Disabled: Story = {
  args: { label: 'To', value: '', placeholder: 'Month', disabled: true },
}

/** Fifty entries, which is what the list has to scroll for. */
export const LongList: Story = {
  args: {
    label: 'From',
    value: '2022',
    options: Array.from({ length: 50 }, (_, index) => {
      const year = String(2026 - index)
      return { value: year, label: year }
    }),
  },
}
