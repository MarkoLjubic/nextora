import type { Meta, StoryObj } from '@storybook/react-vite'
import { FormField } from './FormField'

/**
 * Takes the control as a function so it can hand it the id it made. Every field
 * in the kit is built on this, which is why the error line lives here.
 */
const meta = {
  component: FormField,
  args: {
    label: 'Position',
    children: ({ id, describedBy }) => (
      <input id={id} aria-describedby={describedBy} className="input" defaultValue="" />
    ),
  },
} satisfies Meta<typeof FormField>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithError: Story = {
  args: { error: 'The end date is before the start date.' },
}
