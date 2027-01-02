import type { Meta, StoryObj } from '@storybook/react-vite'
import { ErrorNotice } from './ErrorNotice'

const meta = {
  component: ErrorNotice,
} satisfies Meta<typeof ErrorNotice>

export default meta

type Story = StoryObj<typeof meta>

/** The answer to a sign-in the API refused. */
export const WrongCredentials: Story = {
  args: { children: 'Wrong email or password.' },
}

/** The longest message the auth screens can produce, so the wrap is visible. */
export const DeadResetLink: Story = {
  args: { children: 'This link is invalid or has expired. Ask for a new one.' },
}
