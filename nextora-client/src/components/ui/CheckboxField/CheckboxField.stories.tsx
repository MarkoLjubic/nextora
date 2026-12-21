import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { CheckboxField } from './CheckboxField'

function Editable(props: ComponentProps<typeof CheckboxField>) {
  const [checked, setChecked] = useState(props.checked)

  return <CheckboxField {...props} checked={checked} onChange={setChecked} />
}

const meta = {
  component: CheckboxField,
  render: (args) => <Editable {...args} />,
  args: {
    label: 'I accept the terms of use and the privacy policy',
    checked: false,
    onChange: () => {},
  },
} satisfies Meta<typeof CheckboxField>

export default meta

type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}

export const Checked: Story = {
  args: { checked: true },
}

/** The label is a sentence, so it has to wrap without the box moving. */
export const LongLabel: Story = {
  args: {
    label: 'I currently work here, and the end date should stay empty until I leave this position',
  },
}
