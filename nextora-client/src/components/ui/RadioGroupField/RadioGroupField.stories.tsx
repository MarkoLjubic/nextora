import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { RadioGroupField } from './RadioGroupField'

function Editable(props: ComponentProps<typeof RadioGroupField>) {
  const [value, setValue] = useState(props.value)

  return <RadioGroupField {...props} value={value} onChange={setValue} />
}

const meta = {
  component: RadioGroupField,
  render: (args) => <Editable {...args} />,
  args: {
    label: 'Sign in or sign up',
    value: 'sign-in',
    onChange: () => {},
    options: [
      { value: 'sign-in', label: 'Sign in' },
      { value: 'sign-up', label: 'Sign up' },
    ],
  },
} satisfies Meta<typeof RadioGroupField>

export default meta

type Story = StoryObj<typeof meta>

/** The pair the auth screen switches between. */
export const TwoOptions: Story = {}

export const SecondChosen: Story = {
  args: { value: 'sign-up' },
}

/** More than two, so the divider between every pair is visible. */
export const FiveOptions: Story = {
  args: {
    label: 'Application status',
    value: 'interview',
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'sent', label: 'Sent' },
      { value: 'interview', label: 'Interview' },
      { value: 'offer', label: 'Offer' },
      { value: 'rejected', label: 'Rejected' },
    ],
  },
}
