import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { MonthYearField } from './MonthYearField'

function Editable(props: ComponentProps<typeof MonthYearField>) {
  const [value, setValue] = useState(props.value)

  return <MonthYearField {...props} value={value} onChange={setValue} />
}

const meta = {
  component: MonthYearField,
  render: (args) => <Editable {...args} />,
  args: { label: 'From', value: { month: null, year: null }, onChange: () => {} },
} satisfies Meta<typeof MonthYearField>

export default meta

type Story = StoryObj<typeof meta>

/** A job that has just been added. */
export const Empty: Story = {}

export const Filled: Story = {
  args: { value: { month: 3, year: 2022 } },
}

/** How the end date is drawn while the job is marked as the current one. */
export const Disabled: Story = {
  args: { label: 'To', value: { month: null, year: null }, disabled: true },
}

/** What the server answers when only half a date arrives. */
export const WithError: Story = {
  args: {
    label: 'To',
    value: { month: 2, year: null },
    error: 'An end date needs both a month and a year.',
  },
}
