import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'
import { TextArea } from './TextArea'

function Editable(props: ComponentProps<typeof TextArea>) {
  const [value, setValue] = useState(props.value)

  return <TextArea {...props} value={value} onChange={setValue} />
}

const meta = {
  component: TextArea,
  render: (args) => <Editable {...args} />,
  args: { label: 'Short professional summary', value: '', onChange: () => {} },
} satisfies Meta<typeof TextArea>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {
  args: { maxLength: 2000 },
}

/** The summary the design shows on the profile screen. */
export const Filled: Story = {
  args: {
    maxLength: 2000,
    value:
      'Frontend developer with six years of experience building web applications. I care about clean code, design systems and working closely with designers.',
  },
}
